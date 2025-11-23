import { IsString, IsOptional, IsArray } from 'class-validator';

export class SendMessageDto {
  @IsString()
  message: string;

  @IsOptional()
  @IsString()
  conversationId?: string;

  @IsOptional()
  @IsString()
  context?: string; // Contexto adicional (ej: "generar post de instagram")
}

export class CreateConversationDto {
  @IsString()
  businessId: string;

  @IsString()
  title: string;
}

export class GetConversationHistoryDto {
  @IsString()
  conversationId: string;
}
