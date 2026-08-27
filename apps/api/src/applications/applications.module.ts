import { Module } from '@nestjs/common';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import { ApplicationDuplicateService } from './application-duplicate.service';
import { ApplicationWorkflowService } from './application-workflow.service';
import { DocumentsModule } from '../documents/documents.module';
import { PrismaService } from '../database/prisma.service';

@Module({
  imports: [DocumentsModule],
  controllers: [ApplicationsController],
  providers: [
    ApplicationsService,
    ApplicationDuplicateService,
    ApplicationWorkflowService,
    PrismaService,
  ],
  exports: [ApplicationsService],
})
export class ApplicationsModule {}
