/**
 * Live demo shops for the public website: every design built with sample products, exactly as the
 * publisher builds a customer's site. Nothing here is read from or written to the database.
 */
import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { buildSite, sampleSite, type SiteFile } from '@website-platform/templates';
import type { Response } from 'express';
import { Public } from '../common/decorators/public.decorator';

// A design's demo only changes when the code does, so it is built once per server.
const built = new Map<string, Map<string, SiteFile>>();

function demoFiles(templateId: string) {
  let files = built.get(templateId);
  if (!files) {
    const site = sampleSite(templateId);
    if (!site) return null;
    files = new Map(buildSite(site, { mode: 'preview', basePath: `/demos/${templateId}` }).map((f) => [f.path, f]));
    built.set(templateId, files);
  }
  return files;
}

/** Served to visitors at /demos/... (the dashboard forwards that address here). */
@Public()
@SkipThrottle()
@Controller('demos')
export class DemosController {
  @Get([':templateId', ':templateId/*path'])
  serve(@Param('templateId') templateId: string, @Param('path') rest: string[] | string | undefined, @Res() res: Response) {
    const files = demoFiles(templateId);
    const path = (Array.isArray(rest) ? rest.join('/') : (rest ?? '')).replace(/\/+$/, '');
    const file = files?.get(path) ?? files?.get(path ? `${path}/index.html` : 'index.html');
    if (!file) throw new NotFoundException();
    const type = file.path.endsWith('.html') ? 'text/html' : file.path.endsWith('.css') ? 'text/css' : file.path.endsWith('.js') ? 'text/javascript' : file.path.endsWith('.xml') ? 'application/xml' : 'text/plain';
    const content = type === 'text/html' ? String(file.content).replace('Preview: this site is not published yet', 'Demo shop with sample products · checkout is switched off') : file.content;
    res.set({ 'Content-Type': `${type}; charset=utf-8`, 'X-Robots-Tag': 'noindex' }).send(content);
  }
}
