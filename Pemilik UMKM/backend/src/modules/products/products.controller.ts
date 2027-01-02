import { Body, Controller, Delete, Get, Param, Post, Put, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '../../common/auth/authenticated-user';
import { SupabaseAuthGuard } from '../../common/auth/supabase-auth.guard';
import { compatible } from '../../common/http/compat';
import { ProductsService, UploadedImage } from './products.service';
import { ProductDto } from './product.dto';

@Controller(['products', 'api/products'])
@UseGuards(SupabaseAuthGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}
  @Get() async list(@CurrentUser() user: any) { return compatible(await this.products.list(user)); }
  @Get(':id') async find(@CurrentUser() user: any, @Param('id') id: string) { return compatible(await this.products.find(user, id)); }
  @Post() @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 2 * 1024 * 1024 } }))
  async create(@CurrentUser() user: any, @Body() body: ProductDto, @UploadedFile() image?: UploadedImage) {
    if (image) { const uploaded = await this.products.uploadImage(user, undefined, image); body.image_path = uploaded.image_path; }
    return compatible(await this.products.create(user, body));
  }
  @Post(':id') @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 2 * 1024 * 1024 } }))
  async updateMultipart(@CurrentUser() user: any, @Param('id') id: string, @Body() body: ProductDto, @UploadedFile() image?: UploadedImage) {
    if (image) { const uploaded = await this.products.uploadImage(user, id, image); body.image_path = uploaded.image_path; }
    return compatible(await this.products.update(user, id, body));
  }
  @Put(':id') async update(@CurrentUser() user: any, @Param('id') id: string, @Body() body: ProductDto) { return compatible(await this.products.update(user, id, body)); }
  @Delete(':id') async remove(@CurrentUser() user: any, @Param('id') id: string) { return compatible(await this.products.remove(user, id)); }
}
