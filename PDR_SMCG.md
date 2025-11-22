# Documento de Requerimientos Detallados (PRD)
## Sistema de Generación Automatizada de Contenido para Redes Sociales

### 📋 Resumen Ejecutivo

Desarrollar una solución completa para la generación automatizada de contenido para redes sociales que permita a los negocios mantener una presencia digital consistente y profesional. El sistema constará de una aplicación web frontend, un backend en NestJS, workflows automatizados en n8n, y integraciones con servicios externos.

---

## 🎯 Objetivo del Proyecto

Crear una plataforma SaaS que automatice la creación de contenido diario para múltiples plataformas sociales, manteniendo la voz institucional única de cada negocio y permitiendo personalizaciones específicas mediante una interfaz intuitiva.

---

## 📐 Arquitectura del Sistema

### Componentes Principales:

1. **Frontend (React + Vite)**
   - Aplicación web responsive
   - Autenticación con InstantDB Auth
   - UI minimalista con Tailwind CSS
   - Despliegue en Netlify

2. **Backend (NestJS)**
   - API REST para gestión de contenido
   - Webhooks para n8n
   - Conexión con InstantDB
   - Gestión de assets desde Google Drive

3. **Automatización (n8n)**
   - Workflows de generación diaria
   - Integración con Claude API
   - Gestión de imágenes con Napkin AI
   - Publicación en redes sociales

4. **Base de Datos (InstantDB)**
   - Almacenamiento de contenido generado
   - Configuración de negocios
   - Historial de generaciones

---

## 🔧 Especificaciones Técnicas Detalladas

### 1. FRONTEND - Web Application

#### 1.1 Stack Tecnológico
```
- Framework: React 18 con Vite
- Estilos: Tailwind CSS
- State Management: Zustand
- Router: React Router v6
- HTTP Client: Axios
- Calendario: react-calendar
- Chat UI: react-chat-elements
- Autenticación: InstantDB Auth SDK
```

#### 1.2 Estructura de Carpetas
```
src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.jsx
│   │   └── ProtectedRoute.jsx
│   ├── dashboard/
│   │   ├── Header.jsx
│   │   ├── ContentCalendar.jsx
│   │   ├── ContentList.jsx
│   │   └── ContentCard.jsx
│   ├── chat/
│   │   ├── ChatInterface.jsx
│   │   └── MessageBubble.jsx
│   └── common/
│       ├── Logo.jsx
│       └── LoadingSpinner.jsx
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   └── Settings.jsx
├── services/
│   ├── api.js
│   ├── instantdb.js
│   └── webhooks.js
├── store/
│   └── useStore.js
└── utils/
    └── dateHelpers.js
```

#### 1.3 Componentes Principales

**LoginForm Component:**
```javascript
// Implementación de autenticación simple con InstantDB
// Campos: email, password, businessId
// Validación frontend básica
// Redirect a dashboard tras login exitoso
```

**ContentCalendar Component:**
```javascript
// Calendario interactivo para selección de fecha
// Indicadores visuales de días con contenido
// Vista mensual/semanal
// Click en fecha -> muestra contenido del día
```

**ChatInterface Component:**
```javascript
// Input de texto para requerimientos especiales
// Historial de conversaciones
// Botones rápidos para plataformas específicas
// Envío de prompts personalizados a n8n
```

#### 1.4 Esquema de Navegación
```
/ (root)
├── /login - Página de autenticación
├── /dashboard - Vista principal
│   ├── Calendario de contenido
│   ├── Lista de contenidos del día
│   └── Chat para solicitudes
└── /settings - Configuración del negocio
    ├── Logo upload
    ├── Voz institucional
    └── Temas mensuales
```

### 2. BACKEND - NestJS API

#### 2.1 Estructura del Proyecto
```
src/
├── auth/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── jwt.strategy.ts
├── content/
│   ├── content.controller.ts
│   ├── content.service.ts
│   └── content.dto.ts
├── webhooks/
│   ├── webhooks.controller.ts
│   └── webhooks.service.ts
├── integrations/
│   ├── instantdb/
│   │   └── instantdb.service.ts
│   ├── google-drive/
│   │   └── drive.service.ts
│   └── n8n/
│       └── n8n.service.ts
└── common/
    ├── filters/
    └── interceptors/
```

#### 2.2 Endpoints API

