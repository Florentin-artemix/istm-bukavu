import { Module } from '@nestjs/common';
import { HealthModule } from './health/health.module';
import { ReferentialsModule } from './referentials/referentials.module';
import { AuthModule } from './auth/auth.module';
import { AuditModule } from './audit/audit.module';
import { ApplicationsModule } from './applications/applications.module';
import { DocumentsModule } from './documents/documents.module';
import { AdministrationModule } from './administration/administration.module';
import { PrismaService } from './database/prisma.service';

@Module({
  imports: [
    AuditModule,
    AuthModule,
    HealthModule,
    ReferentialsModule,
    ApplicationsModule,
    DocumentsModule,
    AdministrationModule,
  ],
  providers: [PrismaService],
})
export class AppModule {}
