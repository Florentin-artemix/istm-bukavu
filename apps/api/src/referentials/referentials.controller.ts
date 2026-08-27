import { Controller, Get } from '@nestjs/common';
import { ReferentialsService } from './referentials.service';
import { Public } from '../common/decorators/public.decorator';

@Public()
@Controller('referentials')
export class ReferentialsController {
  constructor(private readonly referentialsService: ReferentialsService) {}

  @Get('filieres')
  async getFilieres() {
    return this.referentialsService.getActiveFilieres();
  }

  @Get('niveaux')
  async getNiveaux() {
    return this.referentialsService.getActiveNiveaux();
  }
}
