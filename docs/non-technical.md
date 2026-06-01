# Family Manager — User Guide

## What Is This App?

Family Manager (FamilyHub) is a shared to-do and task management app designed for families. Instead of scattered WhatsApp reminders or sticky notes on the fridge, every family member gets one shared space where tasks can be created, assigned, and tracked — all in real time.

Think of it as a family noticeboard that everyone carries in their pocket.

---

## Who Is It For?

- **Parents** who want to assign chores, school tasks, or errands to their children or partner
- **Families** who want to see at a glance who is doing what this week
- **Anyone** who wants a shared task board for their household

---

## Key Features

### 1. Shared Task Board
Every family member sees the same task board. Create a task once and everyone knows about it immediately.

### 2. Assign Tasks to People
When creating a task you can assign it to a specific family member — Archana, Saravana, or Jaishnavi. They will see it highlighted under "My Tasks" on their dashboard.

### 3. Task Lists (Like Categories)
You can organise tasks into named lists:
- **Internet & Bills** — broadband renewal, electricity bill, etc.
- **Home & Chores** — cleaning, gardening, repairs
- **School & Kids** — homework, school events, appointments
- **Weekend Plans** — family outings, BBQs, social events

You can create your own lists too. Each list gets its own colour and emoji icon.

### 4. Task Priorities
Every task has a priority level:
- **↑ High** — needs to be done urgently
- **→ Medium** — normal priority
- **↓ Low** — nice to do when there is time

### 5. Task Status
Track where each task stands:
- **Pending** — not started yet
- **In Progress** — someone is working on it
- **Done** — completed ✓
- **Cancelled** — no longer needed

You can mark a task done with one click directly on the task card.

### 6. Due Dates
Set a due date on any task. Overdue tasks automatically show a ⚠ warning so nothing gets forgotten.

### 7. Personal Tasks
Some tasks are just for you — a personal reading goal, a private appointment. Mark a task as "Personal" and it won't be visible to the rest of the family.

### 8. Family Invite System
To add a new family member:
1. Go to the **Family** page → **Invite & Share** tab
2. Share the 6-character code (e.g. `FAM7X2`) or copy the shareable link
3. The new member opens the link, signs in, and they are instantly added
4. The code never expires and can be regenerated at any time

---

## Pages at a Glance

| Page | What you do there |
|---|---|
| **Dashboard** | See your personal tasks, recent family activity, and member progress at a glance |
| **Tasks** | Browse all tasks filtered by list, status, or priority. Create and edit tasks |
| **Family** | View all members and their task progress. Share the invite code/link |
| **Profile** | Update your name and role. See your personal task summary |
| **Join** | Enter an invite code to join an existing family workspace |

---

## How to Use — Quick Start

### Sign in
1. Open the app and click **Continue with Google** (mock mode — no real Google account needed during development)
2. Or pick any family member card to sign in as that person

### Create a task
1. Go to **Tasks** in the sidebar
2. Click **+ New Task** (top right)
3. Fill in the title, description (optional), who to assign it to, which list it belongs to, priority and due date
4. Click **Create Task**

### Organise by list
1. On the Tasks page, the left sidebar shows all your lists
2. Click a list name to see only that list's tasks
3. Click **+** at the top of the sidebar to create a new list
4. Hover a list name to see rename (✎) and delete (✕) options

### Invite a family member
1. Go to **Family** → **Invite & Share**
2. Copy the 6-character code or the full link
3. Send it via WhatsApp, email, or any messaging app
4. The new member clicks the link and joins instantly

### Mark a task done
- On any task card, click the **✓ Mark done** button
- To undo it, click **↺ Reopen**
- Or open the task and change the status from the dropdown

---

## The Family Setup (Demo Data)

The app comes pre-loaded with a demo family so you can explore straight away:

| Member | Role | Email |
|---|---|---|
| Archana | Admin | archana@gmail.com |
| Saravana | Parent | saravana@gmail.com |
| Jaishnavi | Child | jaishnavi@gmail.com |

**Invite code:** `FAM7X2`

Pre-loaded tasks cover groceries, school projects, home repairs, bills, and weekend plans — spread across all four task lists.

---

## Frequently Asked Questions

**Can I use this on my phone?**
The app works in any modern browser. A mobile-optimised layout is planned for a future version.

**Does it update in real time when someone else changes a task?**
Not yet in the current version — a page refresh picks up all changes. Real-time sync is planned for the backend version.

**What happens if I delete a task list?**
The list is removed from the sidebar. Tasks that were in that list remain but will appear under "No List" instead.

**Can a child create tasks?**
Yes. Any signed-in member can create, assign, and update tasks regardless of their role. Role-based permissions are planned for a future version.

**Is my data saved permanently?**
Currently the app runs with mock data — nothing is saved to a database. When you refresh the page any new tasks or changes may be lost (login state persists via the browser's localStorage). A real database is planned for the next version.

---

## Planned Features (Next Version)

- Real Google sign-in
- Backend API + database (Supabase / PostgreSQL)
- Mobile-responsive layout
- Real-time task updates when a family member makes a change
- Push notifications for new task assignments
- Role-based permissions (admins can restrict what children can do)
- Task comments and attachments
- Recurring tasks (e.g. "Take out bins every Monday")
