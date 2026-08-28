import { IsBoolean, IsOptional, IsString, MaxLength, MinLength, IsUrl, IsDateString } from 'class-validator';

export class CreateNewsDto {
  @IsString()
  @MinLength(3, { message: 'Title must be at least 3 characters long' })
  @MaxLength(255, { message: 'Title must not exceed 255 characters' })
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Excerpt must not exceed 500 characters' })
  excerpt?: string;

  @IsString()
  @MinLength(10, { message: 'Content must be at least 10 characters long' })
  content: string;

  @IsOptional()
  @IsString()
  @IsUrl({}, { message: 'Cover image URL must be a valid URL' })
  coverImageUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'Author name must not exceed 255 characters' })
  authorName?: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}