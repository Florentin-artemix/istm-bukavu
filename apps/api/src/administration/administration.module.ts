import { Module } from '@nestjs/common';
import { AdministrationController } from './administration.controller';
import { AdministrationService } from './administration.service';
import { PrismaService } from '../database/prisma.service';

@Module({
  controllers: [AdministrationController],
  providers: [AdministrationService, PrismaService],
  exports: [AdministrationService],
})
export class AdministrationModule {}
