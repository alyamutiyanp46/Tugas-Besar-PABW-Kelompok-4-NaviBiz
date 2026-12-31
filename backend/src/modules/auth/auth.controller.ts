import { Body, Controller, Headers, Post } from '@nestjs/common';
import { compatible } from '../../common/http/compat';
import { AuthService, } from './auth.service';
import { LoginDto, RegisterDto, VerifyOtpDto } from './auth.dto';

@Controller(['auth', 'api/auth'])
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(@Body() body: RegisterDto) {
    return compatible(await this.auth.register(body as unknown as Record<string, any>));
  }

  @Post('login')
  async login(@Body() body: LoginDto) {
    return compatible(await this.auth.login(body));
  }

  @Post(['register/verify', 'register/verify-otp'])
  async verifyConsumerRegistration(@Body() body: VerifyOtpDto, @Headers('authorization') authorization?: string) {
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    return compatible(await this.auth.verifyPhoneOtp(body.phone, body.code ?? body.otp ?? '', token));
  }

  @Post('verify-otp')
  async verifyCandidateRegistration(@Body() body: VerifyOtpDto, @Headers('authorization') authorization?: string) {
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    return compatible(await this.auth.verifyPhoneOtp(body.phone, body.code ?? body.otp ?? '', token));
  }
}
