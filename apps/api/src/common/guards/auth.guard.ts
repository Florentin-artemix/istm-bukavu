import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { SessionService } from '../../auth/session.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { AuthenticatedAdmin } from '../decorators/current-admin.decorator';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessionService: SessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Vérifier si la route est marquée @Public()
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context
      .switchToHttp()
      .getRequest<Request & { admin?: AuthenticatedAdmin; requestId?: string }>();

    const token = this.extractTokenFromCookie(request);
    if (!token) {
      throw new UnauthorizedException('Authentification requise.');
    }

    const admin = await this.sessionService.validateSession(token);
    if (!admin) {
      throw new UnauthorizedException('Session invalide ou expirée.');
    }

    // Attacher l'admin et le token à la requête pour usage ultérieur
    request.admin = admin as AuthenticatedAdmin;
    (request as Request & { sessionToken?: string }).sessionToken = token;

    return true;
  }

  private extractTokenFromCookie(request: Request): string | undefined {
    return request.cookies?.['istm_session'] as string | undefined;
  }
}
