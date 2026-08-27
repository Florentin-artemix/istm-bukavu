import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentService } from './document.service';
import { PrivateStorageService } from './private-storage.service';
import { LocalPrivateStorageAdapter } from './local-private-storage.adapter';
import { UploadValidationService } from './upload-validation';
import { PrismaService } from '../database/prisma.service';

@Module({
  controllers: [DocumentsController],
  providers: [
    DocumentService,
    PrivateStorageService,
    LocalPrivateStorageAdapter,
    UploadValidationService,
    PrismaService,
  ],
  exports: [
    DocumentService,
    PrivateStorageService,
    LocalPrivateStorageAdapter,
    UploadValidationService,
  ],
})
export class DocumentsModule {}
