import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface ImageGenerationOptions {
  prompt: string;
  aspectRatio?: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
  numberOfImages?: number; // 1-4
  language?: string;
}

export interface GeneratedImage {
  base64Data: string;
  mimeType: string;
}

@Injectable()
export class NanoBananaService {
  private readonly logger = new Logger(NanoBananaService.name);
  private genAI: GoogleGenerativeAI;
  private model;

  constructor(private configService: ConfigService) {
    this.initializeGemini();
  }

  private initializeGemini() {
    try {
      const apiKey = this.configService.get<string>('GEMINI_API_KEY');

      if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not configured');
      }

      this.genAI = new GoogleGenerativeAI(apiKey);

      // Using Gemini 2.5 Flash Image (Nano Banana)
      // For Nano Banana Pro, use 'gemini-3-pro-image'
      this.model = this.genAI.getGenerativeModel({
        model: 'gemini-2.5-flash-image'
      });

      this.logger.log('Nano Banana (Gemini Image) service initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Nano Banana service:', error.message);
      throw error;
    }
  }

  /**
   * Generate images using Nano Banana (Gemini Image Generation)
   * @param options - Image generation options
   * @returns Array of generated images
   */
  async generateImages(
    options: ImageGenerationOptions,
  ): Promise<GeneratedImage[]> {
    try {
      const {
        prompt,
        aspectRatio = '1:1',
        numberOfImages = 1,
        language = 'es',
      } = options;

      // Build the complete prompt with specifications
      const enhancedPrompt = this.buildEnhancedPrompt(
        prompt,
        aspectRatio,
        language,
      );

      this.logger.log(`Generating ${numberOfImages} image(s) with Nano Banana`);

      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: enhancedPrompt }] }],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192,
        },
      });

      const response = await result.response;
      const images: GeneratedImage[] = [];

      // Process the response to extract images
      // Note: The actual API response format may vary
      // This is a placeholder structure
      if (response.candidates && response.candidates.length > 0) {
        for (const candidate of response.candidates.slice(0, numberOfImages)) {
          if (candidate.content && candidate.content.parts) {
            for (const part of candidate.content.parts) {
              if (part.inlineData) {
                images.push({
                  base64Data: part.inlineData.data,
                  mimeType: part.inlineData.mimeType || 'image/png',
                });
              }
            }
          }
        }
      }

      this.logger.log(`Successfully generated ${images.length} image(s)`);
      return images;
    } catch (error) {
      this.logger.error('Failed to generate images:', error.message);
      throw error;
    }
  }

  /**
   * Generate image for social media post
   * @param platform - Social media platform
   * @param contentText - Post content text
   * @param businessVoice - Business voice profile
   * @returns Generated image
   */
  async generateSocialMediaImage(
    platform: string,
    contentText: string,
    businessVoice: any,
  ): Promise<GeneratedImage> {
    try {
      // Define aspect ratios for different platforms
      const aspectRatios = {
        instagram: '1:1',
        facebook: '16:9',
        twitter: '16:9',
        linkedin: '16:9',
        blog: '16:9',
      };

      const aspectRatio = aspectRatios[platform.toLowerCase()] || '1:1';

      // Build prompt for social media image
      const prompt = this.buildSocialMediaPrompt(
        platform,
        contentText,
        businessVoice,
      );

      const images = await this.generateImages({
        prompt,
        aspectRatio: aspectRatio as any,
        numberOfImages: 1,
        language: 'es',
      });

      if (images.length === 0) {
        throw new Error('No images were generated');
      }

      return images[0];
    } catch (error) {
      this.logger.error('Failed to generate social media image:', error.message);
      throw error;
    }
  }

  /**
   * Build enhanced prompt with technical specifications
   */
  private buildEnhancedPrompt(
    basePrompt: string,
    aspectRatio: string,
    language: string,
  ): string {
    return `
Generate a high-quality, professional image based on the following description.
Language: ${language}
Aspect Ratio: ${aspectRatio}
Style: Modern, clean, professional
Quality: High resolution, suitable for social media

Description:
${basePrompt}

Requirements:
- Professional and polished appearance
- Clear, readable text if any text is included
- Appropriate colors and composition
- Suitable for business/corporate use
`.trim();
  }

  /**
   * Build prompt specifically for social media images
   */
  private buildSocialMediaPrompt(
    platform: string,
    contentText: string,
    businessVoice: any,
  ): string {
    const { tone, industry, keywords } = businessVoice;

    return `
Create a professional ${platform} image for a business in the ${industry} industry.

Content Context:
${contentText.substring(0, 300)}

Style Guidelines:
- Tone: ${tone}
- Industry: ${industry}
- Key themes: ${keywords?.join(', ') || 'professional, modern'}
- Platform: ${platform}

Design Requirements:
- Professional and eye-catching
- Aligned with ${industry} industry aesthetics
- Include relevant visual elements
- Modern and clean design
- Suitable for ${platform} audience
- No spelling errors in any text
- High quality and polished
`.trim();
  }

  /**
   * Generate infographic or diagram
   * @param data - Data for the infographic
   * @param title - Title for the infographic
   * @returns Generated infographic image
   */
  async generateInfographic(
    data: any,
    title: string,
  ): Promise<GeneratedImage> {
    try {
      const prompt = `
Create a professional infographic with the following data:

Title: ${title}

Data:
${JSON.stringify(data, null, 2)}

Requirements:
- Clean, modern design
- Clear hierarchy and readability
- Professional color scheme
- Include charts or visual representations where appropriate
- Spanish language
- No spelling errors
`.trim();

      const images = await this.generateImages({
        prompt,
        aspectRatio: '16:9',
        numberOfImages: 1,
        language: 'es',
      });

      if (images.length === 0) {
        throw new Error('Failed to generate infographic');
      }

      return images[0];
    } catch (error) {
      this.logger.error('Failed to generate infographic:', error.message);
      throw error;
    }
  }
}
