import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { LoginDto } from './auth.dto.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  /** Login satu pintu untuk portal: kembalikan role akun (staf atau pengguna NaviBiz). */
  @Post('portal-login')
  portalLogin(@Body() dto: LoginDto) {
    return this.auth.portalLogin(dto);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@Req() req: any) {
    return this.auth.me(req.profile);
  }
}
