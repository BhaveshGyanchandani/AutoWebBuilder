import { Module, type OnApplicationBootstrap } from '@nestjs/common';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { SitesModule } from '../sites/sites.module';
import {
  createDeploymentProvider, createLocalProvider, createRepositoryProvider,
  DEPLOYMENT_PROVIDER, LOCAL_PROVIDER, REPOSITORY_PROVIDER,
} from './deployment-providers';
import { DeploymentsController } from './deployments.controller';
import { DeploymentRunner } from './deployments.runner';
import { DeploymentsService } from './deployments.service';

@Module({
  imports: [SitesModule],
  controllers: [DeploymentsController],
  providers: [
    DeploymentsService,
    DeploymentRunner,
    { provide: LOCAL_PROVIDER, inject: [APP_CONFIG], useFactory: (c: AppConfig) => createLocalProvider(c) },
    {
      provide: DEPLOYMENT_PROVIDER,
      inject: [APP_CONFIG, LOCAL_PROVIDER],
      useFactory: (c: AppConfig, local: ReturnType<typeof createLocalProvider>) => createDeploymentProvider(c, local),
    },
    { provide: REPOSITORY_PROVIDER, inject: [APP_CONFIG], useFactory: (c: AppConfig) => createRepositoryProvider(c) },
  ],
  exports: [LOCAL_PROVIDER, DeploymentRunner],
})
export class DeploymentsModule implements OnApplicationBootstrap {
  constructor(private readonly runner: DeploymentRunner) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.runner.failStale();
  }
}
