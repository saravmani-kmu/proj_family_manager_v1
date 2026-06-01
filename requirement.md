# Family Manager App — Full Technical Specification

## Project Overview

A Family Manager Web App built with React (Vite) and a Node.js backend.
Families can register, connect members, manage personal and shared to-do lists,
and assign tasks to each other with real-time updates.

---

## Tech Stack

### Web (Frontend)
- React with Vite (TypeScript)
- Language: TypeScript (strict mode)
- Target: Modern browsers (Chrome, Firefox, Safari, Edge)
- Authentication: Google OAuth 2.0 (via `@react-oauth/google`), extensible for Facebook and OTP/SMS in the future
- Routing: React Router v6
- State Management: Zustand
- HTTP Client: Axios
- Realtime: Supabase Realtime client (live task updates only)
- Storage: localStorage / sessionStorage (Custom JWT token persistence)

### Backend (Middle Tier)
- Node.js with Express
- Language: TypeScript
- Validation: Zod
- Auth: Custom JWT authentication (`jsonwebtoken`). Verifies Google ID tokens, extensible to verify Facebook access tokens and OTP codes.
- Push Notifications: Web Push API (via `web-push` npm package)
- Environment: dotenv

### Database & Auth
- Supabase (PostgreSQL) — Used strictly as a database and realtime engine (No Supabase Auth)
- Local mock/stub layer — for local development and E2E testing without Supabase

---

## Architecture Rules (Strict — Never Violate)

1. React web app NEVER calls Supabase directly for data operations
2. React web app ONLY calls the Node.js API for all business logic and authentication
3. Node.js API handles OAuth verification (Google, and future providers) and issues a custom JWT to the frontend
4. Node.js API verifies the custom JWT on every protected request
5. Node.js API is the ONLY service that talks to Supabase DB
6. Supabase client in Node.js is isolated in ONE file: `src/db/supabase.client.ts`
7. All business logic lives in `src/services/` — never in routes
8. Routes are thin — they only call services and return responses
9. A repository layer (`src/repositories/`) sits between services and the DB client
   so the DB can be swapped without touching business logic

---

## Local Development & E2E Testing Without Supabase

### Strategy: Repository Pattern + In-Memory Stubs

The app must be fully runnable locally without any Supabase account or internet
connection. Achieve this via:

```
NODE_ENV=test or USE_MOCK_DB=true
        ↓
Repositories use InMemoryStore instead of Supabase client
        ↓
Full API works identically — no Supabase calls made
```

### Implementation

#### Repository Interface (contracts every repo must implement)

```typescript
// src/repositories/interfaces/ITaskRepository.ts
export interface ITaskRepository {
  findByFamilyId(familyId: string): Promise<Task[]>;
  findByAssignedTo(userId: string): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  create(data: CreateTaskDTO): Promise<Task>;
  update(id: string, data: UpdateTaskDTO): Promise<Task>;
  delete(id: string): Promise<void>;
}
```

#### Two concrete implementations per repository

```
src/repositories/
├── interfaces/
│   ├── ITaskRepository.ts
│   ├── IFamilyRepository.ts
│   └── IUserRepository.ts
├── supabase/                    ← production implementation
│   ├── task.repository.ts
│   ├── family.repository.ts
│   └── user.repository.ts
├── inmemory/                    ← local/test implementation
│   ├── task.repository.ts
│   ├── family.repository.ts
│   ├── user.repository.ts
│   └── store.ts                 ← shared in-memory data store with seed data
└── index.ts                     ← factory: picks implementation based on env
```

#### Repository Factory

```typescript
// src/repositories/index.ts
const useMock = process.env.USE_MOCK_DB === 'true' || process.env.NODE_ENV === 'test';

export const taskRepository: ITaskRepository = useMock
  ? new InMemoryTaskRepository()
  : new SupabaseTaskRepository();
```

#### In-Memory Store with Seed Data

The in-memory store must be pre-seeded with realistic data so the app is
immediately usable for testing:

