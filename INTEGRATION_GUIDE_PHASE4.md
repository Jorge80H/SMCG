# Guía de Integración - Fase 4: Google Drive + Nano Banana

## 📋 Resumen

Esta guía documenta la implementación de las integraciones de **Google Drive** y **Nano Banana** (Gemini Image Generation API) en el Sistema de Generación de Contenido para Redes Sociales.

**Fecha de implementación:** Noviembre 2025
**Fase:** 4 (Integraciones Avanzadas)

## 🎯 Funcionalidades Implementadas

### 1. Google Drive Integration
- ✅ Upload de logos empresariales
- ✅ Gestión automática de carpetas por negocio
- ✅ Almacenamiento de imágenes generadas
- ✅ Enlaces públicos para assets
- ✅ Gestión de permisos

### 2. Nano Banana (Gemini Image Generation)
- ✅ Generación de imágenes con IA
- ✅ Imágenes específicas por plataforma
- ✅ Generación de infografías
- ✅ Integración con voz institucional
- ✅ Soporte multilenguaje

## 🏗️ Arquitectura

```
Backend:
├── src/
│   ├── integrations/
│   │   ├── google-drive/
│   │   │   ├── google-drive.service.ts    # Servicio de Google Drive
│   │   │   └── google-drive.module.ts
│   │   └── nano-banana/
│   │       ├── nano-banana.service.ts     # Servicio de Gemini Image API
│   │       └── nano-banana.module.ts
│   └── assets/
│       ├── assets.controller.ts           # Endpoints de assets
│       ├── assets.service.ts              # Lógica de negocio
│       ├── assets.module.ts
│       └── dto/
│           ├── upload-logo.dto.ts
│           └── generate-image.dto.ts

Frontend:
├── src/
│   ├── components/
│   │   ├── settings/
│   │   │   └── LogoUpload.jsx            # Componente de upload
│   │   └── dashboard/
│   │       └── ContentCard.jsx           # Actualizado para imágenes

n8n:
└── daily-content-generation-v3-with-images.json   # Workflow actualizado
```

## 🔧 Configuración

### 1. Variables de Entorno (backend/.env)

```bash
# Google Cloud - Drive API (Service Account)
GOOGLE_CLIENT_EMAIL=your-service-account-email@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-private-key-here\n-----END PRIVATE KEY-----\n"

# Google Gemini API - Nano Banana
GEMINI_API_KEY=your-gemini-api-key
```

### 2. Google Cloud Setup

#### A. Crear Service Account para Google Drive

