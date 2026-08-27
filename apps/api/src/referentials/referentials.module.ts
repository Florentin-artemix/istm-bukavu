import { Module } from '@nestjs/common';
import { ReferentialsController } from './referentials.controller';
import { ReferentialsService } from './referentials.service';
import { PrismaService } from '../database/prisma.service';

@Module({
  controllers: [ReferentialsController],
  providers: [ReferentialsService, PrismaService],
  exports: [ReferentialsService],
})
export class ReferentialsModule {}