```typescript
// Seed data must include:
// - 2 families: "Smith Family" and "Johnson Family"
// - 4 users across both families (admin, parent, child roles)
// - 10+ tasks in various states (pending, in_progress, completed)
// - Valid invite codes for each family
// - Valid invite links for each family
```

### Auth Stub for Local Mode

In local/test mode, auth middleware must NOT verify Google or Custom JWT.
Instead it should:
- Accept a special header: `X-Mock-User-Id: <userId>`
- Look up the user from the in-memory store
- Attach to req.user as normal

This allows E2E tests to impersonate any seeded user without real tokens.

### E2E Test Setup

Use a dedicated test script:

```bash
USE_MOCK_DB=true npm run test:e2e
```

E2E tests must cover:
- Register/Login mock → create family → get invite code → second user joins → assign task
- Full task lifecycle: create → assign → update status → complete
- Auth: protected routes reject requests without token (or mock header)

---

## Family Member Join & Invite System

### Overview

Any family member can invite others. Two methods supported simultaneously:
- 6-character alphanumeric invite code (e.g. `FAM7X2`)
- Invite link (e.g. `https://familymanager.app/join?code=FAM7X2`)

### Invite Code Rules
- Generated on family creation automatically
- 6 characters, alphanumeric, uppercase (e.g. `FAM7X2`)
- Never expires (can be regenerated manually by any member)
- Case-insensitive on entry
- One active code per family at a time

### Invite Link Rules
- Format: `https://familymanager.app/join?code=FAM7X2`
- Constructed from the same invite code
- Shareable via WhatsApp, email, or any messaging app
- When opened in a browser, navigates directly to the join page with code pre-filled
- Handled via React Router and URL query parameters

---

## Authentication & User Onboarding Flow

To keep the authentication system extensible for future additions (like Facebook OAuth and OTP/SMS-based logins), the app uses a custom JWT architecture.

### Conceptual Flow

```
[Web App]                                          [Node.js API]
    │                                                    │
    │ ─── 1. Authenticate with Google ────────────────> │ (Verifies Google ID Token)
    │ <── 2. Return Custom JWT + isNewUser Flag ─────── │ (Generates Custom JWT)
    │                                                    │
    │ [If isNewUser === true]                            │
    │ ─── 3. Submit profile details (name, role, etc) -> │ (Updates user profile)
    │                                                    │
    │ ─── 4. Check "Do you have invite code?" ─────────> │
```

### Registration/Login User Flows

#### Flow 1: New User registration with Google OAuth
```
Click "Login/Register with Google"
      ↓
Google Auth pop-up/redirect → Returns ID token to frontend
      ↓
Frontend calls POST /api/auth/google with ID token
      ↓
Backend verifies token:
  - If user exists: returns custom JWT and isNewUser = false
  - If user does not exist: creates a skeleton profile, returns custom JWT and isNewUser = true
      ↓
If isNewUser = true:
  - User redirected to "Complete Profile" page to feed extra details (Full Name, Avatar URL, Role preference)
  - Frontend calls PUT /api/users/profile with details
      ↓
"Do you have an invite code?" page
      ↓
Choose "Create New Family" → Enter family name (e.g. "The Smiths")
      ↓
Family created → Invite code + link generated
      ↓
Share page shown with code + copy button + shareable link
      ↓
Land on Family Dashboard
```

#### Flow 2: Joining User registration with Google OAuth
```
Click invite link from WhatsApp/email → Browser opens to /join?code=FAM7X2
      ↓
Click "Login to Join with Google"
      ↓
Google Auth pop-up/redirect → Returns ID token
      ↓
Frontend calls POST /api/auth/google with ID token
      ↓
If isNewUser = true:
  - User redirected to "Complete Profile" page to feed extra details
  - Frontend calls PUT /api/users/profile
      ↓
Preview shown: "You are joining: The Smiths (3 members)" (Invite code pre-filled from URL)
      ↓
Confirm → User added to family
      ↓
Land on Family Dashboard
```

