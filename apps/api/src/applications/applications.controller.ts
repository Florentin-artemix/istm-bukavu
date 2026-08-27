import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Req,
  Res,
  HttpStatus,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Request, Response } from 'express';
import { ApplicationsService, ApplicationFiles } from './applications.service';
import { UploadValidationService } from '../documents/upload-validation';
import { AuditService } from '../audit/audit.service';
import { CompleteApplicationSchema } from '@istm-bukavu/validation';
import { Public } from '../common/decorators/public.decorator';

const ALLOWED_DOC_MIMES = ['application/pdf', 'image/jpeg', 'image/png'];
const ALLOWED_PHOTO_MIMES = ['image/jpeg', 'image/png'];
const MAX_DOC_SIZE = 5 * 1024 * 1024; // 5 Mo
const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 Mo

@Public()
@Controller('applications')
export class ApplicationsController {
  constructor(
    private readonly applicationsService: ApplicationsService,
    private readonly uploadValidationService: UploadValidationService,
    private readonly auditService: AuditService,
  ) {}

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'diplome', maxCount: 1 },
        { name: 'identite', maxCount: 1 },
        { name: 'photo', maxCount: 1 },
        { name: 'documentOptionnel', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: MAX_DOC_SIZE,
        },
      },
    ),
  )
  async submitApplication(
    @Body() rawBody: Record<string, unknown>,
    @UploadedFiles()
    uploadedFiles: {
      diplome?: Express.Multer.File[];
      identite?: Express.Multer.File[];
      photo?: Express.Multer.File[];
      documentOptionnel?: Express.Multer.File[];
    },
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    // 1. Extraction et parsing du payload de données
    let parsedDataPayload: unknown = rawBody;
    if (typeof rawBody?.['data'] === 'string') {
      try {
        parsedDataPayload = JSON.parse(rawBody['data']);
      } catch {
        throw new BadRequestException('Le format des données du formulaire est invalide.');
      }
    }

    // 2. Validation Zod du formulaire
    const validationResult = CompleteApplicationSchema.safeParse(parsedDataPayload);
    if (!validationResult.success) {
      res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Certains champs de votre candidature sont invalides ou incomplets.',
          fields: validationResult.error.flatten().fieldErrors,
        },
        meta: {
          requestId: req.requestId || 'N/A',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // 3. Validation de la présence des pièces requises
    const diplomeFile = uploadedFiles?.diplome?.[0];
    const identiteFile = uploadedFiles?.identite?.[0];
    const photoFile = uploadedFiles?.photo?.[0];
    const optionnelFile = uploadedFiles?.documentOptionnel?.[0];

    if (!diplomeFile) {
      throw new BadRequestException('Le diplôme ou l’attestation d’Exetat est obligatoire.');
    }
    if (!identiteFile) {
      throw new BadRequestException('La pièce d’identité est obligatoire.');
    }
    if (!photoFile) {
      throw new BadRequestException('La photo passeport est obligatoire.');
    }

    // 4. Contrôle binaire approfondi (Magic Bytes, taille, extension, assainissement)
    try {
      this.uploadValidationService.validateFile(diplomeFile, {
        allowedMimes: ALLOWED_DOC_MIMES,
        maxSizeBytes: MAX_DOC_SIZE,
        label: 'Diplôme d’État',
      });

      this.uploadValidationService.validateFile(identiteFile, {
        allowedMimes: ALLOWED_DOC_MIMES,
        maxSizeBytes: MAX_DOC_SIZE,
        label: 'Pièce d’identité',
      });

      this.uploadValidationService.validateFile(photoFile, {
        allowedMimes: ALLOWED_PHOTO_MIMES,
        maxSizeBytes: MAX_PHOTO_SIZE,
        label: 'Photo passeport',
      });

      if (optionnelFile) {
        this.uploadValidationService.validateFile(optionnelFile, {
          allowedMimes: ALLOWED_DOC_MIMES,
          maxSizeBytes: MAX_DOC_SIZE,
          label: 'Document optionnel',
        });
      }
    } catch (err: unknown) {
      // Audit du rejet documentaire
      await this.auditService.log({
        actorType: 'SYSTEM',
        action: 'DOCUMENT_UPLOAD_REJECTED',
        resource: 'CandidatureDocument',
        details: {
          reason: err instanceof Error ? err.message : 'Échec validation binaire',
        },
        requestId: req.requestId,
        ipAddress: req.ip,
      });
      throw err;
    }

    const files: ApplicationFiles = {
      diplome: diplomeFile,
      identite: identiteFile,
      photo: photoFile,
      documentOptionnel: optionnelFile,
    };

    // 5. Appel du service de traitement transactionnel
    const result = await this.applicationsService.createApplication(validationResult.data, files, {
      ipAddress: req.ip,
      requestId: req.requestId,
    });

    res.status(HttpStatus.CREATED);
    return result;
  }

  @Get('track/:code')
  async track(@Param('code') code: string) {
    return this.applicationsService.trackApplication(code);
  }
}
