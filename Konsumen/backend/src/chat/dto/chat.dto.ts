import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class OpenConversationDto {
  /** Dipakai konsumen: toko/UMKM yang ingin dihubungi. */
  @IsOptional()
  @IsString({ message: 'umkmId harus berupa teks.' })
  umkmId?: string;

  /** Dipakai pemilik UMKM: id konsumen yang ingin dihubungi. */
  @IsOptional()
  @IsString({ message: 'buyerId harus berupa teks.' })
  buyerId?: string;

  /** Dipakai pemilik UMKM: nomor WhatsApp konsumen yang ingin dihubungi. */
  @IsOptional()
  @IsString({ message: 'buyerPhone harus berupa teks.' })
  buyerPhone?: string;
}

export class SendChatMessageDto {
  @IsString({ message: 'Pesan wajib berupa teks.' })
  @IsNotEmpty({ message: 'Pesan tidak boleh kosong.' })
  @MaxLength(2000, { message: 'Pesan maksimal 2000 karakter.' })
  text: string;
}
