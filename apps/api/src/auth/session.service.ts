import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { randomBytes, createHash } from 'crypto';

@Injectable()
export class SessionService {
  private static readonly SESSION_EXPIRY_HOURS = 24;

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Crée une session serveur persistée en base pour un admin authentifié.
   * Retourne le token brut (à placer dans le cookie), jamais stocké tel quel en BDD.
   */
  async createSession(
    adminId: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{ token: string; expiresAt: Date }> {
    const token = randomBytes(48).toString('hex');
    const tokenHash = this.hashToken(token);
    const expiresAt = new Date(Date.now() + SessionService.SESSION_EXPIRY_HOURS * 60 * 60 * 1000);

    await this.prisma.adminSession.create({
      data: {
        tokenHash,
        adminId,
        expiresAt,
        ipAddress: ipAddress ? this.truncateIp(ipAddress) : null,
        userAgent: userAgent ? userAgent.substring(0, 255) : null,
      },
    });

    return { token, expiresAt };
  }

  /**
   * Valide un token de session : vérifie existence, expiration, révocation et admin actif.
   */
  async validateSession(token: string) {
    const tokenHash = this.hashToken(token);

    const session = await this.prisma.adminSession.findUnique({
      where: { tokenHash },
      include: {
        admin: {
          select: {
            id: true,
            nom: true,
            prenom: true,
            email: true,
            role: true,
            actif: true,
          },
        },
      },
    });

    if (!session) return null;
    if (session.revokedAt) return null;
    if (session.expiresAt < new Date()) return null;
    if (!session.admin.actif) return null;

    return session.admin;
  }

  /**
   * Révoque une session (logout).
   */
  async revokeSession(token: string): Promise<void> {
    const tokenHash = this.hashToken(token);

    await this.prisma.adminSession.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /**
   * Révoque toutes les sessions d'un admin (invalidation forcée).
   */
  async revokeAllSessions(adminId: string): Promise<void> {
    await this.prisma.adminSession.updateMany({
      where: { adminId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /**
   * Hache un token avec SHA-256 pour le stockage en BDD.
   * Le token brut n'est jamais stocké.
   */
  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  /**
   * Tronque l'adresse IP pour limiter la rétention de données personnelles.
   */
  private truncateIp(ip: string): string {
    // IPv4: masque le dernier octet ; IPv6: garde le préfixe /48
    if (ip.includes('.')) {
      const parts = ip.split('.');
      parts[3] = '0';
      return parts.join('.');
    }
    const parts = ip.split(':');
    return parts.slice(0, 3).join(':') + '::';
  }
}
