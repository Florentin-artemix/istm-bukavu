import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class ApplicationDuplicateService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Vérifie si une candidature similaire existe déjà en base pour éviter les doublons.
   * Critères :
   * 1. Même adresse email
   * 2. Même combinaison (nom, postnom, date de naissance)
   */
  async checkDuplicate(params: {
    email: string;
    nom: string;
    postnom: string;
    dateNaissance: Date;
  }): Promise<void> {
    const normalizedEmail = params.email.trim().toLowerCase();
    const normalizedNom = params.nom.trim();
    const normalizedPostnom = params.postnom.trim();

    // 1. Vérification par email
    const existingByEmail = await this.prisma.candidature.findFirst({
      where: {
        email: {
          equals: normalizedEmail,
          mode: 'insensitive',
        },
      },
      select: { id: true, codeSuivi: true },
    });

    if (existingByEmail) {
      throw new ConflictException(
        'Une candidature a déjà été enregistrée avec cette adresse email. Utilisez le suivi pour consulter son état.',
      );
    }

    // 2. Vérification par identité et date de naissance
    const startOfDay = new Date(params.dateNaissance);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(params.dateNaissance);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const existingByIdentity = await this.prisma.candidature.findFirst({
      where: {
        nom: { equals: normalizedNom, mode: 'insensitive' },
        postnom: { equals: normalizedPostnom, mode: 'insensitive' },
        dateNaissance: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      select: { id: true, codeSuivi: true },
    });

    if (existingByIdentity) {
      throw new ConflictException(
        'Un dossier d’inscription existe déjà pour ce candidat (nom, postnom et date de naissance identiques).',
      );
    }
  }
}