```typescript
// Autenticación
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout

// Contenido
GET    /api/content/daily/:date      // Obtener contenido por fecha
GET    /api/content/range            // Contenido por rango de fechas
POST   /api/content/generate         // Trigger generación manual
PUT    /api/content/:id              // Actualizar contenido
DELETE /api/content/:id              // Eliminar contenido

// Webhooks para n8n
POST   /api/webhooks/daily-content   // Trigger diario automático
POST   /api/webhooks/custom-request  // Solicitud personalizada desde chat
POST   /api/webhooks/content-ready   // Callback cuando contenido está listo

// Configuración
GET    /api/settings/business        // Obtener config del negocio
PUT    /api/settings/business        // Actualizar config
POST   /api/settings/upload-logo     // Subir logo
POST   /api/settings/monthly-topics  // Actualizar temas mensuales
```

#### 2.3 Modelos de Datos (InstantDB)

```typescript
// Schema para InstantDB
interface Business {
  id: string;
  name: string;
  email: string;
  logo_url: string;
  voice_profile: VoiceProfile;
  google_drive_folder_id: string;
  created_at: Date;
  updated_at: Date;
}

interface VoiceProfile {
  tone: string;           // profesional, casual, amigable, etc.
  industry: string;       // tecnología, salud, educación, etc.
  values: string[];       // valores de la empresa
  keywords: string[];     // palabras clave frecuentes
  restrictions: string[]; // temas/palabras a evitar
}

interface Content {
  id: string;
  business_id: string;
  date: Date;
  type: ContentType;      // blog, twitter, instagram, etc.
  platform: string;
  title?: string;
  content: string;
  image_url?: string;
  hashtags?: string[];
  status: 'pending' | 'generated' | 'published' | 'error';
  metadata: any;
  created_at: Date;
}

interface MonthlyThemes {
  id: string;
  business_id: string;
  month: string;          // "2024-01"
  themes: Theme[];
  created_at: Date;
}

interface Theme {
  week: number;
  topic: string;
  subtopics: string[];
  keywords: string[];
}
```

### 3. WORKFLOWS N8N

#### 3.1 Workflow Principal - Generación Diaria

```json
{
  "name": "Daily Content Generation",
  "nodes": [
    {
      "name": "Cron Trigger",
      "type": "n8n-nodes-base.cron",
      "parameters": {
        "cronTimes": {
          "item": [{
            "hour": 6,
            "minute": 0,
            "cronExpression": "0 6 * * *"
          }]
        }
      }
    },
    {
      "name": "Get Business List",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "httpMethod": "GET",
        "path": "get-active-businesses"
      }
    },
    {
      "name": "Loop Through Businesses",
      "type": "n8n-nodes-base.splitInBatches"
    },
    {
      "name": "Get Business Context",
      "type": "n8n-nodes-base.googleDrive",
      "parameters": {
        "operation": "list",
        "folderId": "{{business.google_drive_folder_id}}"
      }
    },
    {
      "name": "Get Monthly Theme",
      "type": "n8n-nodes-base.instantDb",
      "parameters": {
        "operation": "get",
        "resource": "monthly_themes"
      }
    },
    {
      "name": "Generate Content with Claude",
      "type": "n8n-nodes-base.http",
      "parameters": {
        "method": "POST",
        "url": "https://api.anthropic.com/v1/messages",
        "headers": {
          "x-api-key": "{{claude_api_key}}",
          "anthropic-version": "2024-01-01"
        },
        "body": {
          "model": "claude-3-opus-20240229",
          "messages": [{
            "role": "user",
            "content": "PROMPT_TEMPLATE"
          }]
        }
      }
    },
    {
      "name": "Generate Images",
      "type": "n8n-nodes-base.http",
      "parameters": {
        "method": "POST",
        "url": "https://api.napkin.ai/generate"
      }
    },
    {
      "name": "Save to InstantDB",
      "type": "n8n-nodes-base.instantDb"
    },
    {
      "name": "Notify Backend",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "httpMethod": "POST",
        "path": "content-ready"
      }
    }
  ]
}
```

#### 3.2 Prompt Template para Claude

