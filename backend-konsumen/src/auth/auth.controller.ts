import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import type { AuthSessionResponse } from '../common/types.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto): Promise<AuthSessionResponse> {
    return this.authService.login(dto);
  }

  @Post('register')
  register(@Body() dto: RegisterDto): Promise<AuthSessionResponse> {
    return this.authService.register(dto);
  }

  @Post('google')
  @HttpCode(200)
  loginWithGoogle(): Promise<AuthSessionResponse> {
    return this.authService.loginWithGoogle();
  }

  /** JWT bersifat stateless — logout cukup membuang token di sisi client. */
  @Post('logout')
  @HttpCode(204)
  logout(): void {
    return undefined;
  }
}
