import { Global, Module } from '@nestjs/common';
import { type AppConfig, loadConfig } from './env';

export const APP_CONFIG = Symbol('APP_CONFIG');

/** Provides the validated, typed config object. Inject with `@Inject(APP_CONFIG)`. */
@Global()
@Module({
  providers: [{ provide: APP_CONFIG, useFactory: (): AppConfig => loadConfig() }],
  exports: [APP_CONFIG],
})
export class ConfigModule {}
