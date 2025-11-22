# n8n Workflows

Este directorio contiene los workflows de n8n para la generación automatizada de contenido.

## Workflows Disponibles

### 1. Daily Content Generation (`daily-content-generation.json`)

**Propósito:** Generación diaria automática de contenido para todos los negocios activos.

**Trigger:** Cron - Diario a las 6:00 AM

**Flujo:**
1. Se activa automáticamente cada día
2. Obtiene lista de negocios activos desde el backend
3. Procesa cada negocio uno por uno
4. Extrae contexto del negocio (voz, industria, temas mensuales)
5. Llama a Claude API para generar contenido
6. Parsea y formatea el contenido generado
7. Envía el contenido al backend para guardar en InstantDB

**Variables de entorno requeridas:**
- `BACKEND_URL`: URL del backend NestJS
- `WEBHOOK_SECRET`: Secret para autenticar webhooks
- `ANTHROPIC_API_KEY`: API key de Claude (configurado en credenciales de n8n)

### 2. Custom Content Request (`custom-content-request.json`)

**Propósito:** Generación de contenido personalizado bajo demanda.

**Trigger:** Webhook HTTP POST

**Flujo:**
1. Recibe solicitud via webhook desde el frontend
2. Parsea los parámetros de la solicitud (plataforma, tema, prompt personalizado)
3. Obtiene contexto del negocio desde el backend
4. Genera contenido con Claude usando el prompt personalizado
5. Formatea y devuelve la respuesta inmediatamente

**Payload esperado:**
```json
{
  "business_id": "uuid",
  "platform": "instagram|twitter|linkedin|facebook|blog",
  "topic": "tema específico",
  "custom_prompt": "instrucciones adicionales",
  "urgency": "normal|high"
}
```

## Configuración en n8n

### 1. Importar Workflows

1. Abre n8n
2. Click en "Import from File"
3. Selecciona el archivo JSON del workflow
4. Guarda el workflow

### 2. Configurar Variables de Entorno

En n8n, configura las siguientes variables:

```bash
BACKEND_URL=http://tu-backend-url:3000
WEBHOOK_SECRET=tu-secret-seguro
```

### 3. Configurar Credenciales

#### Anthropic API
1. Ve a Settings > Credentials
2. Crea nueva credencial tipo "Anthropic API"
3. Ingresa tu API key de Claude

#### HTTP Header Auth (para webhooks al backend)
1. Crea credencial "HTTP Header Auth"
2. Name: `x-webhook-secret`
3. Value: El mismo valor que `WEBHOOK_SECRET`

## Testing

### Test Daily Generation
1. Activa manualmente el workflow "Daily Content Generation"
2. Verifica en los logs que se procesen todos los negocios
3. Revisa el backend que el contenido se haya guardado

### Test Custom Request
```bash
curl -X POST http://tu-n8n-url/webhook/custom-content \
  -H "Content-Type: application/json" \
  -d '{
    "business_id": "test-id",
    "platform": "twitter",
    "topic": "inteligencia artificial",
    "custom_prompt": "Genera un tweet educativo"
  }'
```

## Prompt Template de Claude

El prompt usado en el workflow incluye:
- Contexto del negocio (nombre, industria, tono)
- Fecha de publicación
- Temas mensuales configurados
- Assets disponibles en Google Drive
- Instrucciones específicas por plataforma

Ver el workflow JSON para el template completo.

## Troubleshooting

**Error: "Failed to parse Claude response"**
- Claude no devolvió JSON válido
- Revisar el prompt template
- Verificar que Claude tenga suficiente contexto

**Error: "Webhook authentication failed"**
- Verificar que `WEBHOOK_SECRET` coincida en n8n y backend
- Revisar headers del request

**Error: "Business not found"**
- El business_id no existe en InstantDB
- Verificar que el negocio esté activo

## Optimizaciones Futuras

1. Agregar retry logic para Claude API
2. Implementar cache de contenido generado
3. Agregar generación de imágenes con Napkin AI
4. Implementar cola de prioridad para requests urgentes
5. Agregar métricas y logging avanzado
