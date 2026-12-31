import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { GoogleVerifier } from './google-verifier';
import { ProfileController } from './profile.controller';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';

@Module({
  imports: [JwtModule.register({})], // secret + algorithm are supplied per call by TokenService
  controllers: [AuthController, ProfileController],
  providers: [AuthService, AuthRepository, PasswordService, TokenService, GoogleVerifier],
  exports: [TokenService], // the global AuthGuard (registered in AppModule) needs it
})
export class AuthModule {}
