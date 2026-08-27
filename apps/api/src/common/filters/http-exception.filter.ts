import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiErrorResponse } from '@istm-bukavu/api-contracts';
import { StructuredLogger } from '../../observability/logger';

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new StructuredLogger();

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { requestId?: string }>();

    const requestId = request.requestId || (response.getHeader('x-request-id') as string) || 'N/A';
    const timestamp = new Date().toISOString();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'Une erreur interne est survenue sur le serveur.';
    let fields: Record<string, string[]> | undefined = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const resObj = res as Record<string, unknown>;
        message = (resObj['message'] as string) || message;
        code = (resObj['error'] as string) || `HTTP_${status}`;
        if (resObj['fields'] && typeof resObj['fields'] === 'object') {
          fields = resObj['fields'] as Record<string, string[]>;
        }
      }
    } else {
      // Log unhandled non-HttpExceptions with traceback
      this.logger.error(
        'Unhandled Exception Caught in Filter',
        exception instanceof Error ? exception.stack : String(exception),
        'GlobalFilter',
      );
    }

    const errorResponse: ApiErrorResponse = {
      success: false,
      error: {
        code,
        message,
        ...(fields ? { fields } : {}),
      },
      meta: {
        requestId,
        timestamp,
      },
    };

    response.status(status).json(errorResponse);
  }
}
