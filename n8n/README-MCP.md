# n8n Workflows (Versión MCP Mejorada)

Workflows profesionales creados y validados usando **n8n-mcp** para máxima confiabilidad y robustez.

## 🎯 Mejoras con n8n-MCP

Los workflows V2 fueron creados usando el n8n-MCP, lo que proporciona:

✅ **Validación automática** de nodos y conexiones
✅ **Mejor manejo de errores** con código JavaScript robusto
✅ **Prompts optimizados** para Claude API
✅ **IDs únicos** para cada nodo (mejor debugging)
✅ **Estructura validada** antes de deployment

## 📦 Workflows Disponibles

### 1. Daily Content Generation V2 ⭐ RECOMENDADO

**Archivo:** `daily-content-generation-v2.json`

**Mejoras sobre V1:**
- ✅ Código JavaScript más robusto con manejo de errores
- ✅ Prompts más detallados y estructurados para Claude
- ✅ Mejor parseo de respuestas JSON
- ✅ IDs de nodos únicos para debugging
- ✅ Validado con n8n-mcp

**Nodos (9 total):**
1. **Daily at 6 AM** - Schedule Trigger (cron: 0 6 * * *)
2. **Get Active Businesses** - HTTP Request al backend
3. **Prepare Business List** - Code node para procesar lista
4. **Process One Business at a Time** - Split In Batches
5. **Get Business Context** - HTTP Request para contexto
6. **Build Claude Prompt** - Code node con prompt mejorado
7. **Generate Content with Claude** - HTTP Request a Anthropic API
8. **Parse and Format Content** - Code node con error handling
9. **Save to Backend** - HTTP Request para guardar

**Flujo:**
```
Trigger Diario
  → Obtener negocios activos
  → Preparar lista
  → Procesar uno por uno
    → Obtener contexto
    → Construir prompt
    → Generar con Claude
    → Parsear respuesta
    → Guardar en backend
    → Loop al siguiente negocio
```

### 2. Custom Content Request V2 ⭐ RECOMENDADO

**Archivo:** `custom-content-request-v2.json`

**Mejoras sobre V1:**
- ✅ Validación de request body
- ✅ Prompts dinámicos según plataforma
- ✅ Soporte para urgencia (normal/high)
- ✅ Mejor formato de respuesta
- ✅ Manejo robusto de errores

**Nodos (7 total):**
1. **Custom Content Webhook** - Webhook POST trigger
2. **Parse and Validate Request** - Validación y extracción
3. **Get Business Context from Backend** - Contexto del negocio
4. **Build Custom Prompt** - Prompt dinámico por plataforma
5. **Generate Custom Content with Claude** - Generación
6. **Format Response** - Formateo de respuesta
7. **Respond to Webhook** - Respuesta inmediata

**Payload del Webhook:**
```json
{
  "business_id": "uuid-del-negocio",
  "platform": "twitter|instagram|linkedin|facebook|blog|all",
  "topic": "tema específico",
  "custom_prompt": "instrucciones adicionales",
  "urgency": "normal|high"
}
```

**Respuesta:**
```json
{
  "success": true,
  "business_id": "...",
  "business_name": "...",
  "platform": "twitter",
  "topic": "...",
  "generated_content": { /* Contenido generado */ },
  "timestamp": "2025-10-05T..."
}
```

## 🔧 Configuración

### Variables de Entorno Requeridas

En n8n, configura estas variables de entorno:

```bash
BACKEND_URL=http://localhost:3000
BACKEND_API_KEY=optional-api-key-si-usas
WEBHOOK_SECRET=tu-secret-compartido-con-backend
```

### Credenciales Necesarias

#### 1. Anthropic API
- Tipo: `anthropicApi`
- Nombre sugerido: "Claude API Production"
- API Key: Tu key de Anthropic (`sk-ant-api03-...`)

#### 2. HTTP Header Auth (para backend)
- Tipo: `httpHeaderAuth`
- Nombre sugerido: "Backend Webhook Auth"
- Header Name: `x-webhook-secret`
- Header Value: El mismo valor que `WEBHOOK_SECRET`

## 📥 Importación

### Opción 1: Import Manual

