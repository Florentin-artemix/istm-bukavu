import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleAdmin } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AuthenticatedAdmin } from '../decorators/current-admin.decorator';
import { Request } from 'express';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleAdmin[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Pas de rôle spécifié = tout admin authentifié est autorisé
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const request = context.switchToHttp().getRequest<Request & { admin?: AuthenticatedAdmin }>();
    const admin = request.admin;

    if (!admin) {
      throw new ForbiddenException('Accès refusé.');
    }

    if (!requiredRoles.includes(admin.role as RoleAdmin)) {
      throw new ForbiddenException(
        'Vous ne disposez pas des habilitations nécessaires pour cette action.',
      );
    }

    return true;
  }
}
