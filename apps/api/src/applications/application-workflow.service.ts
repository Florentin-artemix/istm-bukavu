import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { randomBytes } from 'crypto';

@Injectable()
export class ApplicationWorkflowService {
  // Alphabet sans caractères ambigus (pas de 0, O, 1, I, L)
  private static readonly ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Génère un code de suivi public unique et non devinable.
   * Format : ISTM-2026-XXXXXX (ex: ISTM-2026-7H9K3P)
   */
  async generateUniqueTrackingCode(): Promise<string> {
    const year = new Date().getFullYear();
    const maxAttempts = 5;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const randomPart = this.generateRandomString(6);
      const codeSuivi = `ISTM-${year}-${randomPart}`;

      const existing = await this.prisma.candidature.findUnique({
        where: { codeSuivi },
        select: { id: true },
      });

      if (!existing) {
        return codeSuivi;
      }
    }

    // Fallback avec timestamp si collision répétée
    return `ISTM-${year}-${Date.now().toString(36).toUpperCase()}`;
  }

  private generateRandomString(length: number): string {
    const bytes = randomBytes(length);
    let result = '';
    for (let i = 0; i < length; i++) {
      const byteValue = bytes[i] ?? 0;
      result +=
        ApplicationWorkflowService.ALPHABET[byteValue % ApplicationWorkflowService.ALPHABET.length];
    }
    return result;
  }
}
