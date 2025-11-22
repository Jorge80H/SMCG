# Guía de Configuración Completa

Sigue estos pasos en orden para configurar el Sistema de Generación Automatizada de Contenido.

## 📋 Pre-requisitos

Antes de comenzar, asegúrate de tener:

- [ ] Node.js 18+ instalado
- [ ] npm 9+ instalado
- [ ] Cuenta en InstantDB (https://instantdb.com)
- [ ] API Key de Anthropic Claude (https://console.anthropic.com)
- [ ] Editor de código (VS Code recomendado)

## Paso 1: Configurar InstantDB

### 1.1 Crear Aplicación

1. Ve a https://instantdb.com
2. Crea una nueva app
3. Guarda tu `APP_ID`
4. Ve a Settings > Tokens
5. Crea un Admin Token
6. Guarda tu `ADMIN_TOKEN`

### 1.2 Configurar Schema

En el dashboard de InstantDB, ve a "Schema" y configura:

```javascript
// Businesses
{
  businesses: {
    name: string,
    email: string,
    password: string,
    logo_url: string,
    voice_profile: {
      tone: string,
      industry: string,
      values: string[],
      keywords: string[],
      restrictions: string[]
    },
    google_drive_folder_id: string,
    created_at: date,
    updated_at: date
  }
}

// Content
{
  content: {
    business_id: string,
    date: date,
    type: string,
    platform: string,
    title: string,
    content: string,
    image_url: string,
    hashtags: string[],
    status: string,
    metadata: json,
    created_at: date
  }
}

// Monthly Themes
{
  monthly_themes: {
    business_id: string,
    month: string,
    themes: json[],
    created_at: date
  }
}
```

## Paso 2: Configurar Claude API

1. Ve a https://console.anthropic.com
2. Crea una API Key
3. Guarda tu `CLAUDE_API_KEY`

## Paso 3: Instalar Backend

```bash
cd backend

# Instalar dependencias
npm install

# Crear archivo .env
cp .env.example .env
```

Edita `backend/.env`:

```env
PORT=3000
NODE_ENV=development

# Security
JWT_SECRET=genera-un-secret-aleatorio-seguro-aqui
JWT_EXPIRATION=7d

# InstantDB (desde Paso 1)
INSTANTDB_APP_ID=tu-app-id-aqui
INSTANTDB_ADMIN_TOKEN=tu-admin-token-aqui

# Claude API (desde Paso 2)
CLAUDE_API_KEY=sk-ant-api03-tu-key-aqui

# n8n Integration
N8N_WEBHOOK_URL=http://localhost:5678
N8N_WEBHOOK_SECRET=crea-un-secret-aleatorio

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

**Para generar JWT_SECRET seguro:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Iniciar Backend

```bash
npm run start:dev
```

Deberías ver:
```
🚀 Application is running on: http://localhost:3000/api
📝 Environment: development
```

### Probar Backend

```bash
curl http://localhost:3000/api/webhooks/test
```

Respuesta esperada:
```json
{
  "success": true,
  "message": "Webhook endpoint is working",
  "timestamp": "..."
}
```

## Paso 4: Instalar Frontend

Abre una **nueva terminal**:

```bash
cd frontend

# Instalar dependencias
npm install

# Crear archivo .env
cp .env.example .env
```

Edita `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
VITE_INSTANTDB_APP_ID=tu-app-id-aqui
```

### Iniciar Frontend

```bash
npm run dev
```

Deberías ver:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Probar Frontend

1. Abre http://localhost:5173
2. Deberías ver la página de login
3. Intenta registrar un nuevo negocio

## Paso 5: Configurar n8n

### 5.1 Instalar n8n (Opción Local)

```bash
npm install -g n8n
```

### 5.2 Iniciar n8n

Abre una **nueva terminal**:

```bash
# Configurar variables de entorno para n8n
export N8N_BASIC_AUTH_ACTIVE=true
export N8N_BASIC_AUTH_USER=admin
export N8N_BASIC_AUTH_PASSWORD=admin123

# Iniciar n8n
n8n start
```

### 5.3 Acceder a n8n

1. Abre http://localhost:5678
2. Login con admin/admin123

### 5.4 Configurar Credenciales

#### Anthropic API
1. Ve a Settings > Credentials
2. Click "New"
3. Busca "Anthropic"
4. Name: "Claude API"
5. API Key: tu-claude-api-key
6. Save

#### HTTP Header Auth
1. Ve a Settings > Credentials
2. Click "New"
3. Busca "Header Auth"
4. Name: "Backend Webhook Auth"
5. Name: `x-webhook-secret`
6. Value: el mismo valor que `N8N_WEBHOOK_SECRET` en backend/.env
7. Save

### 5.5 Configurar Variables de Entorno en n8n

1. Ve a Settings > Environments
2. Agrega:
   - `BACKEND_URL`: `http://localhost:3000`
   - `WEBHOOK_SECRET`: el mismo valor que en backend

### 5.6 Importar Workflows

#### Workflow 1: Daily Content Generation

1. Click en "+" para nuevo workflow
2. Click en "..." > "Import from File"
3. Selecciona `n8n/daily-content-generation.json`
4. En cada nodo HTTP Request:
   - Selecciona la credencial "Backend Webhook Auth"
5. En el nodo "Generate Content with Claude":
   - Selecciona la credencial "Claude API"
6. Save con nombre "Daily Content Generation"
7. **Activa el workflow**

#### Workflow 2: Custom Content Request

1. Repite el proceso con `n8n/custom-content-request.json`
2. Configura credenciales
3. Save y activa

### 5.7 Probar Workflows

#### Test Manual (Daily Generation)

1. Abre el workflow "Daily Content Generation"
2. Click en "Execute Workflow" (botón play arriba a la derecha)
3. Observa la ejecución en tiempo real
4. Verifica que no haya errores

## Paso 6: Prueba End-to-End

### 6.1 Crear Negocio

1. Ve a http://localhost:5173
2. Click "Regístrate"
3. Completa el formulario:
   - Email: test@test.com
   - Password: test123
   - Nombre del Negocio: Test Business
   - Industria: Technology
4. Click "Registrarse"

### 6.2 Generar Contenido

1. Deberías estar en el Dashboard
2. Click en "✨ Generar Contenido"
3. Espera 10-15 segundos
4. El workflow de n8n se ejecutará
5. Verifica en n8n que la ejecución fue exitosa
6. Refresca la página
7. Deberías ver el contenido generado

### 6.3 Interactuar con Contenido

1. Click en una fecha en el calendario
2. Ve el contenido de ese día
3. Prueba editar un contenido
4. Prueba eliminar un contenido

## 🎉 ¡Configuración Completa!

Si llegaste hasta aquí, tu sistema está funcionando. Ahora tienes:

✅ Backend NestJS corriendo
✅ Frontend React corriendo
✅ n8n workflows activos
✅ Generación de contenido funcionando

## Próximos Pasos

### Configurar Generación Diaria Automática

El workflow "Daily Content Generation" está configurado para ejecutarse automáticamente a las 6:00 AM todos los días. No necesitas hacer nada más.

### Personalizar Voz Institucional

Por ahora, la voz institucional es básica. En futuras actualizaciones podrás:
- Subir ejemplos de contenido previo
- Configurar tono y estilo detallado
- Definir palabras clave y restricciones

### Integrar Google Drive

Para agregar logos y assets:
1. Configura OAuth de Google Cloud
2. Agrega credenciales al backend
3. Conecta tu carpeta de Drive

### Deploy a Producción

Ver [DEPLOYMENT.md](./DEPLOYMENT.md) (próximamente)

## 🐛 Solución de Problemas

### Backend no inicia
```bash
# Verifica Node.js
node --version  # Debe ser 18+

# Verifica dependencias
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Frontend muestra errores de CORS
- Verifica que `FRONTEND_URL` en backend/.env sea `http://localhost:5173`
- Reinicia el backend

### n8n no puede conectarse al backend
- Verifica que `BACKEND_URL` en n8n sea `http://localhost:3000`
- Si usas Docker, usa `host.docker.internal` en lugar de `localhost`

### Claude API devuelve error 401
- Verifica que tu API key sea correcta
- Verifica que tengas créditos en tu cuenta Anthropic

### Contenido no se genera
1. Revisa logs del backend
2. Revisa ejecuciones en n8n (Executions panel)
3. Verifica que el negocio exista en InstantDB
4. Verifica formato de las fechas

## 📞 Ayuda Adicional

Si tienes problemas:
1. Revisa los logs de cada servicio
2. Verifica las configuraciones paso a paso
3. Consulta el README.md principal
4. Contacta al equipo de desarrollo
