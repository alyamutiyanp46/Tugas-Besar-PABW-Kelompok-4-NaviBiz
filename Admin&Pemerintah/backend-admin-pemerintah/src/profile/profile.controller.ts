import { Body, Controller, Get, Patch, Req, UseGuards, ForbiddenException } from '@nestjs/common';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { AuthGuard } from '../auth/auth.guard.js';
import { serializeOwner } from '../auth/auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

export class UpdateProfileDto {
  @IsOptional() @IsString() @IsNotEmpty({ message: 'Nama wajib diisi.' }) @MaxLength(120) name?: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(80) city?: string;
}

@Controller('profile')
@UseGuards(AuthGuard)
export class ProfileController {
  constructor(private readonly prisma: PrismaService) {}

  private ownerOf(req: any) {
    if (!req.owner) throw new ForbiddenException('Profil pemilik UMKM tidak ditemukan.');
    return req.owner;
  }

  @Get('me')
  me(@Req() req: any) {
    return { data: serializeOwner(this.ownerOf(req)) };
  }

  @Patch('me')
  async update(@Req() req: any, @Body() dto: UpdateProfileDto) {
    const owner = this.ownerOf(req);
    const updated = await this.prisma.user.update({ where: { id: owner.id }, data: { ...dto } });
    return { data: serializeOwner(updated) };
  }
}
