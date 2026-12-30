import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { LayoutController } from './layout.controller';
import { SiteSnapshotService } from './site-snapshot.service';
import { SitesController } from './sites.controller';

@Module({
  imports: [AuthModule],
  controllers: [SitesController, LayoutController],
  providers: [SiteSnapshotService],
  exports: [SiteSnapshotService],
})
export class SitesModule {}