```markdown
CONTEXTO DEL NEGOCIO:
- Nombre: {{business.name}}
- Industria: {{business.voice_profile.industry}}
- Tono de voz: {{business.voice_profile.tone}}
- Valores: {{business.voice_profile.values}}
- Palabras clave: {{business.voice_profile.keywords}}
- Restricciones: {{business.voice_profile.restrictions}}

TEMA DE LA SEMANA:
{{current_week_theme}}

FECHA DE PUBLICACIÓN:
{{date}}

ASSETS DISPONIBLES:
{{available_assets_list}}

TAREA:
Genera el contenido diario completo para todas las plataformas siguiendo estas especificaciones:

1. ARTÍCULO DE BLOG (800-1000 palabras):
   - Título SEO optimizado
   - Meta descripción (150 caracteres)
   - Introducción enganchadora
   - 3-4 secciones con subtítulos
   - Conclusión con CTA
   - 5 tags relevantes

2. TWEETS (3 tweets):
   - Tweet 1: Informativo (max 280 caracteres)
   - Tweet 2: Pregunta para engagement
   - Tweet 3: Tip o consejo práctico
   - Incluir hashtags relevantes

3. POSTS INSTAGRAM (2 posts):
   - Post 1: Carrusel educativo
     * Caption principal (max 2200 caracteres)
     * 5 slides con texto para cada uno
     * Hashtags (max 30)
   - Post 2: Post single motivacional
     * Caption storytelling
     * CTA claro
     * Hashtags

4. POST FACEBOOK:
   - Texto largo formato (300-500 palabras)
   - Tono conversacional
   - Pregunta al final para generar comentarios
   - 3-5 hashtags

5. POST LINKEDIN:
   - Contenido profesional (400-600 palabras)
   - Insights de la industria
   - Formato con bullets o numeración
   - CTA profesional
   - 5 hashtags profesionales

6. SCRIPT YOUTUBE SHORTS/TIKTOK (60 segundos):
   - Hook inicial (3 segundos)
   - Desarrollo del contenido (45 segundos)
   - CTA final (12 segundos)
   - Sugerencias visuales
   - Texto en pantalla
   - Música sugerida

FORMATO DE RESPUESTA:
Devuelve un JSON estructurado con todas las secciones claramente separadas.
```

#### 3.3 Workflow Secundario - Solicitudes Personalizadas

```json
{
  "name": "Custom Content Request",
  "nodes": [
    {
      "name": "Webhook Trigger",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "httpMethod": "POST",
        "path": "custom-content-request"
      }
    },
    {
      "name": "Parse Request",
      "type": "n8n-nodes-base.code",
      "parameters": {
        "jsCode": "// Extract platform, topic, urgency"
      }
    },
    {
      "name": "Check Trending Topics",
      "type": "n8n-nodes-base.http",
      "parameters": {
        "url": "https://api.twitter.com/2/trends"
      }
    },
    {
      "name": "Generate with Claude",
      "type": "n8n-nodes-base.http"
    },
    {
      "name": "Generate Visuals",
      "type": "n8n-nodes-base.http"
    },
    {
      "name": "Return to Frontend",
      "type": "n8n-nodes-base.respondToWebhook"
    }
  ]
}
```

### 4. INTEGRACIÓN CON SERVICIOS EXTERNOS

#### 4.1 Google Drive Integration

```typescript
// Servicio para gestionar assets
class GoogleDriveService {
  async listAssets(folderId: string) {
    // Listar imágenes, documentos, logos
  }
  
  async downloadAsset(fileId: string) {
    // Descargar archivo específico
  }
  
  async uploadGeneratedContent(content: Buffer, metadata: any) {
    // Guardar contenido generado
  }
}
```

#### 4.2 Napkin AI Integration

```typescript
interface NapkinAIRequest {
  prompt: string;
  style: 'minimalist' | 'corporate' | 'creative' | 'technical';
  brand_colors: string[];
  logo_url?: string;
  dimensions: {
    width: number;
    height: number;
    platform: string;
  };
}
```

### 5. CONFIGURACIÓN DE DESPLIEGUE

#### 5.1 Netlify Configuration (Frontend)

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  VITE_API_URL = "https://api.yourdomain.com"
  VITE_INSTANTDB_APP_ID = "your-instantdb-app-id"

[[redirects]]
  from = "/api/*"
  to = "https://api.yourdomain.com/api/:splat"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"
```

#### 5.2 Variables de Entorno

```bash
# Frontend (.env)
VITE_API_URL=http://localhost:3000/api
VITE_INSTANTDB_APP_ID=your-app-id
VITE_INSTANTDB_PUBLISHABLE_KEY=your-key

