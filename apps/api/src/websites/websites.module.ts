import { Module } from '@nestjs/common';
import { TemplatesModule } from '../templates/templates.module';
import { WebsitesController } from './websites.controller';
import { WebsitesRepository } from './websites.repository';
import { WebsitesService } from './websites.service';

@Module({
  imports: [TemplatesModule],
  controllers: [WebsitesController],
  providers: [WebsitesService, WebsitesRepository],
  exports: [WebsitesService],
})
export class WebsitesModule {}
