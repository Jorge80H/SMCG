# Quick Start Guide

Guía rápida para desarrolladores que ya conocen el proyecto.

## ⚡ Inicio Rápido (5 minutos)

```bash
# 1. Clonar e instalar
cd V1
npm run setup

# 2. Configurar .env
# backend/.env - Copia .env.example y llena:
#   - INSTANTDB_APP_ID
#   - INSTANTDB_ADMIN_TOKEN
#   - CLAUDE_API_KEY
#   - JWT_SECRET (genera uno)

# frontend/.env - Copia .env.example y llena:
#   - VITE_API_URL=http://localhost:3000/api
#   - VITE_INSTANTDB_APP_ID

# 3. Iniciar todo
npm run dev

# El backend estará en http://localhost:3000
# El frontend estará en http://localhost:5173
```

## 🔧 Comandos Útiles

### Proyecto Completo
```bash
npm run dev              # Iniciar backend + frontend
npm run setup            # Instalar todas las dependencias
npm run build            # Build de producción
```

### Backend
```bash
cd backend
npm run start:dev        # Desarrollo con hot reload
npm run start:prod       # Producción
npm run build            # Build
npm test                 # Tests
npm run test:e2e         # Tests E2E
```

### Frontend
```bash
cd frontend
npm run dev              # Desarrollo
npm run build            # Build
npm run preview          # Preview del build
```

### n8n
```bash
n8n start                # Iniciar n8n local
# Acceder a http://localhost:5678
```

## 🧪 Test Rápido

### 1. Backend Health Check
```bash
curl http://localhost:3000/api/webhooks/test
```

### 2. Crear Usuario de Prueba
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com",
    "password": "test123",
    "businessName": "Test Business",
    "industry": "technology"
  }'
```

### 3. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com",
    "password": "test123"
  }'

# Guarda el access_token de la respuesta
```

### 4. Obtener Perfil
```bash
curl http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

## 📝 Endpoints Principales

```bash
# Auth
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile

# Content
GET    /api/content/daily/:date
GET    /api/content/range?startDate=&endDate=
POST   /api/content/generate
PUT    /api/content/:id
DELETE /api/content/:id

# Webhooks (n8n)
POST   /api/webhooks/daily-content
POST   /api/webhooks/custom-request
POST   /api/webhooks/content-ready
POST   /api/webhooks/test
```

## 🔑 Variables de Entorno Requeridas

### Backend (.env)
```env
PORT=3000
JWT_SECRET=<genera-uno-seguro>
INSTANTDB_APP_ID=<tu-app-id>
INSTANTDB_ADMIN_TOKEN=<tu-token>
CLAUDE_API_KEY=<sk-ant-api03-...>
N8N_WEBHOOK_SECRET=<secret-compartido>
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000/api
VITE_INSTANTDB_APP_ID=<mismo-que-backend>
```

### n8n (Environment)
```env
BACKEND_URL=http://localhost:3000
WEBHOOK_SECRET=<mismo-que-backend>
```

## 🐛 Troubleshooting Rápido

### Backend no inicia
```bash
# Verifica variables de entorno
cat backend/.env

# Reinstala dependencias
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Frontend no conecta
```bash
# Verifica que el backend esté corriendo
curl http://localhost:3000/api/webhooks/test

# Verifica VITE_API_URL en frontend/.env
cat frontend/.env
```

### n8n no genera contenido
1. Verifica que el workflow esté activo (toggle ON)
2. Revisa las credenciales de Claude API
3. Verifica BACKEND_URL y WEBHOOK_SECRET
4. Ejecuta manualmente el workflow para ver errores

## 📚 Recursos

- [README.md](./README.md) - Documentación completa
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Guía de configuración detallada
- [PROJECT_STATUS.md](./PROJECT_STATUS.md) - Estado del proyecto
- [n8n/README.md](./n8n/README.md) - Docs de workflows

## 🚀 Flujo de Desarrollo

1. **Crear feature branch**
```bash
git checkout -b feature/mi-feature
```

2. **Desarrollar y probar**
```bash
npm run dev
# Hacer cambios
# Probar en navegador
```

3. **Commit**
```bash
git add .
git commit -m "feat: descripción del cambio"
```

4. **Push y PR**
```bash
git push origin feature/mi-feature
# Crear PR en GitHub
```

## 🎯 Checklist Pre-Deploy

- [ ] Todas las variables de entorno configuradas
- [ ] JWT_SECRET es seguro (no "dev-secret")
- [ ] Tests pasan
- [ ] Build exitoso
- [ ] Probado en navegador
- [ ] n8n workflows funcionan
- [ ] Documentación actualizada

## ⚙️ Generar JWT Secret Seguro

```bash
# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# OpenSSL
openssl rand -hex 32

# Python
python -c "import secrets; print(secrets.token_hex(32))"
```

## 📱 Acceso Rápido

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- n8n: http://localhost:5678
- Backend Health: http://localhost:3000/api/webhooks/test

## 🔄 Reset Completo

Si necesitas empezar de cero:

```bash
# Detener todos los servicios
# Ctrl+C en todas las terminales

# Limpiar node_modules
rm -rf node_modules backend/node_modules frontend/node_modules

# Limpiar package-lock
rm package-lock.json backend/package-lock.json frontend/package-lock.json

# Reinstalar todo
npm run setup

# Reconfigurar .env
# backend/.env
# frontend/.env

# Iniciar de nuevo
npm run dev
```

---

**Tip:** Guarda este archivo como referencia rápida durante el desarrollo.
