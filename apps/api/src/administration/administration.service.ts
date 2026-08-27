import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuditService } from '../audit/audit.service';
import {
  DashboardStatsResult,
  ApplicationListItem,
  ApplicationDetailResult,
  ApplicationStatus,
} from '@istm-bukavu/api-contracts';
import { ApplicationQueryInput, UpdateStatusInput } from '@istm-bukavu/validation';
import { StatutCandidature, Prisma } from '@prisma/client';

@Injectable()
export class AdministrationService {
  private readonly logger = new Logger(AdministrationService.name);

  // Transitions d'état autorisées pour le workflow académique
  private static readonly ALLOWED_TRANSITIONS: Record<StatutCandidature, StatutCandidature[]> = {
    EN_ATTENTE: ['VALIDE', 'REJETE'],
    VALIDE: ['REJETE'],
    REJETE: ['VALIDE', 'EN_ATTENTE'],
  };

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Calcule et retourne les métriques globales et statistiques pour le Dashboard.
   */
  async getDashboardStats(): Promise<DashboardStatsResult> {
    const totalApplications = await this.prisma.candidature.count();

    // Répartition par statut
    const statusCountsRaw = await this.prisma.candidature.groupBy({
      by: ['statut'],
      _count: { id: true },
    });

    const statusCounts: Record<ApplicationStatus, number> = {
      EN_ATTENTE: 0,
      VALIDE: 0,
      REJETE: 0,
    };

    for (const row of statusCountsRaw) {
      statusCounts[row.statut as ApplicationStatus] = row._count.id;
    }

    // Répartition par filière de premier choix
    const filiereCountsRaw = await this.prisma.candidature.groupBy({
      by: ['filiereChoix1Id'],
      _count: { id: true },
    });

    const filieres = await this.prisma.filiere.findMany({
      select: { id: true, nom: true, code: true },
    });

    const filiereMap = new Map(filieres.map((f) => [f.id, f]));

    const filiereCounts = filiereCountsRaw.map((row) => {
      const filiere = filiereMap.get(row.filiereChoix1Id);
      return {
        filiereId: row.filiereChoix1Id,
        filiereNom: filiere?.nom ?? 'Filière inconnue',
        filiereCode: filiere?.code ?? 'N/A',
        count: row._count.id,
      };
    });

    // Répartition par sexe
    const genderCountsRaw = await this.prisma.candidature.groupBy({
      by: ['sexe'],
      _count: { id: true },
    });

    const genderCounts = { M: 0, F: 0 };
    for (const row of genderCountsRaw) {
      genderCounts[row.sexe] = row._count.id;
    }

    // Candidatures récentes (les 8 dernières)
    const recentRaw = await this.prisma.candidature.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        filiereChoix1: { select: { nom: true } },
        niveauChoix1: { select: { libelle: true } },
      },
    });

    const recentApplications: ApplicationListItem[] = recentRaw.map((c) => ({
      id: c.id,
      codeSuivi: c.codeSuivi,
      nom: c.nom,
      postnom: c.postnom,
      prenom: c.prenom,
      sexe: c.sexe,
      email: c.email,
      telephone: c.telephone,
      filiereNom: c.filiereChoix1.nom,
      niveauLibelle: c.niveauChoix1.libelle,
      pourcentageExetat: c.pourcentageExetat,
      statut: c.statut as ApplicationStatus,
      createdAt: c.createdAt.toISOString(),
    }));

    return {
      totalApplications,
      statusCounts,
      filiereCounts,
      genderCounts,
      recentApplications,
    };
  }

  /**
   * Retourne la liste paginée des candidatures avec filtres multicritères et recherche plein texte.
   */
  async getApplications(query: ApplicationQueryInput) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 20));
    const skip = (page - 1) * limit;

    const where: Prisma.CandidatureWhereInput = {};

    // Filtre par statut
    if (query.statut) {
      where.statut = query.statut as StatutCandidature;
    }

    // Filtre par filière
    if (query.filiereId) {
      where.filiereChoix1Id = query.filiereId;
    }

    // Recherche plein texte multi-champs
    if (query.search && query.search.trim().length > 0) {
      const s = query.search.trim();
      where.OR = [
        { nom: { contains: s, mode: 'insensitive' } },
        { postnom: { contains: s, mode: 'insensitive' } },
        { prenom: { contains: s, mode: 'insensitive' } },
        { email: { contains: s, mode: 'insensitive' } },
        { codeSuivi: { contains: s, mode: 'insensitive' } },
      ];
    }

    // Tri
    const orderBy: Prisma.CandidatureOrderByWithRelationInput = {};
    if (query.sortBy === 'nom') {
      orderBy.nom = query.sortOrder;
    } else if (query.sortBy === 'pourcentageExetat') {
      orderBy.pourcentageExetat = query.sortOrder;
    } else {
      orderBy.createdAt = query.sortOrder;
    }

    const [total, itemsRaw] = await Promise.all([
      this.prisma.candidature.count({ where }),
      this.prisma.candidature.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          filiereChoix1: { select: { nom: true } },
          niveauChoix1: { select: { libelle: true } },
        },
      }),
    ]);

    const items: ApplicationListItem[] = itemsRaw.map((c) => ({
      id: c.id,
      codeSuivi: c.codeSuivi,
      nom: c.nom,
      postnom: c.postnom,
      prenom: c.prenom,
      sexe: c.sexe,
      email: c.email,
      telephone: c.telephone,
      filiereNom: c.filiereChoix1.nom,
      niveauLibelle: c.niveauChoix1.libelle,
      pourcentageExetat: c.pourcentageExetat,
      statut: c.statut as ApplicationStatus,
      createdAt: c.createdAt.toISOString(),
    }));

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Retourne le dossier complet d'une candidature avec métadonnées des documents.
   */
  async getApplicationDetail(id: string): Promise<ApplicationDetailResult> {
    const c = await this.prisma.candidature.findUnique({
      where: { id },
      include: {
        filiereChoix1: true,
        niveauChoix1: true,
        filiereChoix2: true,
        niveauChoix2: true,
        adminTraitant: { select: { id: true, nom: true, prenom: true, email: true } },
        documents: {
          select: {
            id: true,
            type: true,
            originalName: true,
            mimeType: true,
            sizeBytes: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!c) {
      throw new NotFoundException('Dossier de candidature introuvable.');
    }

    return {
      id: c.id,
      codeSuivi: c.codeSuivi,
      nom: c.nom,
      postnom: c.postnom,
      prenom: c.prenom,
      sexe: c.sexe,
      dateNaissance: c.dateNaissance.toISOString(),
      lieuNaissance: c.lieuNaissance,
      nationalite: c.nationalite,
      provinceOrigine: c.provinceOrigine,
      villeTerritoire: c.villeTerritoire,
      commune: c.commune,
      quartier: c.quartier,
      avenueRue: c.avenueRue,
      numeroMaison: c.numeroMaison ?? undefined,
      typeInscription: c.typeInscription,

      ecoleProvenance: c.ecoleProvenance,
      optionSecondaire: c.optionSecondaire,
      pourcentageExetat: c.pourcentageExetat,
      anneeObtentionExetat: c.anneeObtentionExetat,

      filiereChoix1: {
        id: c.filiereChoix1.id,
        nom: c.filiereChoix1.nom,
        code: c.filiereChoix1.code,
        mention: c.filiereChoix1.mention,
      },
      niveauChoix1: {
        id: c.niveauChoix1.id,
        libelle: c.niveauChoix1.libelle,
        code: c.niveauChoix1.code,
      },
      filiereChoix2: c.filiereChoix2
        ? {
            id: c.filiereChoix2.id,
            nom: c.filiereChoix2.nom,
            code: c.filiereChoix2.code,
            mention: c.filiereChoix2.mention,
          }
        : undefined,
      niveauChoix2: c.niveauChoix2
        ? {
            id: c.niveauChoix2.id,
            libelle: c.niveauChoix2.libelle,
            code: c.niveauChoix2.code,
          }
        : undefined,

      nomPere: c.nomPere,
      professionPere: c.professionPere ?? undefined,
      nomMere: c.nomMere,
      professionMere: c.professionMere ?? undefined,
      nomTuteur: c.nomTuteur,
      telephoneTuteur: c.telephoneTuteur,
      relationTuteur: c.relationTuteur,

      email: c.email,
      telephone: c.telephone,
      adresseResidence: c.adresseResidence,
      lettreMotivation: c.lettreMotivation ?? undefined,

      statut: c.statut as ApplicationStatus,
      motifRejet: c.motifRejet ?? undefined,
      dateTraitement: c.dateTraitement ? c.dateTraitement.toISOString() : undefined,
      adminTraitant: c.adminTraitant ?? undefined,

      documents: c.documents.map((d) => ({
        id: d.id,
        type: d.type,
        originalName: d.originalName,
        mimeType: d.mimeType,
        sizeBytes: d.sizeBytes,
        createdAt: d.createdAt.toISOString(),
        downloadUrl: `/api/v1/admin/applications/${c.id}/documents/${d.id}`,
      })),

      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    };
  }

  /**
   * Applique une transition de statut avec validation par machine à états et audit systématique.
   */
  async updateApplicationStatus(
    id: string,
    dto: UpdateStatusInput,
    meta: {
      adminId: string;
      ipAddress?: string | undefined;
      requestId?: string | undefined;
    },
  ): Promise<ApplicationDetailResult> {
    const current = await this.prisma.candidature.findUnique({
      where: { id },
      select: { id: true, statut: true, codeSuivi: true },
    });

    if (!current) {
      throw new NotFoundException('Dossier de candidature introuvable.');
    }

    const targetStatus = dto.statut as StatutCandidature;

    // Si le statut est identique, aucune action requise
    if (current.statut === targetStatus) {
      return this.getApplicationDetail(id);
    }

    // Contrôle de transition selon la machine à états
    const allowed = AdministrationService.ALLOWED_TRANSITIONS[current.statut];
    if (!allowed || !allowed.includes(targetStatus)) {
      throw new BadRequestException(
        `Transition de statut non autorisée : impossible de passer de "${current.statut}" à "${targetStatus}".`,
      );
    }

    // Motif obligatoire pour REJETE
    if (targetStatus === 'REJETE' && (!dto.motifRejet || dto.motifRejet.trim().length < 5)) {
      throw new BadRequestException(
        `Un motif clair d'au moins 5 caractères est obligatoire pour le statut "${targetStatus}".`,
      );
    }

    // Mise à jour atomique en base
    await this.prisma.candidature.update({
      where: { id },
      data: {
        statut: targetStatus,
        motifRejet: dto.motifRejet?.trim() ?? null,
        dateTraitement: new Date(),
        adminTraitantId: meta.adminId,
      },
    });

    // Journalisation d'audit immuable
    await this.auditService.log({
      actorAdminId: meta.adminId,
      actorType: 'ADMIN',
      action: 'APPLICATION_STATUS_UPDATED',
      resource: 'Candidature',
      resourceId: id,
      details: {
        codeSuivi: current.codeSuivi,
        oldStatus: current.statut,
        newStatus: targetStatus,
        motif: dto.motifRejet ?? null,
      },
      requestId: meta.requestId,
      ipAddress: meta.ipAddress,
    });

    this.logger.log(
      `Candidature ${current.codeSuivi} (${id}) : statut modifié de ${current.statut} vers ${targetStatus} par admin ${meta.adminId}`,
    );

    return this.getApplicationDetail(id);
  }
}
