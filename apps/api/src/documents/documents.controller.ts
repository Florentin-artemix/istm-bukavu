import { Controller, Get, Param, Req, Res, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import { DocumentService } from './document.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentAdmin, AuthenticatedAdmin } from '../common/decorators/current-admin.decorator';

@Controller('admin/applications/:id/documents')
export class DocumentsController {
  constructor(private readonly documentService: DocumentService) {}

  /**
   * Téléchargement / Streaming sécurisé d'un document de candidature pour un admin habilité.
   * En-têtes HTTP stricts : nosniff, attachment, Cache-Control privé.
   */
  @Roles('SUPER_ADMIN', 'AGENT_ACADEMIQUE')
  @Get(':documentId')
  async streamDocument(
    @Param('id') candidatureId: string,
    @Param('documentId') documentId: string,
    @Req() req: Request & { requestId?: string },
    @Res() res: Response,
    @CurrentAdmin() admin: AuthenticatedAdmin,
  ) {
    const { stream, document } = await this.documentService.getDocumentForStreaming(
      candidatureId,
      documentId,
      {
        adminId: admin.id,
        ipAddress: req.ip,
        requestId: req.requestId,
      },
    );

    // Nom de fichier assaini pour l'en-tête Content-Disposition
    const safeOriginalName = document.originalName.replace(/["\r\n\\]/g, '_');

    // En-têtes de sécurité renforcés
    res.setHeader('Content-Type', document.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeOriginalName}"; filename*=UTF-8''${encodeURIComponent(safeOriginalName)}`,
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Content-Length', document.sizeBytes);

    res.status(HttpStatus.OK);
    stream.pipe(res);
  }
}
