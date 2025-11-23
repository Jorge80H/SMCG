import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

export interface ClaudeChatOptions {
  systemPrompt?: string;
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
  maxTokens?: number;
  temperature?: number;
}

@Injectable()
export class ClaudeService {
  private readonly logger = new Logger(ClaudeService.name);
  private anthropic: Anthropic;

  constructor(private configService: ConfigService) {
    this.initializeClaude();
  }

  private initializeClaude() {
    try {
      const apiKey = this.configService.get<string>('CLAUDE_API_KEY');

      if (!apiKey) {
        throw new Error('CLAUDE_API_KEY is not configured');
      }

      this.anthropic = new Anthropic({
        apiKey: apiKey,
      });

      this.logger.log('Claude service initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Claude service:', error.message);
      throw error;
    }
  }

  /**
   * Send a chat message to Claude
   */
  async chat(
    userMessage: string,
    options: ClaudeChatOptions = {},
  ): Promise<string> {
    try {
      const {
        systemPrompt = this.getDefaultSystemPrompt(),
        conversationHistory = [],
        maxTokens = 4096,
        temperature = 0.7,
      } = options;

      // Build messages array
      const messages = [
        ...conversationHistory,
        {
          role: 'user' as const,
          content: userMessage,
        },
      ];

      this.logger.log(`Sending chat message to Claude (${messages.length} messages)`);

      const response = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: maxTokens,
        temperature: temperature,
        system: systemPrompt,
        messages: messages,
      });

      const assistantMessage = response.content[0].text;

      this.logger.log('Received response from Claude');
      return assistantMessage;
    } catch (error) {
      this.logger.error('Failed to get response from Claude:', error.message);
      throw error;
    }
  }

  /**
   * Generate content based on user request
   */
  async generateContent(
    request: string,
    businessContext: any,
  ): Promise<any> {
    try {
      const systemPrompt = this.getContentGenerationSystemPrompt(businessContext);

      const userPrompt = `
${request}

Por favor, genera el contenido solicitado en formato JSON siguiendo la estructura apropiada para el tipo de contenido solicitado.
Si es un post de redes sociales, incluye: content, hashtags, y platform.
Si es un blog post, incluye: title, content, y tags.
      `.trim();

      const response = await this.chat(userPrompt, {
        systemPrompt,
        maxTokens: 4096,
        temperature: 0.8,
      });

      // Try to parse JSON response
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
        this.logger.warn('Could not parse JSON from response, returning raw text');
      }

      return { content: response, type: 'text' };
    } catch (error) {
      this.logger.error('Failed to generate content:', error.message);
      throw error;
    }
  }

  /**
   * Get suggestions for next actions
   */
  async getSuggestions(
    conversationContext: string,
    businessContext: any,
  ): Promise<string[]> {
    try {
      const systemPrompt = `Eres un asistente para generación de contenido de redes sociales.
Basándote en la conversación actual, sugiere 3 acciones útiles que el usuario podría querer realizar.
Responde SOLO con un array JSON de strings, sin texto adicional.

Ejemplo: ["Generar post de Instagram", "Crear tweet sobre X", "Escribir blog post"]`;

      const userPrompt = `Contexto del negocio:
- Industria: ${businessContext.voice_profile?.industry || 'General'}
- Tono: ${businessContext.voice_profile?.tone || 'Profesional'}

Conversación actual:
${conversationContext}

Sugiere 3 acciones útiles:`;

      const response = await this.chat(userPrompt, {
        systemPrompt,
        maxTokens: 256,
        temperature: 0.5,
      });

      // Parse JSON array
      try {
        const jsonMatch = response.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (parseError) {
        this.logger.warn('Could not parse suggestions');
      }

      return [
        'Generar post para redes sociales',
        'Crear contenido de blog',
        'Generar múltiples posts',
      ];
    } catch (error) {
      this.logger.error('Failed to get suggestions:', error.message);
      return [];
    }
  }

  /**
   * Default system prompt for chat
   */
  private getDefaultSystemPrompt(): string {
    return `Eres un asistente experto en generación de contenido para redes sociales y marketing digital.

Tus responsabilidades:
1. Ayudar a los negocios a crear contenido atractivo y profesional
2. Entender las necesidades específicas de cada plataforma (Instagram, Facebook, Twitter, LinkedIn, Blog)
3. Mantener la voz institucional y el tono del negocio
4. Proporcionar sugerencias creativas y estratégicas
5. Generar contenido optimizado para cada plataforma

Características de tu asistencia:
- Profesional pero amigable
- Creativo y original
- Orientado a resultados
- Conocedor de mejores prácticas de marketing digital
- Capaz de adaptar el contenido al contexto del negocio

Cuando el usuario solicite generar contenido, responde en formato JSON estructurado.
Para conversaciones generales, responde de forma natural y útil.`;
  }

  /**
   * System prompt for content generation
   */
  private getContentGenerationSystemPrompt(businessContext: any): string {
    const { name, voice_profile } = businessContext;

    return `Eres un generador de contenido para ${name}.

CONTEXTO DEL NEGOCIO:
- Nombre: ${name}
- Industria: ${voice_profile?.industry || 'General'}
- Tono: ${voice_profile?.tone || 'Profesional'}
- Valores: ${voice_profile?.values?.join(', ') || 'Calidad, Innovación'}
- Keywords: ${voice_profile?.keywords?.join(', ') || ''}
${voice_profile?.restrictions?.length > 0 ? `- Restricciones: ${voice_profile.restrictions.join(', ')}` : ''}

INSTRUCCIONES:
1. Genera contenido que refleje la voz institucional del negocio
2. Usa el tono especificado (${voice_profile?.tone || 'Profesional'})
3. Incluye hashtags relevantes cuando sea apropiado
4. Optimiza el contenido para la plataforma solicitada
5. Responde en formato JSON cuando generes contenido estructurado

FORMATOS DE RESPUESTA:

Para posts de redes sociales:
{
  "platform": "instagram|facebook|twitter|linkedin",
  "content": "texto del post",
  "hashtags": ["tag1", "tag2", "tag3"]
}

Para blog posts:
{
  "title": "Título del post",
  "content": "Contenido completo del blog post",
  "tags": ["tag1", "tag2", "tag3"]
}

Sé creativo, relevante y profesional.`;
  }
}
