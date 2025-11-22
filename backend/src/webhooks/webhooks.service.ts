import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InstantDBService } from '../integrations/instantdb/instantdb.service';
import { ContentService } from '../content/content.service';

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(
    private readonly instantDBService: InstantDBService,
    private readonly contentService: ContentService,
  ) {}

  async handleDailyContentTrigger() {
    try {
      const businesses = await this.instantDBService.getAllActiveBusinesses();
      this.logger.log(`Processing daily content for ${businesses.length} businesses`);

      return {
        success: true,
        businesses: businesses.map((b) => ({
          id: b.id,
          name: b.name,
        })),
        count: businesses.length,
      };
    } catch (error) {
      this.logger.error(`Error in daily content trigger: ${error.message}`);
      throw error;
    }
  }

  async handleCustomRequest(data: {
    business_id: string;
    platform?: string;
    topic?: string;
    urgency?: string;
    custom_prompt?: string;
  }) {
    try {
      const { business_id, platform, topic, custom_prompt } = data;

      this.logger.log(`Custom content request for business: ${business_id}`);

      // Get business context
      const business = await this.instantDBService.getBusinessById(business_id);
      if (!business) {
        throw new BadRequestException('Business not found');
      }

      // Return request details for n8n processing
      return {
        success: true,
        request: {
          business_id,
          business_name: business.name,
          voice_profile: business.voice_profile,
          platform,
          topic,
          custom_prompt,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      this.logger.error(`Error in custom request: ${error.message}`);
      throw error;
    }
  }

  async handleContentReady(data: {
    business_id: string;
    date: string;
    contents: Array<{
      type: string;
      platform: string;
      title?: string;
      content: string;
      image_url?: string;
      hashtags?: string[];
    }>;
  }) {
    try {
      const { business_id, date, contents } = data;

      this.logger.log(
        `Saving ${contents.length} generated contents for business: ${business_id}`,
      );

      // Save all generated contents to InstantDB
      const savedContents = [];
      for (const item of contents) {
        const content = await this.contentService.createContent({
          business_id,
          date,
          type: item.type as any,
          platform: item.platform,
          title: item.title,
          content: item.content,
          image_url: item.image_url,
          hashtags: item.hashtags,
          status: 'generated' as any,
        });
        savedContents.push(content);
      }

      return {
        success: true,
        saved: savedContents.length,
        contents: savedContents,
      };
    } catch (error) {
      this.logger.error(`Error saving content: ${error.message}`);
      throw error;
    }
  }

  validateWebhookSecret(secret: string): boolean {
    const expectedSecret = process.env.N8N_WEBHOOK_SECRET;
    if (!expectedSecret) {
      this.logger.warn('N8N_WEBHOOK_SECRET not configured');
      return true; // Allow in development
    }
    return secret === expectedSecret;
  }
}
