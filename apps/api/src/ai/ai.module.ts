import { Module } from '@nestjs/common';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { PagesModule } from '../pages/pages.module';
import { WebsitesModule } from '../websites/websites.module';
import { AI_PROVIDER, type AiProvider } from './ai.provider';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AnthropicProvider, OpenAiProvider } from './providers/http-providers';

@Module({
  imports: [PagesModule, WebsitesModule],
  controllers: [AiController],
  providers: [
    AiService,
    {
      provide: AI_PROVIDER,
      inject: [APP_CONFIG],
      useFactory: (c: AppConfig): AiProvider | null => {
        if (!c.aiEnabled) return null;
        const opts = { apiKey: c.AI_API_KEY!, model: c.AI_MODEL, timeoutMs: c.AI_TIMEOUT_MS };
        return c.AI_PROVIDER === 'openai' ? new OpenAiProvider(opts) : new AnthropicProvider(opts);
      },
    },
  ],
})
export class AiModule {}
