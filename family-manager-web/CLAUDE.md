# Family Manager Web — Claude Context

## What this project is
React + Vite + TypeScript frontend for a family task management app. **Mock data only — no backend yet.** The backend (Node.js + Supabase) is a future phase.

## Run it
```bash
cd family-manager-web
npm install
npm run dev        # http://localhost:5173
npx tsc --noEmit   # type check (should always be zero errors)
```

## Key files

| File | Purpose |
|---|---|
| `src/types/index.ts` | All shared types: User, Family, Task, TaskList, CreateTaskInput |
| `src/data/mockData.ts` | Seed data — users, families, task lists, 12 tasks |
| `src/stores/authStore.ts` | Auth state, persisted to localStorage |
| `src/stores/taskStore.ts` | Task CRUD |
| `src/stores/taskListStore.ts` | Task list CRUD |
| `src/stores/familyStore.ts` | Family + members, invite code |
| `src/index.css` | CSS variables (design tokens), Google Fonts, animations |
| `src/App.tsx` | Route definitions |

## Mock users (family-1)
- `user-1` Archana — admin
- `user-2` Saravana — parent
- `user-3` Jaishnavi — child
- Invite code: `FAM7X2`

## Mock task lists
- `list-1` Internet & Bills 💻
- `list-2` Home & Chores 🏠
- `list-3` School & Kids 📚
- `list-4` Weekend Plans 🎉

## Design tokens (CSS variables)
```
--cream          #FBF7F0   page background
--forest         #1C2B1C   sidebar, active nav
--terracotta     #C4622D   primary buttons
--amber          #E8A53A   pending / warning
--sage           #7A9B76   progress / success
--ink            #2C1A0E   primary text
--surface-raised #FFFFFF   cards, modals
```
Fonts: Playfair Display (headings) · DM Sans (body) · Caveat (accent labels)

## Spending Tracker
- `src/stores/expenseStore.ts` — add, soft-delete, restore, filter by month
- `src/pages/SpendingPage.tsx` — full page: month navigator, 4 stat cards, category breakdown, member breakdown, expense list
- `src/data/mockData.ts` → `MOCK_EXPENSES` — 20 pre-seeded expenses (June + May 2026)
- Soft delete: sets `deletedAt` timestamp. Never removes from store. Restore clears `deletedAt`.
- Categories: food · utilities · transport · education · health · entertainment · shopping · other
- Month key format: `'YYYY-MM'` (derived from expense date on creation)

## Routing
```
/login               public
/spending            protected
/complete-profile    public
/join?code=XXXXXX    public
/dashboard           protected
/tasks               protected
/family              protected
/profile             protected
```
`ProtectedRoute` requires `isAuthenticated && isProfileComplete` from authStore.

## Conventions
- All styles are inline `React.CSSProperties` objects at the bottom of each file — no CSS modules or Tailwind
- No `any` types
- Stores use Zustand; auth store uses `persist` middleware
- `mockLogin(userId)` in authStore simulates Google OAuth
- Tasks carry `listId?: string` and `assignedTo?: string` (both optional)
- To reset session: delete `auth-store` key from localStorage

## Do not
- Add backend calls — all data comes from `mockData.ts` via Zustand stores
- Install new dependencies without checking existing ones first
- Use `any` types
- Import from `../stores/groupStore` — group feature was rolled back and that file was deleted