---

## Full API Specification

### Response Format (Always Consistent)

```typescript
// Success
{ success: true, data: <payload> }

// Error
{ success: false, error: "Human readable message", code: "ERROR_CODE" }
```

### Auth Routes `/api/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/google | No | Verifies Google ID token, finds/creates skeleton user, returns custom JWT + `isNewUser` flag |
| POST | /api/auth/facebook | No | *(Future Extensibility)* Verifies Facebook token, returns custom JWT + `isNewUser` flag |
| POST | /api/auth/otp/send | No | *(Future Extensibility)* Sends OTP code to mobile number |
| POST | /api/auth/otp/verify | No | *(Future Extensibility)* Verifies OTP code, returns custom JWT + `isNewUser` flag |
| GET | /api/auth/me | Yes | Get current user profile and registration status |
| PUT | /api/auth/push-token | Yes | Save Web Push subscription object |

### Family Routes `/api/family`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/family | Yes | Create new family |
| GET | /api/family | Yes | Get my family + members |
| GET | /api/family/members | Yes | List all family members |
| GET | /api/family/invite | Yes | Get invite code + invite link |
| POST | /api/family/invite/regenerate | Yes | Generate new invite code |
| POST | /api/family/join | Yes | Join family via invite code |

### Task Routes `/api/tasks`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/tasks | Yes | All tasks for my family |
| GET | /api/tasks/mine | Yes | Tasks assigned to me |
| POST | /api/tasks | Yes | Create task |
| GET | /api/tasks/:id | Yes | Get single task |
| PUT | /api/tasks/:id | Yes | Update task |
| DELETE | /api/tasks/:id | Yes | Delete task |
| PATCH | /api/tasks/:id/assign | Yes | Assign task to family member |
| PATCH | /api/tasks/:id/status | Yes | Update task status |

### User Routes `/api/users`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/users/profile | Yes | Get my profile |
| PUT | /api/users/profile | Yes | Update profile details (used to complete registration and feed extra details) |

### Health Check

```
GET /health   → { status: "ok", mode: "production" | "mock" }   (no auth)
```

---

## Database Schema

### Supabase SQL (file: supabase/schema.sql)

Note: We do not reference `auth.users` from Supabase Auth. All tables stand alone inside the public schema.

