import { Module } from '@nestjs/common';
import { WebsitesModule } from '../websites/websites.module';
import { DemosController } from './demos.controller';
import { OnboardingController } from './onboarding.controller';

@Module({ imports: [WebsitesModule], controllers: [DemosController, OnboardingController] })
export class OnboardingModule {}
