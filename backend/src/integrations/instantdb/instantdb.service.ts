import { Injectable, Logger } from '@nestjs/common';
import { init } from '@instantdb/admin';
import { Business } from '../../common/interfaces/business.interface';
import { Content, MonthlyThemes } from '../../common/interfaces/content.interface';

@Injectable()
export class InstantDBService {
  private readonly logger = new Logger(InstantDBService.name);
  private db: any;

  constructor() {
    this.db = init({
      appId: process.env.INSTANTDB_APP_ID,
      adminToken: process.env.INSTANTDB_ADMIN_TOKEN,
    });
    this.logger.log('InstantDB initialized successfully');
  }

  // Business operations
  async getBusinessById(id: string): Promise<Business | null> {
    try {
      const { data } = await this.db.query({ businesses: { $: { where: { id } } } });
      return data.businesses[0] || null;
    } catch (error) {
      this.logger.error(`Error getting business: ${error.message}`);
      throw error;
    }
  }

  async getBusinessByEmail(email: string): Promise<Business | null> {
    try {
      const { data } = await this.db.query({ businesses: { $: { where: { email } } } });
      return data.businesses[0] || null;
    } catch (error) {
      this.logger.error(`Error getting business by email: ${error.message}`);
      throw error;
    }
  }

  async createBusiness(business: Partial<Business>): Promise<Business> {
    try {
      const result = await this.db.transact([
        this.db.tx.businesses[this.db.id()].update({
          ...business,
          created_at: new Date(),
          updated_at: new Date(),
        }),
      ]);
      this.logger.log(`Business created: ${business.name}`);
      return result;
    } catch (error) {
      this.logger.error(`Error creating business: ${error.message}`);
      throw error;
    }
  }

  async updateBusiness(id: string, updates: Partial<Business>): Promise<Business> {
    try {
      const result = await this.db.transact([
        this.db.tx.businesses[id].update({
          ...updates,
          updated_at: new Date(),
        }),
      ]);
      this.logger.log(`Business updated: ${id}`);
      return result;
    } catch (error) {
      this.logger.error(`Error updating business: ${error.message}`);
      throw error;
    }
  }

  // Content operations
  async getContentByDate(businessId: string, date: Date): Promise<Content[]> {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const { data } = await this.db.query({
        content: {
          $: {
            where: {
              business_id: businessId,
              date: { $gte: startOfDay, $lte: endOfDay },
            },
          },
        },
      });
      return data.content || [];
    } catch (error) {
      this.logger.error(`Error getting content by date: ${error.message}`);
      throw error;
    }
  }

  async getContentByRange(
    businessId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<Content[]> {
    try {
      const { data } = await this.db.query({
        content: {
          $: {
            where: {
              business_id: businessId,
              date: { $gte: startDate, $lte: endDate },
            },
          },
        },
      });
      return data.content || [];
    } catch (error) {
      this.logger.error(`Error getting content by range: ${error.message}`);
      throw error;
    }
  }

  async createContent(content: Partial<Content>): Promise<Content> {
    try {
      const result = await this.db.transact([
        this.db.tx.content[this.db.id()].update({
          ...content,
          created_at: new Date(),
        }),
      ]);
      this.logger.log(`Content created for business: ${content.business_id}`);
      return result;
    } catch (error) {
      this.logger.error(`Error creating content: ${error.message}`);
      throw error;
    }
  }

  async updateContent(id: string, updates: Partial<Content>): Promise<Content> {
    try {
      const result = await this.db.transact([
        this.db.tx.content[id].update(updates),
      ]);
      this.logger.log(`Content updated: ${id}`);
      return result;
    } catch (error) {
      this.logger.error(`Error updating content: ${error.message}`);
      throw error;
    }
  }

  async deleteContent(id: string): Promise<void> {
    try {
      await this.db.transact([this.db.tx.content[id].delete()]);
      this.logger.log(`Content deleted: ${id}`);
    } catch (error) {
      this.logger.error(`Error deleting content: ${error.message}`);
      throw error;
    }
  }

  // Monthly themes operations
  async getMonthlyThemes(
    businessId: string,
    month: string,
  ): Promise<MonthlyThemes | null> {
    try {
      const { data } = await this.db.query({
        monthly_themes: {
          $: { where: { business_id: businessId, month } },
        },
      });
      return data.monthly_themes[0] || null;
    } catch (error) {
      this.logger.error(`Error getting monthly themes: ${error.message}`);
      throw error;
    }
  }

  async createOrUpdateMonthlyThemes(
    themes: Partial<MonthlyThemes>,
  ): Promise<MonthlyThemes> {
    try {
      const existing = await this.getMonthlyThemes(
        themes.business_id,
        themes.month,
      );

      if (existing) {
        return await this.db.transact([
          this.db.tx.monthly_themes[existing.id].update(themes),
        ]);
      }

      const result = await this.db.transact([
        this.db.tx.monthly_themes[this.db.id()].update({
          ...themes,
          created_at: new Date(),
        }),
      ]);
      this.logger.log(`Monthly themes created for: ${themes.month}`);
      return result;
    } catch (error) {
      this.logger.error(`Error creating/updating monthly themes: ${error.message}`);
      throw error;
    }
  }

  // Utility methods
  async getAllActiveBusinesses(): Promise<Business[]> {
    try {
      const { data } = await this.db.query({ businesses: {} });
      return data.businesses || [];
    } catch (error) {
      this.logger.error(`Error getting active businesses: ${error.message}`);
      throw error;
    }
  }
}
