# Chat Interface - Guía de Implementación

## 📋 Resumen

Interfaz de chat conversacional con Claude AI para generación personalizada de contenido. Permite a los usuarios solicitar contenido específico mediante conversaciones naturales.

**Fecha de implementación:** Noviembre 2025
**Versión:** 4.1.0

## 🎯 Funcionalidades

### Core Features
- ✅ Chat conversacional con Claude AI
- ✅ Historial de conversaciones persistente
- ✅ Sugerencias inteligentes de acciones
- ✅ Generación de contenido bajo demanda
- ✅ Múltiples conversaciones simultáneas
- ✅ Interfaz responsive y amigable

### Capacidades del Chat
1. **Generación de contenido:**
   - Posts de Instagram, Facebook, Twitter, LinkedIn
   - Artículos de blog
   - Contenido adaptado a la voz institucional

2. **Conversación inteligente:**
   - Contexto del negocio automático
   - Respuestas personalizadas
   - Sugerencias de próximas acciones

3. **Gestión de conversaciones:**
   - Crear nuevas conversaciones
   - Ver historial completo
   - Eliminar conversaciones
   - Archivar conversaciones

## 🏗️ Arquitectura

### Backend

```
backend/src/chat/
├── chat.controller.ts        # Endpoints REST
├── chat.service.ts           # Lógica de negocio
├── claude.service.ts         # Integración con Claude API
├── chat.module.ts
├── dto/
│   └── chat.dto.ts          # DTOs de validación
└── interfaces/
    └── chat.interface.ts    # Tipos TypeScript
```

### Frontend

```
frontend/src/
├── pages/
│   └── Chat.jsx             # Página principal de chat
└── components/chat/
    ├── ChatInterface.jsx    # Interface de chat
    └── ConversationHistory.jsx  # Historial de conversaciones
```

## 📡 API Endpoints

### 1. Send Message
```http
POST /api/chat/send
Authorization: Bearer <jwt_token>

Body:
{
  "message": "Genera un post de Instagram sobre nuestros servicios",
  "conversationId": "uuid" // Opcional, si es conversación existente
  "context": "instagram_post" // Opcional
}

Response:
{
  "conversationId": "uuid",
  "message": {
    "id": "uuid",
    "role": "assistant",
    "content": "Aquí está tu post de Instagram...",
    "timestamp": "2025-11-23T10:30:00Z"
  },
  "suggestedActions": [
    "Generar otro post similar",
    "Crear versión para Facebook",
    "Agregar imagen al post"
  ]
}
```

### 2. Create Conversation
```http
POST /api/chat/conversations
Authorization: Bearer <jwt_token>

Body:
{
  "title": "Campaña de Navidad 2025"
}

Response:
{
  "id": "uuid",
  "business_id": "uuid",
  "title": "Campaña de Navidad 2025",
  "messages": [],
  "created_at": "2025-11-23T10:30:00Z",
  "updated_at": "2025-11-23T10:30:00Z",
  "status": "active"
}
```

### 3. Get Conversations
```http
GET /api/chat/conversations
Authorization: Bearer <jwt_token>

Response:
[
  {
    "id": "uuid",
    "business_id": "uuid",
    "title": "Campaña de Navidad",
    "messages": [...],
    "created_at": "2025-11-23T10:00:00Z",
    "updated_at": "2025-11-23T10:30:00Z",
    "status": "active"
  },
  ...
]
```

### 4. Get Specific Conversation
```http
GET /api/chat/conversations/:id
Authorization: Bearer <jwt_token>

Response:
{
  "id": "uuid",
  "business_id": "uuid",
  "title": "Campaña de Navidad",
  "messages": [
    {
      "id": "uuid",
      "role": "user",
      "content": "Genera un post de Instagram",
      "timestamp": "2025-11-23T10:30:00Z"
    },
    {
      "id": "uuid",
      "role": "assistant",
      "content": "Aquí está tu post...",
      "timestamp": "2025-11-23T10:30:15Z"
    }
  ],
  "created_at": "2025-11-23T10:00:00Z",
  "updated_at": "2025-11-23T10:30:15Z",
  "status": "active"
}
```