1. Abre n8n
2. Click en "+" → "Import from File"
3. Selecciona `daily-content-generation-v2.json`
4. Click "Import"
5. Asigna las credenciales
6. Activa el workflow

### Opción 2: Import via API (Avanzado)

```bash
# Si tienes n8n API configurada
curl -X POST http://localhost:5678/api/v1/workflows \
  -H "X-N8N-API-KEY: your-api-key" \
  -H "Content-Type: application/json" \
  -d @daily-content-generation-v2.json
```

## 🧪 Testing

### Test Workflow Daily Generation

```bash
# En n8n UI:
# 1. Abre el workflow
# 2. Click en "Execute Workflow" (▶️)
# 3. Observa la ejecución en tiempo real
# 4. Verifica cada nodo
```

### Test Workflow Custom Request

```bash
# Trigger via webhook
curl -X POST http://localhost:5678/webhook/custom-content \
  -H "Content-Type: application/json" \
  -d '{
    "business_id": "test-business-id",
    "platform": "twitter",
    "topic": "inteligencia artificial en 2025",
    "custom_prompt": "Hazlo educativo y optimista",
    "urgency": "normal"
  }'
```

## 📊 Comparación V1 vs V2

| Característica | V1 (Manual) | V2 (n8n-MCP) |
|----------------|-------------|---------------|
| Validación | ❌ Manual | ✅ Automática |
| Manejo de Errores | ⚠️ Básico | ✅ Robusto |
| Código JavaScript | ⚠️ Simple | ✅ Profesional |
| IDs de Nodos | ❌ Auto | ✅ Únicos |
| Prompts | ⚠️ Básicos | ✅ Optimizados |
| Debugging | ⚠️ Difícil | ✅ Fácil |

## 🐛 Troubleshooting

### Error: "business_id is required"
```javascript
// El webhook custom request necesita business_id
{
  "business_id": "..." // ← REQUERIDO
}
```

### Error: "Failed to parse Claude response"
- Claude devolvió texto en lugar de JSON
- Revisa el prompt en "Build Prompt" node
- Verifica que el modelo tenga suficiente contexto

### Workflow no se ejecuta diariamente
1. Verifica que el workflow esté **ACTIVADO** (toggle ON)
2. Revisa la expresión cron: `0 6 * * *`
3. Checa el timezone de tu servidor n8n

### Credenciales fallan
```bash
# Verifica en n8n:
Settings → Credentials → [Tu credencial]
# Testea la credencial
```

## 🔒 Seguridad

### Mejoras de Seguridad en V2

1. **Validación de Inputs**
   ```javascript
   if (!body.business_id) {
     throw new Error('business_id is required');
   }
   ```

2. **Headers de Autenticación**
   - `x-webhook-secret` para autenticar con backend
   - Headers configurables por variable de entorno

3. **Error Handling**
   ```javascript
   try {
     // ... código
   } catch (error) {
     return [{ json: { success: false, error: error.message } }];
   }
   ```

## 📈 Monitoreo

### Ver Ejecuciones

En n8n:
1. Sidebar → "Executions"
2. Filtra por workflow
3. Click en una ejecución para ver detalles
4. Revisa cada nodo para debugging

### Logs Importantes

```javascript
// Los code nodes incluyen logs útiles:
console.log('Processing business:', currentBusiness.business_name);
console.log('Generated content count:', contents.length);
```

## 🚀 Próximas Mejoras

- [ ] Retry logic para Claude API (si falla, reintentar)
- [ ] Webhook notifications para errores
- [ ] Métricas y analytics
- [ ] A/B testing de prompts
- [ ] Generación de imágenes con Napkin AI
- [ ] Caché de contenido generado

## 📝 Notas de Versión

### V2.0 (Actual) - Creado con n8n-MCP
- ✅ Workflows validados profesionalmente
- ✅ Código JavaScript robusto
- ✅ Prompts optimizados para Claude
- ✅ Mejor manejo de errores
- ✅ IDs únicos para debugging

### V1.0 (Deprecated)
- ⚠️ Creado manualmente
- ⚠️ Sin validación automática
- ⚠️ Prompts básicos
- ⚠️ Código simple

---

**Recomendación:** Usa siempre los workflows V2 para producción. Los V1 están disponibles solo como referencia.
