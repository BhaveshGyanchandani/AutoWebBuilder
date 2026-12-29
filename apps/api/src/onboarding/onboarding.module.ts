import { Module } from '@nestjs/common';
import { WebsitesModule } from '../websites/websites.module';
import { OnboardingController } from './onboarding.controller';

@Module({ imports: [WebsitesModule], controllers: [OnboardingController] })
export class OnboardingModule {}
