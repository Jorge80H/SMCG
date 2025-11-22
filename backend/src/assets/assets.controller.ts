import {
  Controller,
  Post,
  Body,
  UseGuards,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AssetsService } from './assets.service';
import { UploadLogoDto } from './dto/upload-logo.dto';
import {
  GenerateImageDto,
  GenerateSocialMediaImageDto,
  GenerateInfographicDto,
} from './dto/generate-image.dto';

@Controller('assets')
@UseGuards(JwtAuthGuard)
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post('upload-logo')
  @UseInterceptors(FileInterceptor('file'))
  async uploadLogo(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadLogoDto: UploadLogoDto,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Validate file type
    const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Invalid file type. Only PNG, JPEG, and WebP are allowed',
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new BadRequestException('File size must be less than 5MB');
    }

    return this.assetsService.uploadLogo(
      file.buffer,
      file.originalname,
      file.mimetype,
      uploadLogoDto.businessId,
    );
  }

  @Post('generate-image')
  async generateImage(@Body() generateImageDto: GenerateImageDto) {
    return this.assetsService.generateImage(generateImageDto);
  }

  @Post('generate-social-media-image')
  async generateSocialMediaImage(
    @Body() generateSocialMediaImageDto: GenerateSocialMediaImageDto,
  ) {
    return this.assetsService.generateSocialMediaImage(
      generateSocialMediaImageDto,
    );
  }

  @Post('generate-infographic')
  async generateInfographic(
    @Body() generateInfographicDto: GenerateInfographicDto,
  ) {
    return this.assetsService.generateInfographic(generateInfographicDto);
  }
}