### 5. Archive Conversation
```http
POST /api/chat/conversations/:id/archive
Authorization: Bearer <jwt_token>

Response:
{
  "success": true
}
```

### 6. Delete Conversation
```http
DELETE /api/chat/conversations/:id
Authorization: Bearer <jwt_token>

Response:
{
  "success": true
}
```

### 7. Generate Content
```http
POST /api/chat/generate-content
Authorization: Bearer <jwt_token>

Body:
{
  "request": "Genera un post de Instagram sobre innovación tecnológica"
}

Response:
{
  "platform": "instagram",
  "content": "La innovación tecnológica está transformando...",
  "hashtags": ["tecnologia", "innovacion", "digital"]
}
```

## 📊 Data Models

### ChatConversation (InstantDB)

```typescript
{
  id: string;                    // UUID
  business_id: string;           // ID del negocio
  title: string;                 // Título de la conversación
  messages: Message[];           // Array de mensajes
  created_at: Date;
  updated_at: Date;
  status: 'active' | 'archived';
}
```

### Message

```typescript
{
  id: string;                    // UUID
  role: 'user' | 'assistant';    // Rol del mensaje
  content: string;               // Contenido del mensaje
  timestamp: Date;
  metadata?: any;                // Metadata opcional
}
```

## 🔧 Configuración

### InstantDB Schema

Agregar a tu schema de InstantDB:

```javascript
{
  ChatConversation: {
    id: { type: 'string', unique: true },
    business_id: { type: 'string', indexed: true },
    title: { type: 'string' },
    messages: { type: 'json' },
    created_at: { type: 'date' },
    updated_at: { type: 'date' },
    status: { type: 'string' }
  }
}
```

### Environment Variables

Ya configurado en `.env`:
```bash
CLAUDE_API_KEY=your-claude-api-key
```

### Dependencias

**Backend:**
```bash
npm install @anthropic-ai/sdk
```

Ya instalado en el proyecto.

## 💻 Uso en Frontend

### Navegar al Chat

```jsx
import { useNavigate } from 'react-router-dom';

const navigate = useNavigate();
navigate('/chat');
```

### Componente ChatInterface

```jsx
import ChatInterface from '../components/chat/ChatInterface';

<ChatInterface
  conversationId={selectedConversationId} // Opcional
  onContentGenerated={(content) => {
    console.log('Contenido generado:', content);
  }}
/>
```

### Componente ConversationHistory

```jsx
import ConversationHistory from '../components/chat/ConversationHistory';

<ConversationHistory
  onSelectConversation={(conversation) => {
    setSelectedConversation(conversation);
  }}
/>
```

## 🎨 Características de UI

### ChatInterface

- **Input área:** Textarea con soporte para Shift+Enter
- **Mensajes:** Diferenciados por color (usuario vs asistente)
- **Loading states:** Animación de puntos mientras espera respuesta
- **Suggested Actions:** Botones de acciones sugeridas
- **Auto-scroll:** Scroll automático a último mensaje
- **Timestamps:** Hora de cada mensaje

### ConversationHistory

- **Lista de conversaciones:** Ordenadas por fecha de actualización
- **Metadata:** Número de mensajes y fecha
- **Acciones:** Eliminar conversación
- **Empty state:** Mensaje cuando no hay conversaciones
- **Formato de fecha:** Relativo (Hoy, Ayer, Hace X días)

## 🤖 Claude Integration

### System Prompt

El sistema usa un prompt personalizado que incluye:
- Contexto del negocio (nombre, industria, tono)
- Voice profile (valores, keywords)
- Instrucciones específicas para generación de contenido

### Ejemplos de Solicitudes

**Usuario:** "Genera un post de Instagram sobre nuestros servicios"

