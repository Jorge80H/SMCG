# Guía de Importación de Workflows a n8n

## 🎯 Workflows Listos para Importar

Ya tienes tus workflows mejorados con n8n-MCP en tu instancia. Aquí está cómo importarlos:

### Tu Instancia n8n
- **URL:** https://n8n.srv942208.hstgr.cloud/
- **Estado:** ✅ Conectada y funcionando
- **Versión Compatible:** 1.102.4

## 📥 Método 1: Import Manual (RECOMENDADO)

### Paso 1: Acceder a n8n

1. Abre tu navegador
2. Ve a: https://n8n.srv942208.hstgr.cloud/
3. Inicia sesión si es necesario

### Paso 2: Importar Workflow Daily Content Generation V2

1. En n8n, click en el botón **"+" (Add workflow)**
2. Click en los **3 puntos (...)** arriba a la derecha
3. Selecciona **"Import from File"**
4. Navega a: `m:\EMPLEADOS DIGITALES\Sitema_de_Crecimiento_Negocios_Locales\V1\n8n\`
5. Selecciona **`daily-content-generation-v2.json`**
6. Click **"Import"**
7. El workflow aparecerá con 9 nodos

### Paso 3: Configurar Credenciales

El workflow necesita 2 credenciales:

#### Credencial 1: Anthropic API

1. Click en el nodo **"Generate Content with Claude"**
2. En "Credential to connect with", click **"Create New"**
3. Selecciona **"Anthropic API"**
4. Nombre: `Claude API Production`
5. API Key: Tu key de Anthropic (`sk-ant-api03-...`)
6. Click **"Save"**

#### Credencial 2: HTTP Header Auth

1. Click en el nodo **"Get Active Businesses"**
2. En "Credential for predefined...", click **"Create New"**
3. Selecciona **"Header Auth"**
4. Nombre: `Backend Webhook Auth`
5. Name: `x-webhook-secret`
6. Value: Tu secret compartido con el backend
7. Click **"Save"**

### Paso 4: Asignar Credenciales a Otros Nodos

La credencial HTTP Header Auth se necesita en:
- **Get Active Businesses** (ya configurado)
- **Get Business Context**
- **Save to Backend**

Para cada uno:
1. Click en el nodo
2. Selecciona la credencial **"Backend Webhook Auth"** del dropdown
3. Listo

### Paso 5: Guardar el Workflow

1. Click en **"Save"** arriba a la derecha
2. El nombre ya está configurado: "Daily Content Generation V2 (n8n-MCP)"
3. Confirma

### Paso 6: Importar Custom Content Request V2

Repite los pasos 2-5 con:
- Archivo: **`custom-content-request-v2.json`**
- Usa las **mismas credenciales** que ya creaste
- Tiene 7 nodos

## 🔧 Configurar Variables de Entorno

En n8n, configura estas variables:

### Opción A: Variables Globales de n8n

1. Ve a **Settings** (⚙️) → **Environments**
2. Click **"Add Variable"**
3. Agrega:
   - **Name:** `BACKEND_URL`
     **Value:** `http://tu-backend-url:3000` (o tu URL de backend)

   - **Name:** `WEBHOOK_SECRET`
     **Value:** El mismo secret que usaste en la credencial

   - **Name:** `BACKEND_API_KEY` (opcional)
     **Value:** Tu API key del backend si usas

4. Click **"Save"**

### Opción B: .env File (si usas n8n self-hosted)

```bash
# En tu servidor n8n, edita .env
BACKEND_URL=http://localhost:3000
WEBHOOK_SECRET=tu-secret-compartido
BACKEND_API_KEY=optional-api-key
```

## ✅ Verificación

### Test Workflow Daily Generation

1. Abre el workflow **"Daily Content Generation V2"**
2. Click en **"Execute Workflow"** (▶️ arriba a la derecha)
3. Observa la ejecución:
   - ✅ **Daily at 6 AM**: Se ejecuta
   - ✅ **Get Active Businesses**: Llama al backend
   - ✅ **Prepare Business List**: Procesa respuesta
   - ✅ ... continúa con todos los nodos

4. Si todo es verde ✅, ¡funciona!

### Test Workflow Custom Request

1. Primero, obtén la URL del webhook:
   - Abre el workflow **"Custom Content Request V2"**
   - Click en el nodo **"Custom Content Webhook"**
   - Copia la **"Test URL"** o **"Production URL"**

2. Prueba con curl:
```bash
curl -X POST https://n8n.srv942208.hstgr.cloud/webhook/custom-content \
  -H "Content-Type: application/json" \
  -d '{
    "business_id": "test-id",
    "platform": "twitter",
    "topic": "inteligencia artificial",
    "custom_prompt": "Hazlo educativo"
  }'
```

3. Deberías recibir una respuesta JSON con el contenido generado

## 🎛️ Activar Workflows

### Daily Content Generation V2

1. Abre el workflow
2. En la esquina superior derecha, activa el toggle **"Active"**
3. Se pondrá verde ✅
4. ¡Ahora se ejecutará automáticamente a las 6 AM todos los días!

### Custom Content Request V2

1. Abre el workflow
2. Activa el toggle **"Active"**
3. El webhook ahora está escuchando requests

## 🐛 Troubleshooting

### Error: "Credentials not found"

**Solución:**
1. Ve a **Settings** → **Credentials**
2. Verifica que existan:
   - Anthropic API
   - Header Auth
3. Re-asigna en los nodos si es necesario

### Error: "BACKEND_URL is not defined"

**Solución:**
1. Ve a **Settings** → **Environments**
2. Agrega la variable `BACKEND_URL`
3. Reinicia n8n si es necesario

### Workflow no se ejecuta a las 6 AM

**Solución:**
1. Verifica que el workflow esté **ACTIVE** (toggle verde)
2. Revisa la expresión cron en "Daily at 6 AM": `0 6 * * *`
3. Verifica el timezone de tu servidor n8n

### Claude devuelve error 401

**Solución:**
1. Verifica tu API key en la credencial Anthropic
2. Asegúrate de tener créditos en tu cuenta Anthropic
3. Prueba la credencial haciendo click en **"Test"**

## 📊 Monitoreo

### Ver Ejecuciones

1. En n8n sidebar, click **"Executions"**
2. Verás todas las ejecuciones de tus workflows
3. Click en una para ver detalles nodo por nodo
4. Verde ✅ = éxito, Rojo ❌ = error

### Logs

Los nodos Code tienen `console.log()` para debugging:
- Ve a una ejecución
- Click en un nodo Code
- Ve el output JSON
- Busca mensajes de log

## 🎉 ¡Listo!

Tus workflows V2 mejorados con n8n-MCP ahora están:
- ✅ Importados a tu instancia
- ✅ Configurados con credenciales
- ✅ Con variables de entorno
- ✅ Listos para activar

### Próximos Pasos

1. **Probar workflows** manualmente
2. **Activar workflows** cuando estés listo
3. **Monitorear ejecuciones** primeros días
4. **Ajustar** si es necesario

---

**¿Problemas?** Revisa la documentación completa en [README-MCP.md](./README-MCP.md)
