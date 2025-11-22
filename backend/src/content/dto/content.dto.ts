import { IsNotEmpty, IsString, IsEnum, IsOptional, IsArray, IsDateString, MaxLength } from 'class-validator';
import { ContentType, ContentStatus } from '../../common/interfaces/content.interface';

export class CreateContentDto {
  @IsNotEmpty()
  @IsString()
  business_id: string;

  @IsNotEmpty()
  @IsDateString()
  date: string;

  @IsNotEmpty()
  @IsEnum(ContentType)
  type: ContentType;

  @IsNotEmpty()
  @IsString()
  platform: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(10000)
  content: string;

  @IsOptional()
  @IsString()
  image_url?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hashtags?: string[];

  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;

  @IsOptional()
  metadata?: Record<string, any>;
}

export class UpdateContentDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  content?: string;

  @IsOptional()
  @IsString()
  image_url?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  hashtags?: string[];

  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;

  @IsOptional()
  metadata?: Record<string, any>;
}

export class GenerateContentDto {
  @IsNotEmpty()
  @IsString()
  business_id: string;

  @IsNotEmpty()
  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  custom_prompt?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  platforms?: string[];
}
