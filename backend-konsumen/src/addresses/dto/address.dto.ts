import { IsBoolean, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class AddressDto {
  @IsString({ message: 'Label alamat wajib diisi (mis. Rumah, Kantor).' })
  @IsNotEmpty({ message: 'Label alamat wajib diisi (mis. Rumah, Kantor).' })
  label: string;

  @IsString({ message: 'Nama penerima minimal 3 karakter.' })
  @MinLength(3, { message: 'Nama penerima minimal 3 karakter.' })
  recipient: string;

  @IsString({ message: 'Nomor HP harus 9-14 digit angka.' })
  @Matches(/^\d{9,14}$/, { message: 'Nomor HP harus 9-14 digit angka.' })
  phone: string;

  @IsString({ message: 'Alamat jalan minimal 5 karakter.' })
  @MinLength(5, { message: 'Alamat jalan minimal 5 karakter.' })
  street: string;

  @IsString({ message: 'Kota wajib diisi.' })
  @IsNotEmpty({ message: 'Kota wajib diisi.' })
  city: string;

  @IsString({ message: 'Provinsi wajib diisi.' })
  @IsNotEmpty({ message: 'Provinsi wajib diisi.' })
  province: string;

  @IsString({ message: 'Kode pos harus 5 digit angka.' })
  @Matches(/^\d{5}$/, { message: 'Kode pos harus 5 digit angka.' })
  postalCode: string;

  @IsOptional()
  @IsBoolean({ message: 'isPrimary harus boolean.' })
  isPrimary?: boolean;
}
