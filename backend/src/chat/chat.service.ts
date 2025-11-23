import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InstantDBService } from '../integrations/instantdb/instantdb.service';
import { ClaudeService } from './claude.service';
import { SendMessageDto, CreateConversationDto } from './dto/chat.dto';
import { Message, Conversation, ChatResponse } from './interfaces/chat.interface';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly instantDBService: InstantDBService,
    private readonly claudeService: ClaudeService,
  ) {}

  /**
   * Send a message in a conversation
   */
  async sendMessage(
    businessId: string,
    sendMessageDto: SendMessageDto,
  ): Promise<ChatResponse> {
    try {
      const { message, conversationId, context } = sendMessageDto;

      // Get or create conversation
      let conversation: Conversation;

      if (conversationId) {
        conversation = await this.getConversation(conversationId);

        // Verify business ownership
        if (conversation.business_id !== businessId) {
          throw new NotFoundException('Conversation not found');
        }
      } else {
        // Create new conversation
        conversation = await this.createConversation({
          businessId,
          title: this.generateConversationTitle(message),
        });
      }

      // Get business context
      const business = await this.instantDBService.queryOne('Business', {
        id: businessId,
      });

      if (!business) {
        throw new NotFoundException('Business not found');
      }

      // Add user message to conversation
      const userMessage: Message = {
        id: uuidv4(),
        role: 'user',
        content: message,
        timestamp: new Date(),
        metadata: context ? { context } : undefined,
      };

      conversation.messages.push(userMessage);

      // Build conversation history for Claude
      const conversationHistory = conversation.messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      // Get response from Claude
      const assistantResponse = await this.claudeService.chat(message, {
        conversationHistory: conversationHistory.slice(0, -1), // Exclude the current message
        systemPrompt: this.buildSystemPrompt(business),
      });

      // Add assistant message to conversation
      const assistantMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: assistantResponse,
        timestamp: new Date(),
      };

      conversation.messages.push(assistantMessage);
      conversation.updated_at = new Date();

      // Save updated conversation
      await this.updateConversation(conversation);

      // Get suggested actions
      const suggestedActions = await this.getSuggestedActions(
        conversation,
        business,
      );

      return {
        conversationId: conversation.id,
        message: assistantMessage,
        suggestedActions,
      };
    } catch (error) {
      this.logger.error('Failed to send message:', error.message);
      throw error;
    }
  }

  /**
   * Create a new conversation
   */
  async createConversation(
    createConversationDto: CreateConversationDto,
  ): Promise<Conversation> {
    try {
      const conversation: Conversation = {
        id: uuidv4(),
        business_id: createConversationDto.businessId,
        title: createConversationDto.title,
        messages: [],
        created_at: new Date(),
        updated_at: new Date(),
        status: 'active',
      };

      // Save to InstantDB
      await this.instantDBService.create('ChatConversation', conversation);

      this.logger.log(`Created conversation: ${conversation.id}`);
      return conversation;
    } catch (error) {
      this.logger.error('Failed to create conversation:', error.message);
      throw error;
    }
  }

  /**
   * Get a conversation by ID
   */
  async getConversation(conversationId: string): Promise<Conversation> {
    try {
      const conversation = await this.instantDBService.queryOne(
        'ChatConversation',
        { id: conversationId },
      );

      if (!conversation) {
        throw new NotFoundException(`Conversation not found: ${conversationId}`);
      }

      return conversation as Conversation;
    } catch (error) {
      this.logger.error('Failed to get conversation:', error.message);
      throw error;
    }
  }

  /**
   * Get all conversations for a business
   */
  async getConversations(businessId: string): Promise<Conversation[]> {
    try {
      const conversations = await this.instantDBService.query(
        'ChatConversation',
        { business_id: businessId },
      );

      // Sort by updated_at descending
      return (conversations as Conversation[]).sort(
        (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      );
    } catch (error) {
      this.logger.error('Failed to get conversations:', error.message);
      throw error;
    }
  }

  /**
   * Update a conversation
   */
  private async updateConversation(conversation: Conversation): Promise<void> {
    try {
      await this.instantDBService.update(
        'ChatConversation',
        conversation.id,
        conversation,
      );
    } catch (error) {
      this.logger.error('Failed to update conversation:', error.message);
      throw error;
    }
  }

  /**
   * Generate content from chat request
   */
  async generateContentFromChat(
    businessId: string,
    request: string,
  ): Promise<any> {
    try {
      const business = await this.instantDBService.queryOne('Business', {
        id: businessId,
      });

      if (!business) {
        throw new NotFoundException('Business not found');
      }

      return await this.claudeService.generateContent(request, business);
    } catch (error) {
      this.logger.error('Failed to generate content from chat:', error.message);
      throw error;
    }
  }

  /**
   * Get suggested actions based on conversation context
   */
  private async getSuggestedActions(
    conversation: Conversation,
    business: any,
  ): Promise<string[]> {
    try {
      // Get last few messages for context
      const recentMessages = conversation.messages
        .slice(-4)
        .map((msg) => `${msg.role}: ${msg.content}`)
        .join('\n');

      return await this.claudeService.getSuggestions(recentMessages, business);
    } catch (error) {
      this.logger.warn('Failed to get suggestions:', error.message);
      return [];
    }
  }

  /**
   * Build system prompt for Claude
   */
  private buildSystemPrompt(business: any): string {
    const { name, voice_profile } = business;

    return `Eres un asistente de generación de contenido para ${name}.

CONTEXTO DEL NEGOCIO:
- Nombre: ${name}
- Industria: ${voice_profile?.industry || 'General'}
- Tono: ${voice_profile?.tone || 'Profesional'}
${voice_profile?.values ? `- Valores: ${voice_profile.values.join(', ')}` : ''}
${voice_profile?.keywords ? `- Keywords: ${voice_profile.keywords.join(', ')}` : ''}

Tu rol es ayudar al usuario a:
1. Generar contenido para redes sociales (Instagram, Facebook, Twitter, LinkedIn)
2. Crear posts de blog
3. Planificar estrategias de contenido
4. Dar sugerencias creativas alineadas con la voz del negocio

Mantén siempre el tono ${voice_profile?.tone || 'profesional'} del negocio.
Cuando generes contenido, asegúrate de que refleje los valores y la identidad de ${name}.`;
  }

  /**
   * Generate a title for the conversation based on first message
   */
  private generateConversationTitle(firstMessage: string): string {
    // Take first 50 characters or first sentence
    const truncated = firstMessage.substring(0, 50);
    return truncated.length < firstMessage.length
      ? `${truncated}...`
      : truncated;
  }

  /**
   * Archive a conversation
   */
  async archiveConversation(conversationId: string): Promise<void> {
    try {
      await this.instantDBService.update('ChatConversation', conversationId, {
        status: 'archived',
        updated_at: new Date(),
      });

      this.logger.log(`Archived conversation: ${conversationId}`);
    } catch (error) {
      this.logger.error('Failed to archive conversation:', error.message);
      throw error;
    }
  }

  /**
   * Delete a conversation
   */
  async deleteConversation(conversationId: string): Promise<void> {
    try {
      await this.instantDBService.delete('ChatConversation', conversationId);
      this.logger.log(`Deleted conversation: ${conversationId}`);
    } catch (error) {
      this.logger.error('Failed to delete conversation:', error.message);
      throw error;
    }
  }
}
