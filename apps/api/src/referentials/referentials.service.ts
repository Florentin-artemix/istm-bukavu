import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class ReferentialsService {
  constructor(private readonly prisma: PrismaService) {}

  async getActiveFilieres() {
    return this.prisma.filiere.findMany({
      where: { active: true },
      orderBy: { nom: 'asc' },
      select: {
        id: true,
        code: true,
        nom: true,
        mention: true,
        parcours: true,
        description: true,
      },
    });
  }

  async getActiveNiveaux() {
    return this.prisma.niveau.findMany({
      where: { actif: true },
      orderBy: { ordre: 'asc' },
      select: {
        id: true,
        code: true,
        libelle: true,
        ordre: true,
      },
    });
  }
}
