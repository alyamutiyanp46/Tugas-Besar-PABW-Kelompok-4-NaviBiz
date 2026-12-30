import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ProductBodyDto } from './dto/product-body.dto.js';
import {
  OwnerProductsService,
  type UploadedProductImage,
} from './owner-products.service.js';
import { ownerOk } from './owner-response.js';

@Controller('products')
@UseGuards(AuthGuard, RolesGuard)
@Roles('umkm', 'admin')
export class OwnerProductsController {
  constructor(private readonly productsService: OwnerProductsService) {}

  @Get()
  async list(@CurrentUserId() userId: string) {
    return ownerOk(await this.productsService.list(userId), 'Daftar produk.');
  }

  @Get(':id')
  async get(@CurrentUserId() userId: string, @Param('id') id: string) {
    return ownerOk(await this.productsService.get(userId, id), 'Detail produk.');
  }

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @CurrentUserId() userId: string,
    @Body() dto: ProductBodyDto,
    @UploadedFile() file?: UploadedProductImage,
  ) {
    return ownerOk(await this.productsService.create(userId, dto, file), 'Produk berhasil disimpan.');
  }

  @Put(':id')
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: ProductBodyDto,
    @UploadedFile() file?: UploadedProductImage,
  ) {
    return ownerOk(
      await this.productsService.update(userId, id, dto, file),
      'Produk berhasil diperbarui.',
    );
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('image'))
  patch(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: ProductBodyDto,
    @UploadedFile() file?: UploadedProductImage,
  ) {
    return this.update(userId, id, dto, file);
  }

  /** Frontend ProductEdit mengirim multipart dengan method POST ke /products/:id. */
  @Post(':id')
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('image'))
  updateViaPost(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: ProductBodyDto,
    @UploadedFile() file?: UploadedProductImage,
  ) {
    return this.update(userId, id, dto, file);
  }

  @Delete(':id')
  @HttpCode(200)
  async remove(@CurrentUserId() userId: string, @Param('id') id: string) {
    return ownerOk(await this.productsService.remove(userId, id), 'Produk berhasil dihapus.');
  }
}
