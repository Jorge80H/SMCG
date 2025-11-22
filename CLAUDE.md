# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Sistema de Generación Automatizada de Contenido para Redes Sociales** - A SaaS platform that automates daily social media content creation for multiple platforms using AI (Claude API), maintaining each business's unique institutional voice.

## Architecture

This is a **full-stack monorepo** with three main components:

- **Backend**: NestJS API (TypeScript) - Handles authentication, content management, and webhooks
- **Frontend**: React + Vite + Tailwind CSS - User interface for content management
- **Automation**: n8n workflows - Content generation automation with Claude API integration

**Database**: InstantDB (cloud-based real-time database)

## Development Commands

### Backend (NestJS)
```bash
cd backend
npm install                 # Install dependencies
npm run start:dev          # Development mode with watch
npm run start:debug        # Debug mode
npm run build              # Production build
npm run start:prod         # Production mode
npm run test               # Unit tests
npm run test:e2e           # End-to-end tests
npm run test:cov           # Test coverage
npm run lint               # ESLint
npm run format             # Prettier formatting
```

### Frontend (React)
```bash
cd frontend
npm install                 # Install dependencies
npm run dev                # Development server (port 5173)
npm run build              # Production build
npm run preview            # Preview production build
npm run lint               # ESLint
```

### Root Level
```bash
npm run dev:backend        # Start backend only
npm run dev:frontend       # Start frontend only
npm run dev                # Start both backend and frontend
```

## Key Technical Details

### Backend Architecture

**Module Structure** (NestJS standard):
- `auth/` - JWT authentication, login/register, Passport JWT strategy
- `content/` - CRUD for social media content, daily/range queries
- `webhooks/` - n8n integration endpoints (daily triggers, custom requests)
- `integrations/instantdb/` - InstantDB client service (global provider)
- `common/` - Shared interfaces and types

**Important Files**:
- [main.ts](backend/src/main.ts) - Application bootstrap with security middleware (Helmet, CORS, rate limiting)
- [app.module.ts](backend/src/app.module.ts) - Root module with ConfigModule setup

**Security Configuration**:
- Global prefix `/api` for all routes
- CORS enabled for frontend (default: `http://localhost:5173`)
- Rate limiting: 100 requests per 15 minutes per IP
- Global ValidationPipe with whitelist and transform enabled
- Helmet for security headers
- JWT authentication with 7-day expiration

**Environment Variables** (backend/.env):
- `PORT` - Server port (default 3000)
- `INSTANTDB_APP_ID` - InstantDB application ID
- `INSTANTDB_ADMIN_TOKEN` - InstantDB admin token
- `JWT_SECRET` - JWT signing secret
- `CLAUDE_API_KEY` - Anthropic Claude API key
- `N8N_WEBHOOK_SECRET` - Shared secret with n8n
- `FRONTEND_URL` - Frontend origin for CORS

### Frontend Architecture

**Tech Stack**:
- React 18 with Vite build tool
- Tailwind CSS for styling
- Zustand for state management
- React Router v6 for routing
- Axios with interceptors for API calls

**Key Components**:
- `components/auth/` - LoginForm, ProtectedRoute
- `components/dashboard/` - Header, ContentCalendar, ContentCard, ContentList
- `services/api.js` - Axios client with JWT interceptor
- `store/useStore.js` - Global state (auth, content)

**Routes**:
- `/` - Login/Register page
- `/dashboard` - Main dashboard (protected)
- `/settings` - Settings page (protected)

### n8n Workflows

Located in `n8n/` directory:
- `daily-content-generation.json` - Automated daily content generation at 6 AM
- `custom-content-request.json` - On-demand content generation

**Workflow Process**:
1. Trigger (cron or webhook)
2. Fetch business data from backend
3. Call Claude API with prompt template
4. Parse JSON response
5. Save to InstantDB via backend webhook

## Data Models (InstantDB)

