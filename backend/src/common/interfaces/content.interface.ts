export enum ContentType {
  BLOG = 'blog',
  TWITTER = 'twitter',
  INSTAGRAM = 'instagram',
  FACEBOOK = 'facebook',
  LINKEDIN = 'linkedin',
  YOUTUBE_SHORT = 'youtube_short',
  TIKTOK = 'tiktok',
}

export enum ContentStatus {
  PENDING = 'pending',
  GENERATED = 'generated',
  PUBLISHED = 'published',
  ERROR = 'error',
}

export interface Content {
  id: string;
  business_id: string;
  date: Date;
  type: ContentType;
  platform: string;
  title?: string;
  content: string;
  image_url?: string;
  hashtags?: string[];
  status: ContentStatus;
  metadata: Record<string, any>;
  created_at: Date;
}

export interface Theme {
  week: number;
  topic: string;
  subtopics: string[];
  keywords: string[];
}

export interface MonthlyThemes {
  id: string;
  business_id: string;
  month: string;
  themes: Theme[];
  created_at: Date;
}
