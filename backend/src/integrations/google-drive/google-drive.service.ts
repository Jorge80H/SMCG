import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';
import { Readable } from 'stream';

@Injectable()
export class GoogleDriveService {
  private readonly logger = new Logger(GoogleDriveService.name);
  private drive;

  constructor(private configService: ConfigService) {
    this.initializeDrive();
  }

  private initializeDrive() {
    try {
      const auth = new google.auth.GoogleAuth({
        credentials: {
          client_email: this.configService.get<string>('GOOGLE_CLIENT_EMAIL'),
          private_key: this.configService
            .get<string>('GOOGLE_PRIVATE_KEY')
            ?.replace(/\\n/g, '\n'),
        },
        scopes: ['https://www.googleapis.com/auth/drive.file'],
      });

      this.drive = google.drive({ version: 'v3', auth });
      this.logger.log('Google Drive service initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Google Drive:', error.message);
      throw error;
    }
  }

  /**
   * Upload a file to Google Drive
   * @param fileBuffer - File buffer to upload
   * @param fileName - Name for the file
   * @param mimeType - MIME type of the file
   * @param folderId - Optional folder ID to upload to
   * @returns File metadata including file ID and web view link
   */
  async uploadFile(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    folderId?: string,
  ): Promise<{ fileId: string; webViewLink: string; webContentLink: string }> {
    try {
      const fileMetadata: any = {
        name: fileName,
      };

      if (folderId) {
        fileMetadata.parents = [folderId];
      }

      const media = {
        mimeType: mimeType,
        body: Readable.from(fileBuffer),
      };

      const response = await this.drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, webViewLink, webContentLink',
      });

      this.logger.log(`File uploaded successfully: ${response.data.id}`);

      return {
        fileId: response.data.id,
        webViewLink: response.data.webViewLink,
        webContentLink: response.data.webContentLink,
      };
    } catch (error) {
      this.logger.error('Failed to upload file to Google Drive:', error.message);
      throw error;
    }
  }

  /**
   * Create a folder in Google Drive
   * @param folderName - Name for the folder
   * @param parentFolderId - Optional parent folder ID
   * @returns Folder ID
   */
  async createFolder(
    folderName: string,
    parentFolderId?: string,
  ): Promise<string> {
    try {
      const fileMetadata: any = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
      };

      if (parentFolderId) {
        fileMetadata.parents = [parentFolderId];
      }

      const response = await this.drive.files.create({
        requestBody: fileMetadata,
        fields: 'id',
      });

      this.logger.log(`Folder created successfully: ${response.data.id}`);
      return response.data.id;
    } catch (error) {
      this.logger.error('Failed to create folder:', error.message);
      throw error;
    }
  }

  /**
   * Make a file publicly accessible
   * @param fileId - File ID to make public
   */
  async makeFilePublic(fileId: string): Promise<void> {
    try {
      await this.drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      this.logger.log(`File made public: ${fileId}`);
    } catch (error) {
      this.logger.error('Failed to make file public:', error.message);
      throw error;
    }
  }

  /**
   * Delete a file from Google Drive
   * @param fileId - File ID to delete
   */
  async deleteFile(fileId: string): Promise<void> {
    try {
      await this.drive.files.delete({
        fileId: fileId,
      });

      this.logger.log(`File deleted successfully: ${fileId}`);
    } catch (error) {
      this.logger.error('Failed to delete file:', error.message);
      throw error;
    }
  }

  /**
   * Get file metadata
   * @param fileId - File ID
   * @returns File metadata
   */
  async getFileMetadata(fileId: string): Promise<any> {
    try {
      const response = await this.drive.files.get({
        fileId: fileId,
        fields: 'id, name, mimeType, webViewLink, webContentLink, createdTime',
      });

      return response.data;
    } catch (error) {
      this.logger.error('Failed to get file metadata:', error.message);
      throw error;
    }
  }
}