1. Ir a [Google Cloud Console](https://console.cloud.google.com/)
2. Crear o seleccionar un proyecto
3. Habilitar **Google Drive API**:
   - Navegar a "APIs & Services" > "Library"
   - Buscar "Google Drive API"
   - Hacer clic en "Enable"

4. Crear Service Account:
   - Ir a "IAM & Admin" > "Service Accounts"
   - Clic en "Create Service Account"
   - Nombre: `smcg-drive-service`
   - Rol: "Editor" o "Owner"
   - Crear y descargar la clave JSON

5. Extraer credenciales del JSON descargado:
   ```json
   {
     "client_email": "...",
     "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   }
   ```

6. Agregar al `.env`:
   ```bash
   GOOGLE_CLIENT_EMAIL=smcg-drive-service@your-project.iam.gserviceaccount.com
   GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```

#### B. Obtener API Key de Gemini (Nano Banana)

1. Ir a [Google AI Studio](https://aistudio.google.com/)
2. Iniciar sesión con cuenta Google
3. Navegar a "Get API Key"
4. Crear o seleccionar un proyecto
5. Generar API Key
6. Copiar la key y agregarla al `.env`:
   ```bash
   GEMINI_API_KEY=AIzaSy...
   ```

### 3. Instalación de Dependencias

```bash
cd backend
npm install @google/generative-ai multer @types/multer
```

## 📡 API Endpoints

### Assets Controller (`/api/assets`)

Todos los endpoints requieren autenticación JWT.

#### 1. Upload Logo
```http
POST /api/assets/upload-logo
Content-Type: multipart/form-data
Authorization: Bearer <jwt_token>

Body (FormData):
- file: <File> (image/png, image/jpeg, image/webp)
- businessId: <string>

Response:
{
  "success": true,
  "logoUrl": "https://drive.google.com/...",
  "fileId": "1ABC..."
}
```

#### 2. Generate Image
```http
POST /api/assets/generate-image
Content-Type: application/json
Authorization: Bearer <jwt_token>

Body:
{
  "prompt": "A modern office building at sunset",
  "aspectRatio": "16:9",  // Optional: "1:1" | "16:9" | "9:16" | "4:3" | "3:4"
  "numberOfImages": 1,    // Optional: 1-4
  "language": "es"        // Optional
}

Response:
{
  "success": true,
  "images": [
    {
      "data": "base64-encoded-image",
      "mimeType": "image/png"
    }
  ]
}
```

#### 3. Generate Social Media Image
```http
POST /api/assets/generate-social-media-image
Content-Type: application/json
Authorization: Bearer <jwt_token>

Body:
{
  "platform": "instagram",
  "contentText": "Post content text...",
  "businessId": "business-id-123"
}

Response:
{
  "success": true,
  "image": {
    "data": "base64-encoded-image",
    "mimeType": "image/png",
    "url": "https://drive.google.com/...",
    "fileId": "1ABC..."
  }
}
```

#### 4. Generate Infographic
```http
POST /api/assets/generate-infographic
Content-Type: application/json
Authorization: Bearer <jwt_token>

Body:
{
  "title": "Monthly Sales Report",
  "data": {
    "labels": ["Jan", "Feb", "Mar"],
    "values": [100, 150, 200]
  }
}

Response:
{
  "success": true,
  "image": {
    "data": "base64-encoded-image",
    "mimeType": "image/png"
  }
}
```

## 🔄 Workflow n8n Actualizado

El nuevo workflow `daily-content-generation-v3-with-images.json` incluye:

### Flujo Actualizado

1. **Cron Trigger** - Ejecuta diariamente a las 6:00 AM
2. **Get Active Businesses** - Obtiene negocios activos
3. **Split Into Batches** - Procesa un negocio a la vez
4. **Extract Business Data** - Extrae datos del negocio
5. **Generate Content with Claude** - Genera contenido textual
6. **Parse and Format Content** - Parsea la respuesta
7. **Split Content Items** - Separa cada tipo de contenido
8. **🆕 Generate Image with Nano Banana** - Genera imagen para cada post
9. **🆕 Merge Content with Image** - Combina contenido + imagen
10. **Save to Backend** - Guarda en InstantDB con URL de imagen

### Nodo Nuevo: Generate Image with Nano Banana

```javascript
// Request to backend
{
  "platform": "{{$json.contents.platform}}",
  "contentText": "{{$json.contents.content}}",
  "businessId": "{{$json.business_id}}"
}
```

### Variables de Entorno n8n

```bash
BACKEND_URL=http://localhost:3000
BACKEND_JWT_TOKEN=<service-jwt-token>
WEBHOOK_SECRET=your-webhook-secret
```

## 💻 Frontend

### Componente LogoUpload

**Ubicación:** `frontend/src/components/settings/LogoUpload.jsx`

**Características:**
- Drag & drop de archivos
- Vista previa de imagen
- Validación de tipo (PNG, JPG, WebP)
- Validación de tamaño (máx 5MB)
- Feedback visual de éxito/error
- Upload a backend con FormData

**Uso:**
```jsx
import LogoUpload from '../components/settings/LogoUpload';

<LogoUpload />
```

### ContentCard Actualizado

**Ubicación:** `frontend/src/components/dashboard/ContentCard.jsx`

**Nuevas características:**
- Muestra imagen generada si `content.image_url` existe
- Imagen responsive con aspect ratio
- Fallback si imagen no carga
- Imagen solo visible en modo lectura

## 🧪 Testing

### Test Upload de Logo

```bash
curl -X POST http://localhost:3000/api/assets/upload-logo \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/logo.png" \
  -F "businessId=business-123"
```

### Test Generación de Imagen

```bash
curl -X POST http://localhost:3000/api/assets/generate-image \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A professional office building",
    "aspectRatio": "16:9",
    "numberOfImages": 1
  }'
```

### Test Workflow Completo

1. Importar `daily-content-generation-v3-with-images.json` en n8n
2. Configurar credenciales:
   - Anthropic API (Claude)
   - HTTP Header Auth (Backend)
3. Configurar variables de entorno
4. Ejecutar workflow manualmente
5. Verificar en dashboard que los contenidos tengan imágenes

## 📊 Modelos de Datos Actualizados

### Business Schema (InstantDB)

```typescript
{
  id: string;
  name: string;
  email: string;
  password: string;
  logo_url?: string;                    // ✅ NUEVO
  google_drive_folder_id?: string;      // ✅ NUEVO
  voice_profile: {
    tone: string;
    industry: string;
    values: string[];
    keywords: string[];
    restrictions: string[];
  };
  created_at: Date;
  updated_at: Date;
}
```

### Content Schema (InstantDB)

```typescript
{
  id: string;
  business_id: string;
  date: Date;
  type: string;
  platform: string;
  title?: string;
  content: string;
  image_url?: string;                   // ✅ NUEVO
  hashtags?: string[];
  status: 'pending' | 'generated' | 'published' | 'error';
  metadata?: any;
  created_at: Date;
}
```

## 💰 Costos Estimados

### Google Drive API
- **Almacenamiento:** 15 GB gratis, luego $0.26/GB/mes (Google One)
- **API Calls:** Gratuito (cuota: 20,000 req/100 sec/usuario)

### Gemini API (Nano Banana)

**Nano Banana (Gemini 2.5 Flash Image):**
- $30.00 por 1M output tokens
- ~1,290 tokens por imagen
- **Costo por imagen:** ~$0.039

**Nano Banana Pro (Gemini 3 Pro Image):**
- 1080p/2K: $0.139 por imagen
- 4K: $0.24 por imagen

**Ejemplo de uso mensual:**
- 10 negocios
- 5 posts/día con imagen
- 30 días

Total: 10 × 5 × 30 = 1,500 imágenes/mes
Costo (Nano Banana): 1,500 × $0.039 = **~$58.50/mes**
Costo (Nano Banana Pro 1080p): 1,500 × $0.139 = **~$208.50/mes**

## 🔐 Seguridad

### Validaciones Implementadas

1. **Upload de archivos:**
   - Tipos permitidos: PNG, JPEG, WebP
   - Tamaño máximo: 5MB
   - Sanitización de nombres de archivo

2. **Autenticación:**
   - Todos los endpoints requieren JWT
   - Validación de businessId del usuario

3. **Google Drive:**
   - Service Account con permisos limitados
   - Carpetas aisladas por negocio
   - Permisos públicos solo cuando se requiere

4. **API Keys:**
   - Variables de entorno (no hardcoded)
   - Rotación recomendada cada 90 días

## 🚀 Deployment

### Checklist Pre-Producción

- [ ] Configurar Service Account de Google en producción
- [ ] Obtener Gemini API Key de producción
- [ ] Configurar variables de entorno en servidor
- [ ] Actualizar CORS con dominio de producción
- [ ] Configurar rate limiting para endpoints de generación
- [ ] Implementar caché para imágenes frecuentes
- [ ] Configurar CDN para servir imágenes (opcional)
- [ ] Monitoreo de uso de API (costos)
- [ ] Backup de Google Drive folder IDs

### Variables de Entorno Producción

```bash
# Backend
GOOGLE_CLIENT_EMAIL=prod-service-account@...
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GEMINI_API_KEY=AIzaSy...production-key

# n8n
BACKEND_URL=https://api.yourprojectname.com
BACKEND_JWT_TOKEN=<production-service-token>
WEBHOOK_SECRET=<strong-random-secret>
```

## 🐛 Troubleshooting

### Error: "Failed to initialize Google Drive"

**Causa:** Credenciales incorrectas o API no habilitada

**Solución:**
1. Verificar que `GOOGLE_CLIENT_EMAIL` y `GOOGLE_PRIVATE_KEY` estén correctos
2. Verificar que Google Drive API esté habilitada en el proyecto
3. Verificar formato de la private key (debe incluir `\n`)

### Error: "GEMINI_API_KEY is not configured"

**Causa:** API key no configurada

**Solución:**
1. Obtener API key en Google AI Studio
2. Agregar a `.env`: `GEMINI_API_KEY=AIzaSy...`
3. Reiniciar servidor backend

### Error: "Invalid file type"

**Causa:** Archivo no permitido

**Solución:**
- Solo usar PNG, JPEG, JPG o WebP
- Verificar MIME type del archivo

### Error: "File size must be less than 5MB"

**Causa:** Archivo muy grande

**Solución:**
- Comprimir imagen antes de subir
- Usar herramientas como TinyPNG

### Imágenes no se generan en n8n

**Causa:** Token JWT inválido o endpoint incorrecto

**Solución:**
1. Verificar `BACKEND_JWT_TOKEN` en n8n
2. Verificar `BACKEND_URL` apunta al servidor correcto
3. Revisar logs de n8n para detalles del error

## 📚 Recursos Adicionales

- [Google Drive API Documentation](https://developers.google.com/drive/api/guides/about-sdk)
- [Gemini API Documentation](https://ai.google.dev/gemini-api/docs)
- [Nano Banana (Gemini Image) Guide](https://ai.google.dev/gemini-api/docs/image-generation)
- [n8n Documentation](https://docs.n8n.io/)

## 🔄 Próximos Pasos (Fase 5)

- [ ] Caché de imágenes generadas
- [ ] Regeneración de imágenes desde UI
- [ ] Editor de imágenes básico
- [ ] Templates de imágenes por industria
- [ ] Galería de imágenes generadas
- [ ] Exportación masiva a Google Drive
- [ ] Integración con Canva/Figma

## 📝 Changelog

**v3.0.0** (Noviembre 2025)
- ✅ Integración de Google Drive
- ✅ Integración de Nano Banana (Gemini Image)
- ✅ Endpoint de upload de logos
- ✅ Endpoint de generación de imágenes
- ✅ Workflow n8n actualizado con generación de imágenes
- ✅ Frontend actualizado con LogoUpload y visualización de imágenes

---

**Última actualización:** Noviembre 2025
**Versión:** 3.0.0 (Fase 4 completa)
