# Family Manager — Technical Documentation

## Overview

A React web application for family task management. Currently frontend-only with mock data. Backend (Node.js + Supabase) is planned for a future version.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite |
| Language | TypeScript (strict) |
| Routing | React Router v6 |
| State | Zustand (with localStorage persistence for auth) |
| Styling | Inline React styles + CSS variables (`index.css`) |
| Fonts | Google Fonts — Playfair Display, DM Sans, Caveat |
| HTTP | Axios (installed, unused until backend is wired) |
| Mock data | In-memory, defined in `src/data/mockData.ts` |

---

## Project Structure

```
family-manager-web/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── package.json
│
└── src/
    ├── main.tsx              # React entry point
    ├── App.tsx               # Router and route definitions
    ├── index.css             # CSS variables, global resets, animations, Google Fonts import
    ├── App.css               # Unused (Vite scaffold leftover)
    │
    ├── types/
    │   └── index.ts          # All shared TypeScript interfaces and enums
    │
    ├── data/
    │   └── mockData.ts       # Seed data: users, families, task lists, tasks
    │
    ├── stores/
    │   ├── authStore.ts      # Auth state (user, token, login, logout, profile update)
    │   ├── familyStore.ts    # Family + members state (load, join, create, invite code)
    │   ├── taskStore.ts      # Task CRUD (create, update, delete, status, assign)
    │   └── taskListStore.ts  # Task list CRUD (create, rename, delete)
    │
    ├── components/
    │   ├── Layout.tsx        # App shell: sidebar + <Outlet>
    │   ├── Sidebar.tsx       # Navigation sidebar with user info and sign-out
    │   ├── ProtectedRoute.tsx# Redirects unauthenticated or incomplete-profile users
    │   ├── TaskCard.tsx      # Single task card (status, priority stripe, list badge, quick actions)
    │   └── TaskModal.tsx     # Create/edit task modal (title, description, assignee, list, priority, due date)
    │
    └── pages/
        ├── LoginPage.tsx         # Mock Google OAuth login + user picker
        ├── CompleteProfilePage.tsx # Name + role selection for new users
        ├── DashboardPage.tsx     # Stats, my tasks, family activity, member progress
        ├── TasksPage.tsx         # Full task board with list sidebar + filters
        ├── FamilyPage.tsx        # Members tab + Invite & Share tab
        ├── ProfilePage.tsx       # User profile view and edit
        └── JoinFamilyPage.tsx    # Join family via invite code or link
```

---

## Data Model

### Types (`src/types/index.ts`)

```typescript
UserRole       = 'admin' | 'parent' | 'child'
TaskStatus     = 'pending' | 'in_progress' | 'completed' | 'cancelled'
TaskPriority   = 'low' | 'medium' | 'high'

User           { id, email, fullName, avatarUrl, role, familyId, googleId, createdAt }
Family         { id, name, inviteCode, createdBy, members: User[], createdAt }
TaskList       { id, name, familyId, color, icon, createdBy, createdAt }
Task           { id, title, description, familyId, listId, createdBy, assignedTo,
                 status, priority, dueDate, isPersonal, createdAt, updatedAt }
CreateTaskInput { title, description, assignedTo, listId, priority, dueDate, isPersonal }
```

### Mock Seed Data (`src/data/mockData.ts`)

| Entity | Count | Details |
|---|---|---|
| Users | 3 (family-1) + 1 (family-2) | Archana (admin), Saravana (parent), Jaishnavi (child) |
| Families | 2 | "Our Family" (FAM7X2), "The Johnson Family" (JHN4K9) |
| Task Lists | 4 | Internet & Bills, Home & Chores, School & Kids, Weekend Plans |
| Tasks | 12 | Mixed statuses, priorities, assignees, due dates |

---

## State Management (Zustand stores)

### `authStore`
- Persisted to `localStorage` via Zustand `persist` middleware
- `mockLogin(userId)` — sets user + fake JWT token
- `logout()` — clears all auth state
- `updateProfile(data)` — partial update to user object
- `completeProfile()` — marks `isProfileComplete = true`

