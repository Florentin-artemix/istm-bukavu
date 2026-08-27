import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export interface AuthenticatedAdmin {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: 'SUPER_ADMIN' | 'AGENT_ACADEMIQUE';
  actif: boolean;
}

export const CurrentAdmin = createParamDecorator(
  (data: keyof AuthenticatedAdmin | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<Request & { admin?: AuthenticatedAdmin }>();
    const admin = request.admin;
    return data ? admin?.[data] : admin;
  },
);
