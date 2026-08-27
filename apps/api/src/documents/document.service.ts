import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { PrivateStorageService } from './private-storage.service';
import { AuditService } from '../audit/audit.service';
import { Readable } from 'stream';
import { CandidatureDocument } from '@prisma/client';

export interface StreamableDocumentResult {
  stream: Readable;
  document: CandidatureDocument;
}

@Injectable()
export class DocumentService {
  private readonly logger = new Logger(DocumentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: PrivateStorageService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Récupère un document pour streaming contrôlé après vérification des droits :
   * 1. Existence du document en base
   * 2. Contrôle horizontal : appartenance stricte à la candidature passée en paramètre
   * 3. Ouverture du flux Readable depuis le stockage privé
   * 4. Enregistrement d'un log d'audit immuable
   */
  async getDocumentForStreaming(
    candidatureId: string,
    documentId: string,
    meta: {
      adminId: string;
      ipAddress?: string | undefined;
      requestId?: string | undefined;
    },
  ): Promise<StreamableDocumentResult> {
    const doc = await this.prisma.candidatureDocument.findUnique({
      where: { id: documentId },
    });

    if (!doc) {
      throw new NotFoundException('Document introuvable.');
    }

    // Contrôle d'accès horizontal : le document doit appartenir à la candidature demandée
    if (doc.candidatureId !== candidatureId) {
      this.logger.warn(
        `Tentative d'accès non autorisé : le document ${documentId} n'appartient pas au dossier ${candidatureId}`,
      );
      throw new ForbiddenException(
        'Ce document n’appartient pas au dossier d’inscription spécifié.',
      );
    }

    // Ouverture du flux depuis le stockage privé
    const stream = await this.storageService.getReadStream(doc.storageKey);

    // Audit de consultation du document
    await this.auditService.log({
      actorAdminId: meta.adminId,
      actorType: 'ADMIN',
      action: 'DOCUMENT_ACCESSED',
      resource: 'CandidatureDocument',
      resourceId: doc.id,
      details: {
        candidatureId: doc.candidatureId,
        type: doc.type,
        mimeType: doc.mimeType,
        sizeBytes: doc.sizeBytes,
      },
      requestId: meta.requestId,
      ipAddress: meta.ipAddress,
    });

    return { stream, document: doc };
  }

  /**
   * Récupère les métadonnées de tous les documents rattachés à une candidature.
   */
  async getDocumentsByCandidature(candidatureId: string): Promise<CandidatureDocument[]> {
    return this.prisma.candidatureDocument.findMany({
      where: { candidatureId },
      orderBy: { createdAt: 'asc' },
    });
  }
}