### `familyStore`
- `loadFamily(familyId)` — populates from `MOCK_FAMILIES`
- `joinFamily(code, userId)` — matches invite code, adds user to members
- `createFamily(name, userId)` — creates new family with generated invite code
- `regenerateInviteCode()` — replaces current code with a new random 6-char code

### `taskStore`
- `loadTasks(familyId)` — filters `MOCK_TASKS` by family
- `createTask(input, familyId, userId)` — adds new task to head of list
- `updateTask(id, data)` — partial update
- `updateStatus(id, status)` — shortcut for status changes
- `assignTask(id, userId)` — shortcut for assignee changes
- `deleteTask(id)` — removes from store
- `getMyTasks(userId)` — returns tasks where `assignedTo === userId`

### `taskListStore`
- `loadLists(familyId)` — filters `MOCK_TASK_LISTS` by family
- `createList(name, color, icon, familyId, userId)` — adds new list
- `updateList(id, data)` — rename / recolor
- `deleteList(id)` — removes list (tasks remain, their `listId` becomes stale)

---

## Routing

```
/login                → LoginPage (public)
/complete-profile     → CompleteProfilePage (public)
/join?code=XXXXXX     → JoinFamilyPage (public, code pre-filled from query param)

<ProtectedRoute>       requires isAuthenticated + isProfileComplete
  /dashboard          → DashboardPage
  /tasks              → TasksPage
  /family             → FamilyPage (?tab=members | ?tab=invite)
  /profile            → ProfilePage

/* → redirect to /login
```

---

## Design System

All tokens are CSS variables in `src/index.css`:

| Variable | Value | Usage |
|---|---|---|
| `--cream` | `#FBF7F0` | Page background |
| `--forest` | `#1C2B1C` | Sidebar, active states |
| `--terracotta` | `#C4622D` | Primary CTA buttons, accents |
| `--amber` | `#E8A53A` | Pending status, warnings |
| `--sage` | `#7A9B76` | Progress bars, success tones |
| `--ink` | `#2C1A0E` | Primary text |
| `--surface-raised` | `#FFFFFF` | Cards, modals |

Fonts loaded via Google Fonts:
- `Playfair Display` — headings (`h1`/`h2`/`h3`)
- `DM Sans` — body text
- `Caveat` — handwriting accent labels (role tags, personal badges)

---

## Authentication (Mock Mode)

Real Google OAuth is not active. The login page simulates it:

1. User clicks "Continue with Google" or picks a user card
2. `authStore.mockLogin(userId)` is called
3. Stores `user` object + `token: 'mock-jwt-token-{userId}'` to Zustand + localStorage
4. `ProtectedRoute` checks `isAuthenticated && isProfileComplete`

**To reset session:** Open browser DevTools → Application → localStorage → delete `auth-store`

---

## Invite System

- Invite codes are 6-char alphanumeric (e.g. `FAM7X2`)
- Invite link format: `https://familymanager.app/join?code=FAM7X2`
- `/join?code=FAM7X2` pre-fills the code input and shows a family preview
- `regenerateInviteCode()` in familyStore creates a new random code (mock, in-memory only)

---

## Future: Backend Integration Plan

When the Node.js API is built, the following changes are needed in the frontend:

1. Replace all `mockLogin` calls with real `POST /api/auth/google` calls using `@react-oauth/google`
2. Replace Zustand store `load*` methods with Axios calls to the API
3. Set `VITE_API_URL` env var and wire `api.service.ts` (Axios instance with Bearer token injection)
4. Add Supabase Realtime subscription in `taskStore` for live task updates
5. Remove `src/data/mockData.ts` — seed data moves to the backend in-memory store

---

## Running the Project

```bash
cd family-manager-web
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
npx tsc --noEmit   # type check
```

No environment variables required for the current mock-only version.
