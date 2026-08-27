import { Controller, Post, Get, Body, Req, Res, HttpCode, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginSchema } from '@istm-bukavu/validation';
import { Public } from '../common/decorators/public.decorator';
import { CurrentAdmin, AuthenticatedAdmin } from '../common/decorators/current-admin.decorator';
import { env } from '../config/env';

const COOKIE_NAME = 'istm_session';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() body: unknown,
    @Req() req: Request & { requestId?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      res.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Données de connexion invalides.',
          fields: parsed.error.flatten().fieldErrors,
        },
        meta: {
          requestId: req.requestId || 'N/A',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    const result = await this.authService.login(
      parsed.data.email,
      parsed.data.password,
      req.ip,
      req.headers['user-agent'],
      req.requestId,
    );

    // Définition du cookie de session sécurisé
    res.cookie(COOKIE_NAME, result.token, {
      httpOnly: true,
      secure: env.COOKIE_SECURE,
      sameSite: 'lax',
      expires: result.expiresAt,
      path: '/',
    });

    return result.admin;
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: Request & { requestId?: string; sessionToken?: string },
    @Res({ passthrough: true }) res: Response,
    @CurrentAdmin() admin: AuthenticatedAdmin,
  ) {
    const token = req.cookies?.[COOKIE_NAME] || req.sessionToken;

    if (token) {
      await this.authService.logout(token, admin?.id, req.requestId, req.ip);
    }

    res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: env.COOKIE_SECURE,
      sameSite: 'lax',
      path: '/',
    });

    return { message: 'Déconnexion réussie.' };
  }

  @Get('me')
  async getProfile(@CurrentAdmin() admin: AuthenticatedAdmin) {
    return admin;
  }
}
