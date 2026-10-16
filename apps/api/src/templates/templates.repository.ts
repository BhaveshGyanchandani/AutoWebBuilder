import { Injectable } from '@nestjs/common';
import type { PageSchema, Template } from '@website-platform/database';
import { PrismaService } from '../prisma/prisma.service';

export type TemplateWithSchemas = Template & { pageSchemas: PageSchema[] };

/** Templates are platform-wide reference data (not tenant-owned), so no tenant scoping here. */
@Injectable()
export class TemplatesRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAllActive(): Promise<TemplateWithSchemas[]> {
    return this.prisma.template.findMany({
      where: { status: 'ACTIVE' },
      include: { pageSchemas: { where: { status: 'ACTIVE' } } },
      orderBy: { templateId: 'asc' },
    });
  }

  findActive(templateId: string): Promise<TemplateWithSchemas | null> {
    return this.prisma.template.findFirst({
      where: { templateId, status: 'ACTIVE' },
      include: { pageSchemas: { where: { status: 'ACTIVE' }, orderBy: { createdAt: 'asc' } } },
    });
  }
}
