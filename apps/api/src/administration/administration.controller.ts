import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Body,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { Request } from 'express';
import { AdministrationService } from './administration.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentAdmin, AuthenticatedAdmin } from '../common/decorators/current-admin.decorator';
import { ApplicationQuerySchema, UpdateStatusSchema } from '@istm-bukavu/validation';

@Controller('admin')
export class AdministrationController {
  constructor(private readonly administrationService: AdministrationService) {}

  /**
   * Tableau de bord : KPIs institutionnels et statistiques d'admission.
   */
  @Roles('SUPER_ADMIN', 'AGENT_ACADEMIQUE')
  @Get('dashboard/stats')
  async getDashboardStats() {
    return this.administrationService.getDashboardStats();
  }

  /**
   * Liste paginée des candidatures avec recherche plein texte et filtres.
   */
  @Roles('SUPER_ADMIN', 'AGENT_ACADEMIQUE')
  @Get('applications')
  async getApplications(@Query() rawQuery: Record<string, unknown>) {
    const parseResult = ApplicationQuerySchema.safeParse(rawQuery);
    if (!parseResult.success) {
      throw new BadRequestException({
        code: 'INVALID_QUERY_PARAMETERS',
        message: 'Les paramètres de recherche ou de pagination sont invalides.',
        fields: parseResult.error.flatten().fieldErrors,
      });
    }

    return this.administrationService.getApplications(parseResult.data);
  }

  /**
   * Détail exhaustif d'un dossier candidat avec liste des pièces jointes sécurisées.
   */
  @Roles('SUPER_ADMIN', 'AGENT_ACADEMIQUE')
  @Get('applications/:id')
  async getApplicationDetail(@Param('id') id: string) {
    return this.administrationService.getApplicationDetail(id);
  }

  /**
   * Prise de décision académique / Changement de statut avec machine à états et audit.
   */
  @Roles('SUPER_ADMIN', 'AGENT_ACADEMIQUE')
  @Patch('applications/:id/status')
  async updateApplicationStatus(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @Req() req: Request & { requestId?: string },
    @CurrentAdmin() admin: AuthenticatedAdmin,
  ) {
    const parseResult = UpdateStatusSchema.safeParse(body);
    if (!parseResult.success) {
      throw new BadRequestException({
        code: 'INVALID_STATUS_UPDATE',
        message: 'Les données de décision académique sont invalides.',
        fields: parseResult.error.flatten().fieldErrors,
      });
    }

    return this.administrationService.updateApplicationStatus(id, parseResult.data, {
      adminId: admin.id,
      ipAddress: req.ip,
      requestId: req.requestId,
    });
  }
}