# Backend (.env)
PORT=3000
NODE_ENV=production
JWT_SECRET=your-jwt-secret
INSTANTDB_APP_ID=your-app-id
INSTANTDB_ADMIN_TOKEN=your-admin-token
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=your-redirect-uri
N8N_WEBHOOK_URL=https://your-n8n-instance.com
CLAUDE_API_KEY=your-claude-key
NAPKIN_AI_API_KEY=your-napkin-key
```

### 6. FLUJO DE USUARIO COMPLETO

#### 6.1 Onboarding de Nuevo Negocio

1. **Registro Inicial**
   - Email y contraseña
   - Nombre del negocio
   - Industria

2. **Configuración de Voz**
   - Cuestionario guiado sobre tono
   - Valores de marca
   - Ejemplos de contenido previo

3. **Conexión Google Drive**
   - OAuth con Google
   - Selección de carpeta de assets
   - Upload de logo

4. **Temas Mensuales**
   - Template sugerido por industria
   - Personalización de temas
   - Keywords específicos

#### 6.2 Uso Diario

1. **Dashboard Principal**
   - Vista calendario con indicadores
   - Contenido del día actual destacado
   - Métricas básicas

2. **Revisión de Contenido**
   - Preview por plataforma
   - Edición rápida inline
   - Aprobación/rechazo

3. **Solicitudes Especiales**
   - Chat para requests específicos
   - Templates de prompts rápidos
   - Historial de solicitudes

### 7. CONSIDERACIONES DE SEGURIDAD

```typescript
// Middleware de seguridad
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
}));

// Validación de inputs
class ContentDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(10000)
  content: string;
  
  @IsEnum(ContentType)
  type: ContentType;
  
  @IsDateString()
  date: string;
}
```

### 8. SCRIPTS DE INICIALIZACIÓN

#### 8.1 Setup Script para Claude Code

```bash
#!/bin/bash
# setup.sh - Script completo de inicialización

echo "🚀 Iniciando setup del proyecto..."

# Frontend Setup
echo "📦 Configurando Frontend..."
npm create vite@latest content-generator-frontend -- --template react
cd content-generator-frontend
npm install axios react-router-dom zustand @instantdb/react
npm install react-calendar react-chat-elements
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Backend Setup
echo "📦 Configurando Backend..."
cd ..
npm i -g @nestjs/cli
nest new content-generator-backend --package-manager npm
cd content-generator-backend
npm install @nestjs/jwt @nestjs/passport passport passport-jwt
npm install @instantdb/admin class-validator class-transformer
npm install @google-cloud/storage googleapis
npm install helmet cors express-rate-limit

# Crear estructura de carpetas
echo "📁 Creando estructura de directorios..."
mkdir -p src/{auth,content,webhooks,integrations,common}
mkdir -p src/integrations/{instantdb,google-drive,n8n}

echo "✅ Setup completado!"
```

### 9. TESTING Y VALIDACIÓN

#### 9.1 Test Cases Críticos

```typescript
// Tests E2E principales
describe('Content Generation System', () => {
  it('should authenticate user successfully', async () => {
    // Test login flow
  });
  
  it('should generate daily content via webhook', async () => {
    // Test n8n webhook trigger
  });
  
  it('should retrieve content by date', async () => {
    // Test calendar functionality
  });
  
  it('should process custom chat requests', async () => {
    // Test chat integration
  });
});
```

### 10. DOCUMENTACIÓN PARA MANTENIMIENTO

#### 10.1 Troubleshooting Common Issues

```markdown
## Problemas Comunes y Soluciones

### 1. Webhook no se ejecuta
- Verificar URL en n8n
- Revisar logs de NestJS
- Confirmar tokens de autenticación

### 2. Imágenes no se generan
- Validar API key de Napkin AI
- Verificar límites de quota
- Revisar formato de prompts

### 3. InstantDB connection issues
- Confirmar app ID y tokens
- Verificar región de deployment
- Revisar límites de rate limiting
```

---

## 📝 INSTRUCCIONES FINALES PARA CLAUDE CODE

### Orden de Implementación:

1. **Fase 1 - Base**
   - Crear proyecto NestJS con estructura básica
   - Configurar InstantDB schemas
   - Implementar autenticación JWT

2. **Fase 2 - Frontend**
   - Setup React + Vite + Tailwind
   - Implementar login y dashboard
   - Crear componente calendario

3. **Fase 3 - Integración n8n**
   - Configurar webhooks endpoints
   - Crear workflows básicos
   - Test de generación con Claude

4. **Fase 4 - Features Avanzados**
   - Chat interface
   - Google Drive integration
   - Napkin AI para imágenes

5. **Fase 5 - Deployment**
   - Deploy backend en Railway/Render
   - Deploy frontend en Netlify
   - Configurar n8n en cloud

### Notas Importantes:

- Usar TypeScript estricto en todo el proyecto
- Implementar logging comprehensivo
- Agregar rate limiting en todos los endpoints
- Crear seeds de datos de prueba
- Documentar todas las integraciones externas
- Implementar retry logic para APIs externas
- Cache de contenido generado
- Backup diario de InstantDB

Este sistema debe ser completamente funcional, escalable y mantenible. El código debe ser limpio, bien comentado y seguir las mejores prácticas de cada tecnología utilizada.