import { LoggerService, Injectable } from '@nestjs/common';
import { env } from '../config/env';

@Injectable()
export class StructuredLogger implements LoggerService {
  log(message: unknown, context?: string) {
    this.output('info', message, context);
  }

  error(message: unknown, trace?: string, context?: string) {
    this.output('error', message, context, { trace });
  }

  warn(message: unknown, context?: string) {
    this.output('warn', message, context);
  }

  debug(message: unknown, context?: string) {
    if (env.LOG_LEVEL === 'debug') {
      this.output('debug', message, context);
    }
  }

  verbose(message: unknown, context?: string) {
    if (env.LOG_LEVEL === 'debug') {
      this.output('debug', message, context);
    }
  }

  private output(
    level: string,
    message: unknown,
    context?: string,
    extra?: Record<string, unknown>,
  ) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      context: context || 'Application',
      message: typeof message === 'string' ? message : JSON.stringify(message),
      ...extra,
    };
    console.log(JSON.stringify(logEntry));
  }
}