### Business
```typescript
{
  id: string;
  name: string;
  email: string;
  password: string;  // bcrypt hashed
  logo_url?: string;
  voice_profile: {
    tone: string;
    industry: string;
    values: string[];
    keywords: string[];
    restrictions: string[];
  };
  google_drive_folder_id?: string;
  created_at: Date;
  updated_at: Date;
}
```

### Content
```typescript
{
  id: string;
  business_id: string;
  date: Date;
  type: string;  // 'blog' | 'twitter' | 'instagram' | 'facebook' | 'linkedin'
  platform: string;
  title?: string;
  content: string;
  image_url?: string;
  hashtags?: string[];
  status: 'pending' | 'generated' | 'published' | 'error';
  metadata?: any;
  created_at: Date;
}
```

### MonthlyThemes
```typescript
{
  id: string;
  business_id: string;
  month: string;  // "2024-01"
  themes: Array<{
    week: number;
    topic: string;
    subtopics: string[];
    keywords: string[];
  }>;
  created_at: Date;
}
```

## Important Patterns

### Adding New API Endpoints

1. Create DTO in respective module's `dto/` folder with class-validator decorators
2. Add method to service with business logic
3. Add endpoint to controller with proper guards (`@UseGuards(JwtAuthGuard)`)
4. Update OpenAPI documentation if needed

### Working with InstantDB

The InstantDBService is a global provider. Use it in any service:

```typescript
constructor(private readonly instantDBService: InstantDBService) {}

async someMethod() {
  const data = await this.instantDBService.query(/* query */);
}
```

### Frontend API Calls

Use the centralized `api` service from `services/api.js`. JWT is automatically attached via Axios interceptor.

```javascript
import api from '@/services/api';
const response = await api.get('/content/daily/2024-01-15');
```

## Testing

- Backend uses Jest for unit and E2E tests
- E2E test config: [test/jest-e2e.json](backend/test/jest-e2e.json)
- Test files follow pattern: `*.spec.ts` (unit) and `*.e2e-spec.ts` (E2E)

## Setup Instructions

New developers should follow [SETUP_GUIDE.md](SETUP_GUIDE.md) for complete step-by-step setup including InstantDB schema creation, API keys, and n8n configuration.

Quick start for development:
1. Configure backend/.env and frontend/.env (see .env.example files)
2. Run `npm install` in both backend/ and frontend/
3. Start backend: `cd backend && npm run start:dev`
4. Start frontend: `cd frontend && npm run dev`
5. Setup n8n (see n8n/README.md)

## Common Development Tasks

### Adding a New Social Media Platform

1. Update Content type in `backend/src/common/interfaces/content.interface.ts`
2. Add platform-specific prompt section in n8n workflow
3. Update Claude prompt template in n8n workflow
4. Add UI component in frontend for displaying platform content
5. Update ContentCard component to handle new platform

### Modifying Content Generation Prompt

Edit the Claude API HTTP Request node in `n8n/daily-content-generation.json`. The prompt template is in the request body.

### Changing Authentication Flow

Modify:
- Backend: `backend/src/auth/` module
- Frontend: `frontend/src/components/auth/LoginForm.jsx`
- JWT strategy: `backend/src/auth/jwt.strategy.ts`

## Notes

- **Helmet Import**: Uses older CommonJS style (`const helmet = require('helmet')`) in main.ts due to ESM compatibility
- **Rate Limiting**: Express-rate-limit requires proper typing (`rateLimit` not `* as rateLimit`)
- **InstantDB**: Admin SDK is used in backend, React SDK in frontend
- **n8n URLs**: Backend must be accessible from n8n (use `host.docker.internal` if n8n is in Docker)

## Project Status

Current version: **1.0.0 MVP**
- ✅ Phases 1-3 complete (Backend, Frontend, n8n workflows)
- 🚧 Phase 4 pending: Google Drive integration, Napkin AI, Chat interface
- 🚧 Phase 5 pending: Production deployment

See [PROJECT_STATUS.md](PROJECT_STATUS.md) for detailed status.
