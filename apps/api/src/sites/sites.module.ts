import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SiteSnapshotService } from './site-snapshot.service';
import { SitesController } from './sites.controller';

@Module({
  imports: [AuthModule],
  controllers: [SitesController],
  providers: [SiteSnapshotService],
  exports: [SiteSnapshotService],
})
export class SitesModule {}
