import { Allow, IsOptional, IsString } from 'class-validator';

export class CreateForumPostDto {
  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  tags?: string;

  @Allow()
  image?: string | null;
}

export class LikeForumPostDto {
  @Allow()
  likes?: string | number;
}

export class CreateForumCommentDto {
  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @IsString()
  text?: string;
}
