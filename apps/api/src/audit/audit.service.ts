import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { Prisma } from '@prisma/client';

export interface AuditEntry {
  actorAdminId?: string | undefined;
  actorType?: string | undefined;
  action: string;
  resource: string;
  resourceId?: string | undefined;
  details?: Record<string, unknown> | undefined;
  requestId?: string | undefined;
  ipAddress?: string | undefined;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(entry: AuditEntry): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        actorAdminId: entry.actorAdminId ?? null,
        actorType: entry.actorType ?? 'ADMIN',
        action: entry.action,
        resource: entry.resource,
        resourceId: entry.resourceId ?? null,
        details:
          entry.details !== undefined && entry.details !== null
            ? (entry.details as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        requestId: entry.requestId ?? null,
        ipAddress: entry.ipAddress ?? null,
      },
    });
  }
}