**Claude responde con:**
```
¡Claro! Aquí tienes un post profesional para Instagram:

[Contenido del post adaptado a la voz institucional del negocio]

Hashtags sugeridos: #ServiciosProfesionales #Calidad #Innovación
```

**Usuario:** "Necesito 3 tweets promocionales"

**Claude responde con:**
```
Aquí tienes 3 opciones de tweets:

1. [Tweet 1]
2. [Tweet 2]
3. [Tweet 3]

Todos mantienen el tono [tono del negocio] y reflejan los valores de [valores del negocio].
```

## 🎯 Sugerencias Inteligentes

El sistema analiza el contexto de la conversación y sugiere acciones relevantes:

- Después de generar un post de Instagram: "Crear versión para Facebook"
- Después de hablar de un tema: "Generar artículo de blog sobre esto"
- En conversaciones sobre campañas: "Planificar calendario de contenido"

## 🔐 Seguridad

- **Autenticación:** Todos los endpoints requieren JWT
- **Autorización:** Solo se accede a conversaciones del propio negocio
- **Validación:** DTOs con class-validator
- **Rate limiting:** Heredado de configuración global del backend

## 📱 Responsive Design

- **Desktop:** Sidebar con historial + chat principal
- **Tablet:** Grid responsive
- **Mobile:** Toggle button para mostrar/ocultar historial

## 🧪 Testing

### Test Manual

1. **Crear conversación:**
   ```bash
   curl -X POST http://localhost:3000/api/chat/send \
     -H "Authorization: Bearer YOUR_JWT" \
     -H "Content-Type: application/json" \
     -d '{"message": "Hola, necesito ayuda con contenido"}'
   ```

2. **Listar conversaciones:**
   ```bash
   curl -X GET http://localhost:3000/api/chat/conversations \
     -H "Authorization: Bearer YOUR_JWT"
   ```

### Casos de Prueba

1. ✅ Enviar primer mensaje crea nueva conversación
2. ✅ Enviar mensaje a conversación existente la actualiza
3. ✅ Sugerencias se generan basadas en contexto
4. ✅ Conversaciones se listan ordenadas por fecha
5. ✅ Eliminar conversación funciona correctamente
6. ✅ Business context se aplica correctamente

## 🐛 Troubleshooting

### Error: "CLAUDE_API_KEY is not configured"

**Solución:** Verificar que `CLAUDE_API_KEY` esté en `.env`

### Error: "Conversation not found"

**Causa:** Intentar acceder a conversación de otro negocio

**Solución:** Verificar que el conversationId pertenece al usuario autenticado

### Mensajes no se envían

**Causa:** API de Claude no responde

**Solución:**
1. Verificar API key válida
2. Revisar logs del backend
3. Verificar conectividad a internet

### Historial no carga

**Causa:** InstantDB no tiene schema de ChatConversation

**Solución:** Agregar schema a InstantDB (ver sección Configuración)

## 💡 Mejoras Futuras

- [ ] Markdown rendering en mensajes
- [ ] Adjuntar imágenes en chat
- [ ] Exportar conversaciones
- [ ] Compartir conversaciones entre usuarios del mismo negocio
- [ ] Búsqueda en conversaciones
- [ ] Tags/categorías para conversaciones
- [ ] Integración directa: generar y publicar en un solo paso
- [ ] Voice input (voz a texto)
- [ ] Templates de prompts frecuentes

## 📚 Recursos

- [Anthropic Claude API Docs](https://docs.anthropic.com/)
- [InstantDB Documentation](https://instantdb.com/docs)
- [React Router v6](https://reactrouter.com/)

## 📝 Changelog

**v4.1.0** (Noviembre 2025)
- ✅ Implementación inicial de Chat Interface
- ✅ Integración con Claude API
- ✅ Historial de conversaciones
- ✅ Sugerencias inteligentes
- ✅ UI responsive completa

---

**Última actualización:** Noviembre 2025
**Versión:** 4.1.0
