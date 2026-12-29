import { IsBoolean, IsIn, IsOptional } from 'class-validator';

export class UpdateSettingsDto {
  @IsOptional()
  @IsBoolean({ message: 'pushOrderUpdates harus boolean.' })
  pushOrderUpdates?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'pushPromos harus boolean.' })
  pushPromos?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'darkMode harus boolean.' })
  darkMode?: boolean;

  @IsOptional()
  @IsIn(['id', 'en'], { message: 'Bahasa harus id atau en.' })
  language?: string;
}
