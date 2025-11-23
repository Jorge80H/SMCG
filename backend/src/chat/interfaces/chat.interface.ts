export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  metadata?: any;
}

export interface Conversation {
  id: string;
  business_id: string;
  title: string;
  messages: Message[];
  created_at: Date;
  updated_at: Date;
  status: 'active' | 'archived';
}

export interface ChatResponse {
  conversationId: string;
  message: Message;
  suggestedActions?: string[];
}
