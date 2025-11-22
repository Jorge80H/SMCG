import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InstantDBService } from '../integrations/instantdb/instantdb.service';
import { CreateContentDto, UpdateContentDto, GenerateContentDto } from './dto/content.dto';
import { Content } from '../common/interfaces/content.interface';

@Injectable()
export class ContentService {
  private readonly logger = new Logger(ContentService.name);

  constructor(private readonly instantDBService: InstantDBService) {}

  async getContentByDate(businessId: string, date: string): Promise<Content[]> {
    try {
      const parsedDate = new Date(date);
      const content = await this.instantDBService.getContentByDate(businessId, parsedDate);
      this.logger.log(`Retrieved ${content.length} content items for ${date}`);
      return content;
    } catch (error) {
      this.logger.error(`Error getting content by date: ${error.message}`);
      throw error;
    }
  }

  async getContentByRange(
    businessId: string,
    startDate: string,
    endDate: string,
  ): Promise<Content[]> {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const content = await this.instantDBService.getContentByRange(businessId, start, end);
      this.logger.log(`Retrieved ${content.length} content items for range ${startDate} to ${endDate}`);
      return content;
    } catch (error) {
      this.logger.error(`Error getting content by range: ${error.message}`);
      throw error;
    }
  }

  async createContent(createContentDto: CreateContentDto): Promise<Content> {
    try {
      const content = await this.instantDBService.createContent({
        ...createContentDto,
        date: new Date(createContentDto.date),
      });
      this.logger.log(`Content created: ${content.id}`);
      return content;
    } catch (error) {
      this.logger.error(`Error creating content: ${error.message}`);
      throw error;
    }
  }

  async updateContent(id: string, updateContentDto: UpdateContentDto): Promise<Content> {
    try {
      const content = await this.instantDBService.updateContent(id, updateContentDto);
      this.logger.log(`Content updated: ${id}`);
      return content;
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new NotFoundException(`Content with ID ${id} not found`);
      }
      this.logger.error(`Error updating content: ${error.message}`);
      throw error;
    }
  }

  async deleteContent(id: string): Promise<void> {
    try {
      await this.instantDBService.deleteContent(id);
      this.logger.log(`Content deleted: ${id}`);
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new NotFoundException(`Content with ID ${id} not found`);
      }
      this.logger.error(`Error deleting content: ${error.message}`);
      throw error;
    }
  }

  async generateContent(generateContentDto: GenerateContentDto): Promise<{ message: string; jobId: string }> {
    try {
      // This will trigger the n8n workflow
      // Implementation will be completed in Phase 3
      this.logger.log(`Content generation triggered for business: ${generateContentDto.business_id}`);

      return {
        message: 'Content generation started',
        jobId: `job-${Date.now()}`, // Temporary placeholder
      };
    } catch (error) {
      this.logger.error(`Error triggering content generation: ${error.message}`);
      throw error;
    }
  }
}
