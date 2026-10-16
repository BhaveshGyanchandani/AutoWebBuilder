import { Controller, Get, Param } from '@nestjs/common';
import { TemplatesService, type TemplateDetailDto, type TemplateSummaryDto } from './templates.service';

@Controller('templates')
export class TemplatesController {
  constructor(private readonly templates: TemplatesService) {}

  @Get()
  list(): Promise<TemplateSummaryDto[]> {
    return this.templates.list();
  }

  @Get(':templateId')
  get(@Param('templateId') templateId: string): Promise<TemplateDetailDto> {
    return this.templates.get(templateId);
  }
}
