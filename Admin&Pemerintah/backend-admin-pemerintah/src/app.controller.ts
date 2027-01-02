import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  index() {
    return {
      name: 'NaviBiz API',
      status: 'ok',
      message: 'Backend berjalan. Endpoint tersedia di /api/auth, /api/admin, /api/government, /api/umkm.',
      login: 'POST /api/auth/login',
    };
  }

  @Get('health')
  health() {
    return { status: 'ok' };
  }
}