```sql
-- Families
CREATE TABLE families (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  created_by UUID, -- References user_profiles(id) set later, or nullable initially
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User profiles (independent of Supabase auth.users)
CREATE TABLE user_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT, -- Nullable initially (supplied during Complete Profile step)
  avatar_url TEXT,
  role TEXT CHECK (role IN ('admin', 'parent', 'child')) DEFAULT 'parent',
  
  -- Extensible Auth Provider Identifiers
  google_id TEXT UNIQUE,
  facebook_id TEXT UNIQUE,
  phone_number TEXT UNIQUE, -- Used for future OTP auth
  
  family_id UUID REFERENCES families(id),
  web_push_subscription JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key constraint to families now that user_profiles table is defined
ALTER TABLE families ADD CONSTRAINT fk_families_created_by 
  FOREIGN KEY (created_by) REFERENCES user_profiles(id);

-- Tasks
CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  family_id UUID REFERENCES families(id) NOT NULL,
  created_by UUID REFERENCES user_profiles(id) NOT NULL,
  assigned_to UUID REFERENCES user_profiles(id),
  status TEXT CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled'))
    DEFAULT 'pending',
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  due_date TIMESTAMPTZ,
  is_personal BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_families_updated_at
  BEFORE UPDATE ON families
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

## Key Implementation Details

### Node.js API

- TypeScript strict mode throughout
- ES Modules (`"type": "module"` in package.json)
- Custom JWT auth: Generated using `jsonwebtoken` library. Signs a payload containing `{ userId, email, familyId }`.
- Authentication validation via custom `auth.middleware.ts`:
  - Reads `Authorization: Bearer <token>`
  - Decodes and verifies custom JWT
  - Attaches user object to `req.user`
- In local/test mode: auth reads `X-Mock-User-Id` header instead of JWT
- Zod schemas for all request body validation
- Global error handler as last middleware
- CORS enabled for all origins in development
- `USE_MOCK_DB=true` switches entire DB layer to in-memory

### React Web App

- TypeScript strict mode throughout
- Google login initialization: App is wrapped with `<GoogleOAuthProvider clientId="...">` from `@react-oauth/google`.
- `api.service.ts` — Axios instance pointing to Node.js API base URL
- Automatically attaches custom `Bearer <token>` from Zustand auth store to every request
- In local dev: can set a `VITE_MOCK_USER_ID` env var to skip real auth
- After Google login: sends Google authorization payload to backend, receives custom JWT, and stores it in Zustand (runtime) + localStorage (persistent)
- Onboarding controller: Reads the `isNewUser` flag or checks missing profile fields in the returned profile object to route the user to `/complete-profile` if registration isn't finalized.
- Routing: unauthenticated → `/login`, authenticated → app pages
- Main navigation sidebar/header tabs: Tasks | Family | Profile
- Supabase Realtime subscription in `taskStore.ts` for live task updates
- Invite link handling via React Router: `/join?code=FAM7X2` route pre-fills join form

### Invite Code Generation Logic

```typescript
// Must live in a shared utility: src/utils/inviteCode.ts (API side)
export const generateInviteCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no confusing chars (0,O,1,I)
  return Array.from({ length: 6 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
};

export const buildInviteLink = (code: string): string =>
  `https://familymanager.app/join?code=${code}`;
```

---

## Environment Variables

### family-manager-api/.env.example
```
PORT=3000
NODE_ENV=development
USE_MOCK_DB=false
JWT_SECRET=your_custom_jwt_signing_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
```

### family-manager-api/.env.local (for local dev — no Supabase needed)
```
PORT=3000
NODE_ENV=development
USE_MOCK_DB=true
JWT_SECRET=local_development_jwt_secret
```

### family-manager-web/.env.example
```
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
```

### family-manager-web/.env.local (for local dev — no Supabase auth)
```
VITE_API_URL=http://localhost:3000
VITE_MOCK_USER_ID=user-1
```

---

## What to Build

Please implement the following in order:

1. **Node.js API** — full implementation including:
   - Google ID Token validation service
   - Custom JWT generation and verification middleware
   - Repository interfaces + both implementations (Supabase + InMemory)
   - Repository factory based on `USE_MOCK_DB`
   - In-memory store with realistic seed data
   - Auth middleware (custom JWT verification mode + mock header mode)
   - All services with full business logic
   - All routes (including provider endpoints)
   - Zod validation schemas
   - E2E tests using the in-memory mode

2. **React Web App** — full implementation including:
   - Vite + React + TypeScript project setup
   - Google Authentication integration (`@react-oauth/google`)
   - Axios API service with custom auth header injection
   - Zustand stores (auth, family, tasks)
   - React Router v6 routing structure
   - All pages (Login, Complete Profile, Family Dashboard, Tasks, Profile, Join)
   - Invite flow (copy code, copy link, join via code, URL query param handling)
   - Realtime task subscription
   - Reusable components

3. **Supabase schema** — `supabase/schema.sql`

4. **README.md** for both projects covering:
   - Local dev setup (zero Supabase, USE_MOCK_DB=true)
   - Supabase production setup
   - How to run E2E tests
   - How the invite system works

---

## Important Notes

- TypeScript strict mode — no `any` types unless absolutely unavoidable
- No paid services or APIs used anywhere
- The app must run 100% locally with `USE_MOCK_DB=true` and no internet
- E2E tests must pass without any credentials
- Every file must have a top comment explaining its purpose
- Custom JWT authentication is strictly required (do not use third-party auth services on the server apart from Google's verifier sdk)
- The invite code join flow is a critical user journey — implement it completely