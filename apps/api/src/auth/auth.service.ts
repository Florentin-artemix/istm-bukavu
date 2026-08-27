import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { PasswordService } from './password.service';
import { SessionService } from './session.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly sessionService: SessionService,
    private readonly auditService: AuditService,
  ) {}

  async login(
    email: string,
    password: string,
    ipAddress?: string,
    userAgent?: string,
    requestId?: string,
  ) {
    const normalizedEmail = email.trim().toLowerCase();

    const admin = await this.prisma.admin.findUnique({
      where: { email: normalizedEmail },
    });

    // Message non révélateur : ne pas distinguer email introuvable / mot de passe invalide
    if (!admin || !admin.actif) {
      await this.auditService.log({
        action: 'LOGIN_FAILED',
        resource: 'Admin',
        details: { reason: 'invalid_credentials' },
        requestId,
        ipAddress,
      });
      throw new UnauthorizedException('Identifiants invalides.');
    }

    const passwordValid = await this.passwordService.verify(admin.passwordHash, password);

    if (!passwordValid) {
      await this.auditService.log({
        actorAdminId: admin.id,
        action: 'LOGIN_FAILED',
        resource: 'Admin',
        resourceId: admin.id,
        details: { reason: 'invalid_password' },
        requestId,
        ipAddress,
      });
      throw new UnauthorizedException('Identifiants invalides.');
    }

    // Création de la session serveur
    const session = await this.sessionService.createSession(admin.id, ipAddress, userAgent);

    // Audit de la connexion réussie (sans secret)
    await this.auditService.log({
      actorAdminId: admin.id,
      action: 'LOGIN_SUCCESS',
      resource: 'Admin',
      resourceId: admin.id,
      requestId,
      ipAddress,
    });

    return {
      token: session.token,
      expiresAt: session.expiresAt,
      admin: {
        id: admin.id,
        nom: admin.nom,
        prenom: admin.prenom,
        email: admin.email,
        role: admin.role,
      },
    };
  }

  async logout(token: string, adminId?: string, requestId?: string, ipAddress?: string) {
    await this.sessionService.revokeSession(token);

    await this.auditService.log({
      actorAdminId: adminId,
      action: 'LOGOUT',
      resource: 'Admin',
      resourceId: adminId,
      requestId,
      ipAddress,
    });
  }

  async getProfile(token: string) {
    const admin = await this.sessionService.validateSession(token);
    if (!admin) {
      throw new UnauthorizedException('Session invalide ou expirée.');
    }
    return admin;
  }
}
