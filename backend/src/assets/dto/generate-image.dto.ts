import { IsString, IsOptional, IsIn, IsNumber, Min, Max } from 'class-validator';

export class GenerateImageDto {
  @IsString()
  prompt: string;

  @IsOptional()
  @IsIn(['1:1', '16:9', '9:16', '4:3', '3:4'])
  aspectRatio?: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(4)
  numberOfImages?: number;

  @IsOptional()
  @IsString()
  language?: string;
}

export class GenerateSocialMediaImageDto {
  @IsString()
  platform: string;

  @IsString()
  contentText: string;

  @IsString()
  businessId: string;
}

export class GenerateInfographicDto {
  @IsString()
  title: string;

  data: any;
}
