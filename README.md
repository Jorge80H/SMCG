# Sistema de Generación Automatizada de Contenido para Redes Sociales

Sistema completo para la generación automatizada de contenido diario para múltiples plataformas sociales, manteniendo la voz institucional única de cada negocio.

## 🚀 Estructura del Proyecto

```
V1/
├── backend/              # API NestJS
├── frontend/             # React + Vite + Tailwind
├── n8n/                  # Workflows de automatización
└── README.md
```

## 📋 Requisitos Previos

- Node.js 18+ y npm
- Cuenta en InstantDB
- API Key de Anthropic Claude
- (Opcional) API Key de Napkin AI
- (Opcional) Cuenta de Google Cloud para Drive
- n8n (local o cloud)

## 🛠️ Configuración Inicial

### 1. Backend (NestJS)

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Edita .env con tus credenciales

# Iniciar en desarrollo
npm run start:dev
```

**Variables de entorno requeridas en `backend/.env`:**
- `INSTANTDB_APP_ID`: Tu App ID de InstantDB
- `INSTANTDB_ADMIN_TOKEN`: Token de admin
- `JWT_SECRET`: Secret para JWT (genera uno seguro)
- `CLAUDE_API_KEY`: API key de Anthropic
- `N8N_WEBHOOK_SECRET`: Secret compartido con n8n

### 2. Frontend (React)

```bash
cd frontend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Edita .env

# Iniciar en desarrollo
npm run dev
```

**Variables de entorno requeridas en `frontend/.env`:**
- `VITE_API_URL`: URL del backend (http://localhost:3000/api)
- `VITE_INSTANTDB_APP_ID`: Tu App ID de InstantDB

### 3. n8n Workflows

#### Opción A: n8n Local

```bash
# Instalar n8n globalmente
npm install -g n8n

# Iniciar n8n
n8n start

# Acceder a http://localhost:5678
```

#### Opción B: n8n Cloud
1. Crea cuenta en n8n.cloud
2. Accede a tu instancia

**Configurar workflows:**
1. Importa `n8n/daily-content-generation.json`
2. Importa `n8n/custom-content-request.json`
3. Configura credenciales de Anthropic API
4. Configura variables de entorno:
   - `BACKEND_URL`: URL de tu backend
   - `WEBHOOK_SECRET`: El mismo que en backend

Ver [n8n/README.md](./n8n/README.md) para más detalles.

## 📚 Stack Tecnológico

### Backend
- **Framework:** NestJS 10
- **Base de Datos:** InstantDB
- **Autenticación:** JWT con Passport
- **Validación:** class-validator
- **Seguridad:** Helmet, CORS, Rate Limiting

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite
- **Estilos:** Tailwind CSS
- **State Management:** Zustand
- **Routing:** React Router v6
- **HTTP Client:** Axios
- **Calendar:** react-calendar

### Automatización
- **Workflow Engine:** n8n
- **AI Content:** Claude 3.5 Sonnet (Anthropic)
- **Image Generation:** Napkin AI (opcional)

## 🎯 Funcionalidades Implementadas

### ✅ FASE 1: Backend Base
- [x] Proyecto NestJS con estructura modular
- [x] InstantDB schemas (Business, Content, MonthlyThemes)
- [x] Sistema de autenticación JWT
- [x] Endpoints REST completos
- [x] Configuración de seguridad

### ✅ FASE 2: Frontend Base
- [x] Proyecto React + Vite + Tailwind
- [x] Autenticación de usuarios
- [x] Dashboard con calendario
- [x] Componentes de contenido
- [x] Rutas protegidas

### ✅ FASE 3: Workflows n8n
- [x] Webhooks en backend
- [x] Workflow de generación diaria
- [x] Integración con Claude API
- [x] Workflow de solicitudes personalizadas

### 🚧 Pendiente

#### FASE 4: Integraciones Avanzadas
- [ ] Google Drive Service para assets
- [ ] Napkin AI para generación de imágenes
- [ ] Chat Interface en frontend
- [ ] Preview y edición avanzada de contenido

#### FASE 5: Deployment
- [ ] Deploy backend en Railway/Render
- [ ] Deploy frontend en Netlify
- [ ] Configurar n8n en cloud
- [ ] Tests E2E

## 🔐 Autenticación y Seguridad

- JWT con expiración de 7 días
- Rate limiting: 100 req/15min por IP
- CORS configurado para frontend específico
- Helmet para headers de seguridad
- Validación de inputs con DTOs
- Webhook secrets para n8n

## 📖 Uso

### 1. Registro de Negocio

```bash
POST /api/auth/register
{
  "email": "negocio@email.com",
  "password": "password123",
  "businessName": "Mi Empresa",
  "industry": "technology"
}
```

### 2. Login

```bash
POST /api/auth/login
{
  "email": "negocio@email.com",
  "password": "password123"
}
```

### 3. Ver Contenido por Fecha

El frontend automáticamente carga contenido al seleccionar una fecha en el calendario.

### 4. Generar Contenido

Click en "Generar Contenido" en el dashboard. El sistema:
1. Dispara el workflow de n8n
2. Claude genera contenido para todas las plataformas
3. Se guarda en InstantDB
4. Aparece en el calendario

## 🧪 Testing

### Backend
```bash
cd backend
npm run test
npm run test:e2e
```

### Frontend
```bash
cd frontend
npm run test
```

### Test Webhooks
```bash
curl -X POST http://localhost:3000/api/webhooks/test \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

## 📝 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registro
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Perfil (requiere JWT)

### Contenido
- `GET /api/content/daily/:date` - Contenido por fecha
- `GET /api/content/range?startDate=&endDate=` - Rango de fechas
- `POST /api/content` - Crear contenido manual
- `POST /api/content/generate` - Trigger generación
- `PUT /api/content/:id` - Actualizar
- `DELETE /api/content/:id` - Eliminar

### Webhooks (n8n)
- `POST /api/webhooks/daily-content` - Trigger diario
- `POST /api/webhooks/custom-request` - Solicitud personalizada
- `POST /api/webhooks/content-ready` - Callback contenido listo
- `POST /api/webhooks/test` - Test

## 🐛 Troubleshooting

### Backend no inicia
- Verifica que todas las variables de entorno estén configuradas
- Verifica que InstantDB esté accesible
- Revisa los logs en consola

### Frontend no se conecta al backend
- Verifica que `VITE_API_URL` apunte al backend correcto
- Verifica que CORS esté configurado correctamente
- Revisa la consola del navegador

### n8n no genera contenido
- Verifica las credenciales de Claude API
- Revisa el `WEBHOOK_SECRET`
- Verifica que el backend esté accesible desde n8n
- Revisa los logs de ejecución en n8n

## 📦 Deployment

### Backend (Railway/Render)
1. Conecta tu repositorio
2. Configura variables de entorno
3. Deploy automático desde main branch

### Frontend (Netlify)
1. Conecta repositorio
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Configura variables de entorno

Ver documentación específica de deployment en cada plataforma.

## 🤝 Contribuciones

Este es un proyecto privado. Para cambios:
1. Crea una rama feature
2. Haz tus cambios
3. Prueba localmente
4. Crea un PR

## 📄 Licencia

Privado - Todos los derechos reservados

## 📧 Soporte

Para preguntas o problemas, contacta al equipo de desarrollo.

---

**Versión:** 1.0.0
**Última actualización:** Octubre 2025
