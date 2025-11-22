import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { GoogleDriveService } from '../integrations/google-drive/google-drive.service';
import { NanoBananaService } from '../integrations/nano-banana/nano-banana.service';
import { InstantDBService } from '../integrations/instantdb/instantdb.service';
import {
  GenerateImageDto,
  GenerateSocialMediaImageDto,
  GenerateInfographicDto,
} from './dto/generate-image.dto';

@Injectable()
export class AssetsService {
  private readonly logger = new Logger(AssetsService.name);

  constructor(
    private readonly googleDriveService: GoogleDriveService,
    private readonly nanoBananaService: NanoBananaService,
    private readonly instantDBService: InstantDBService,
  ) {}

  /**
   * Upload business logo to Google Drive
   */
  async uploadLogo(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    businessId: string,
  ) {
    try {
      this.logger.log(`Uploading logo for business: ${businessId}`);

      // Get or create business folder in Google Drive
      const folderId = await this.getOrCreateBusinessFolder(businessId);

      // Upload file to Google Drive
      const uploadResult = await this.googleDriveService.uploadFile(
        fileBuffer,
        `logo-${fileName}`,
        mimeType,
        folderId,
      );

      // Make file publicly accessible
      await this.googleDriveService.makeFilePublic(uploadResult.fileId);

      // Update business record in InstantDB with logo URL
      await this.instantDBService.update('Business', businessId, {
        logo_url: uploadResult.webContentLink,
        updated_at: new Date(),
      });

      this.logger.log(`Logo uploaded successfully for business: ${businessId}`);

      return {
        success: true,
        logoUrl: uploadResult.webContentLink,
        fileId: uploadResult.fileId,
      };
    } catch (error) {
      this.logger.error('Failed to upload logo:', error.message);
      throw error;
    }
  }

  /**
   * Get or create a Google Drive folder for a business
   */
  private async getOrCreateBusinessFolder(businessId: string): Promise<string> {
    try {
      // Check if business already has a folder
      const business = await this.instantDBService.queryOne('Business', {
        id: businessId,
      });

      if (!business) {
        throw new NotFoundException(`Business not found: ${businessId}`);
      }

      if (business.google_drive_folder_id) {
        return business.google_drive_folder_id;
      }

      // Create new folder
      const folderId = await this.googleDriveService.createFolder(
        `Business-${businessId}`,
      );

      // Update business record with folder ID
      await this.instantDBService.update('Business', businessId, {
        google_drive_folder_id: folderId,
        updated_at: new Date(),
      });

      return folderId;
    } catch (error) {
      this.logger.error('Failed to get/create business folder:', error.message);
      throw error;
    }
  }

  /**
   * Generate image using Nano Banana
   */
  async generateImage(generateImageDto: GenerateImageDto) {
    try {
      this.logger.log('Generating image with Nano Banana');

      const images = await this.nanoBananaService.generateImages(
        generateImageDto,
      );

      return {
        success: true,
        images: images.map((img) => ({
          data: img.base64Data,
          mimeType: img.mimeType,
        })),
      };
    } catch (error) {
      this.logger.error('Failed to generate image:', error.message);
      throw error;
    }
  }

  /**
   * Generate social media image
   */
  async generateSocialMediaImage(
    generateSocialMediaImageDto: GenerateSocialMediaImageDto,
  ) {
    try {
      const { platform, contentText, businessId } = generateSocialMediaImageDto;

      this.logger.log(
        `Generating ${platform} image for business: ${businessId}`,
      );

      // Get business voice profile
      const business = await this.instantDBService.queryOne('Business', {
        id: businessId,
      });

      if (!business) {
        throw new NotFoundException(`Business not found: ${businessId}`);
      }

      // Generate image
      const image = await this.nanoBananaService.generateSocialMediaImage(
        platform,
        contentText,
        business.voice_profile,
      );

      // Optionally upload to Google Drive for storage
      const folderId = await this.getOrCreateBusinessFolder(businessId);
      const fileName = `${platform}-${Date.now()}.png`;

      const uploadResult = await this.googleDriveService.uploadFile(
        Buffer.from(image.base64Data, 'base64'),
        fileName,
        'image/png',
        folderId,
      );

      await this.googleDriveService.makeFilePublic(uploadResult.fileId);

      return {
        success: true,
        image: {
          data: image.base64Data,
          mimeType: image.mimeType,
          url: uploadResult.webContentLink,
          fileId: uploadResult.fileId,
        },
      };
    } catch (error) {
      this.logger.error('Failed to generate social media image:', error.message);
      throw error;
    }
  }

  /**
   * Generate infographic
   */
  async generateInfographic(generateInfographicDto: GenerateInfographicDto) {
    try {
      this.logger.log('Generating infographic');

      const { title, data } = generateInfographicDto;

      const image = await this.nanoBananaService.generateInfographic(
        data,
        title,
      );

      return {
        success: true,
        image: {
          data: image.base64Data,
          mimeType: image.mimeType,
        },
      };
    } catch (error) {
      this.logger.error('Failed to generate infographic:', error.message);
      throw error;
    }
  }
}
