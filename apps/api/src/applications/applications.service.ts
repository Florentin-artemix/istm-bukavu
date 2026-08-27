import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { PrivateStorageService, StoredFileMetadata } from '../documents/private-storage.service';
import { ApplicationDuplicateService } from './application-duplicate.service';
import { ApplicationWorkflowService } from './application-workflow.service';
import { AuditService } from '../audit/audit.service';
import { CompleteApplicationInput } from '@istm-bukavu/validation';
import { ApplicationSubmissionResult, ApplicationTrackingStatus } from '@istm-bukavu/api-contracts';
import { DocumentType } from '@prisma/client';

export interface ApplicationFiles {
  diplome: Express.Multer.File;
  identite: Express.Multer.File;
  photo: Express.Multer.File;
  documentOptionnel?: Express.Multer.File | undefined;
}

@Injectable()
export class ApplicationsService {
  private readonly logger = new Logger(ApplicationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: PrivateStorageService,
    private readonly duplicateService: ApplicationDuplicateService,
    private readonly workflowService: ApplicationWorkflowService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Crée une candidature de manière transactionnelle avec documents et audit.
   */
  async createApplication(
    input: CompleteApplicationInput,
    files: ApplicationFiles,
    meta: { ipAddress?: string | undefined; requestId?: string | undefined },
  ): Promise<ApplicationSubmissionResult> {
    // 1. Vérification des doublons
    await this.duplicateService.checkDuplicate({
      email: input.email,
      nom: input.nom,
      postnom: input.postnom,
      dateNaissance: new Date(input.dateNaissance),
    });

    // 2. Vérification de l'existence et de l'activation des référentiels
    const filiere1 = await this.prisma.filiere.findFirst({
      where: { id: input.filiereChoix1Id, active: true },
    });
    if (!filiere1) {
      throw new BadRequestException('La filière choisie (premier choix) est invalide ou inactive.');
    }

    const niveau1 = await this.prisma.niveau.findFirst({
      where: { id: input.niveauChoix1Id, actif: true },
    });
    if (!niveau1) {
      throw new BadRequestException('Le niveau choisi (premier choix) est invalide ou inactif.');
    }

    if (input.filiereChoix2Id && input.filiereChoix2Id !== '') {
      const filiere2 = await this.prisma.filiere.findFirst({
        where: { id: input.filiereChoix2Id, active: true },
      });
      if (!filiere2) {
        throw new BadRequestException('La filière du second choix est invalide ou inactive.');
      }
    }

    if (input.niveauChoix2Id && input.niveauChoix2Id !== '') {
      const niveau2 = await this.prisma.niveau.findFirst({
        where: { id: input.niveauChoix2Id, actif: true },
      });
      if (!niveau2) {
        throw new BadRequestException('Le niveau du second choix est invalide ou inactif.');
      }
    }

    // 3. Génération du code de suivi
    const codeSuivi = await this.workflowService.generateUniqueTrackingCode();

    // 4. Écriture des fichiers dans le stockage privé avec suivi des clés pour nettoyage si erreur
    const storedFiles: { type: DocumentType; metadata: StoredFileMetadata }[] = [];

    try {
      // Diplôme obligatoire
      const diplomeMeta = await this.storageService.storeFile(files.diplome);
      storedFiles.push({ type: DocumentType.DIPLOME_EXETAT, metadata: diplomeMeta });

      // Pièce d'identité obligatoire
      const identiteMeta = await this.storageService.storeFile(files.identite);
      storedFiles.push({ type: DocumentType.PIECE_IDENTITE, metadata: identiteMeta });

      // Photo passeport obligatoire
      const photoMeta = await this.storageService.storeFile(files.photo);
      storedFiles.push({ type: DocumentType.PHOTO_PASSEPORT, metadata: photoMeta });

      // Document optionnel si fourni
      if (files.documentOptionnel) {
        const optionnelMeta = await this.storageService.storeFile(files.documentOptionnel);
        storedFiles.push({ type: DocumentType.DOCUMENT_OPTIONNEL, metadata: optionnelMeta });
      }

      // 5. Transaction Prisma : Enregistrement atomique de la candidature et des métadonnées
      const created = await this.prisma.$transaction(async (tx) => {
        const candidature = await tx.candidature.create({
          data: {
            codeSuivi,
            nom: input.nom.trim(),
            postnom: input.postnom.trim(),
            prenom: input.prenom.trim(),
            sexe: input.sexe,
            dateNaissance: new Date(input.dateNaissance),
            lieuNaissance: input.lieuNaissance.trim(),
            nationalite: input.nationalite.trim(),
            provinceOrigine: input.provinceOrigine.trim(),
            villeTerritoire: input.villeTerritoire.trim(),
            commune: input.commune.trim(),
            quartier: input.quartier.trim(),
            avenueRue: input.avenueRue.trim(),
            numeroMaison: input.numeroMaison?.trim() || null,
            typeInscription: input.typeInscription.trim(),

            ecoleProvenance: input.ecoleProvenance.trim(),
            optionSecondaire: input.optionSecondaire.trim(),
            pourcentageExetat: Number(input.pourcentageExetat),
            anneeObtentionExetat: input.anneeObtentionExetat.trim(),

            filiereChoix1Id: input.filiereChoix1Id,
            niveauChoix1Id: input.niveauChoix1Id,
            filiereChoix2Id:
              input.filiereChoix2Id && input.filiereChoix2Id !== '' ? input.filiereChoix2Id : null,
            niveauChoix2Id:
              input.niveauChoix2Id && input.niveauChoix2Id !== '' ? input.niveauChoix2Id : null,

            nomPere: input.nomPere.trim(),
            professionPere: input.professionPere?.trim() || null,
            nomMere: input.nomMere.trim(),
            professionMere: input.professionMere?.trim() || null,
            nomTuteur: input.nomTuteur.trim(),
            telephoneTuteur: input.telephoneTuteur.trim(),
            relationTuteur: input.relationTuteur.trim(),

            email: input.email.trim().toLowerCase(),
            telephone: input.telephone.trim(),
            adresseResidence: input.adresseResidence.trim(),
            lettreMotivation: input.lettreMotivation?.trim() || null,

            statut: 'EN_ATTENTE',
          },
        });

        // Insertion des métadonnées de chaque document
        for (const item of storedFiles) {
          await tx.candidatureDocument.create({
            data: {
              candidatureId: candidature.id,
              type: item.type,
              storageKey: item.metadata.storageKey,
              originalName: item.metadata.originalName,
              mimeType: item.metadata.mimeType,
              sizeBytes: item.metadata.sizeBytes,
              hash: item.metadata.hash,
            },
          });
        }

        return candidature;
      });

      // 6. Audit de la création (sans PII excessive ni secrets)
      await this.auditService.log({
        actorType: 'SYSTEM',
        action: 'CANDIDATURE_CREATED',
        resource: 'Candidature',
        resourceId: created.id,
        details: {
          codeSuivi: created.codeSuivi,
          filiereChoix1Id: created.filiereChoix1Id,
          niveauChoix1Id: created.niveauChoix1Id,
          documentCount: storedFiles.length,
        },
        requestId: meta.requestId,
        ipAddress: meta.ipAddress,
      });

      this.logger.log(`Nouvelle candidature enregistrée avec succès : ${created.codeSuivi}`);

      return {
        id: created.id,
        codeSuivi: created.codeSuivi,
        nom: created.nom,
        postnom: created.postnom,
        prenom: created.prenom,
        email: created.email,
        statut: created.statut,
        filiereNom: filiere1.nom,
        niveauLibelle: niveau1.libelle,
        dateSoumission: created.createdAt.toISOString(),
      };
    } catch (error) {
      // Nettoyage compensatoire des fichiers si la transaction ou l'insertion échoue
      this.logger.error('Échec de la soumission de candidature. Nettoyage des fichiers...', error);
      for (const item of storedFiles) {
        await this.storageService.deleteFile(item.metadata.storageKey);
      }
      throw error;
    }
  }

  /**
   * Consultation publique du statut d'une candidature par code de suivi.
   * Retourne strictement le statut minimal, sans PII ni documents.
   */
  async trackApplication(code: string): Promise<ApplicationTrackingStatus> {
    const normalizedCode = code.trim().toUpperCase();

    const candidature = await this.prisma.candidature.findUnique({
      where: { codeSuivi: normalizedCode },
      include: {
        filiereChoix1: { select: { nom: true } },
        niveauChoix1: { select: { libelle: true } },
      },
    });

    if (!candidature) {
      throw new NotFoundException('Aucun dossier d’inscription trouvé pour ce code de suivi.');
    }

    return {
      codeSuivi: candidature.codeSuivi,
      statut: candidature.statut,
      dateSoumission: candidature.createdAt.toISOString(),
      filiereNom: candidature.filiereChoix1.nom,
      niveauLibelle: candidature.niveauChoix1.libelle,
      ...(candidature.statut === 'REJETE' && candidature.motifRejet
        ? { motifRejet: candidature.motifRejet }
        : {}),
    };
  }
}
