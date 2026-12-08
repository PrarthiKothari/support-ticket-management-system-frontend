# Support Ticket Management System (Frontend)

A Next.js App Router frontend for managing support tickets with role-based workflows for **Users** and **Administrators**, connected to a NestJS + PostgreSQL (TypeORM) backend using HTTP-only session cookies and OpenAPI-generated TypeScript types.

---
## Table of Contents

- [Features & Routes](#features--routes)
- [Technology Choices](#technology-choices)
- [Project Structure](#project-structure)
- [Setup & Running from Scratch](#setup--running-from-scratch)
- [Environment Variables](#environment-variables)
- [Future Enhancements](#future-enhancements)
- [AI Assistance Disclosure](#ai-assistance-disclosure)
---

## Features & Routes

- **Landing Page (`/`)**: Public entry page with overview highlights and navigation to Sign In and Register.
- **Registration (`/register`)**: Creates a `USER` account (`name`, `email`, `password`) with client-side `confirmPassword` validation, password visibility toggle, and backend validation feedback.
- **Login (`/login`)**: Authenticates users via HTTP-only session cookies and redirects by role (`/dashboard` for `USER`, `/admin` for `ADMIN`).
- **User Dashboard (`/dashboard`)**:
  - View ticket counts (`Total`, `Open`, `In Progress`, `Resolved`).
  - Create new tickets (`title`, `description`, `priority`: `Low` | `Medium` | `High`, defaulting to status `Open`).
  - Open ticket details (`title`, `description`, status, priority, creator name, timestamps).
  - Edit or submit deletion requests (with optional reason) for `Open` tickets; editing and deletion requests are disabled once a ticket moves to `In Progress` or `Resolved`.
  - Search by title, filter by status and priority, sort by columns/dropdown, and paginate results.
- **Admin Console (`/admin`)**:
  - View system-wide ticket counts and all active tickets across users with creator names.
  - Update ticket status (`Open`, `In Progress`, `Resolved`).
  - Filter by pending **Deletion Requests**, view deletion reasons, and delete requested tickets.
  - Ticket content (`title`, `description`, `priority`) remains read-only for admins.
- **Global UI**: Responsive single-table layout, light/dark theme toggle (`next-themes`), and dismissible `sonner` toast notifications with status icons.

---

## Technology Choices

| Area | Choice | Purpose |
| --- | --- | --- |
| Framework | **Next.js `16.5.0`** (App Router, Turbopack, React Compiler, `cacheComponents`) | File-based routing, fast local bundling, automatic memoization |
| Language & UI | **React `19.3.1`**, **TypeScript `^5`** (`strict: true`) | Type-safe UI components and hooks |
| Component Library | **shadcn/ui** (`radix-luma` style, `mist` palette) + **`radix-ui`** | Accessible dialogs, selects, tables, inputs, cards, and badges |
| Styling & Icons | **Tailwind CSS `4.3.3`**, **`lucide-react`**, **`next-themes`** | Responsive utility styling, crisp icons, and light/dark mode support |
| API Integration | **`openapi-fetch`** + **`openapi-typescript`** | End-to-end typed REST client generated from the backend OpenAPI spec with `credentials: "include"` |
| Linting | **ESLint `^10`** + `eslint-config-next` | React 19 hooks, Next.js core-web-vitals, and TypeScript rules |

---

## Project Structure

```text
src/
├── app/
│   ├── admin/page.tsx          # Admin Console route (/admin)
│   ├── dashboard/page.tsx      # User Dashboard route (/dashboard)
│   ├── login/page.tsx          # Sign In route (/login)
│   ├── register/page.tsx       # Registration route (/register)
│   ├── layout.tsx              # Root layout, theme provider, navbar, backdrop, toaster
│   ├── page.tsx                # Landing page (/)
│   └── globals.css             # Tailwind v4 and shadcn theme tokens
├── components/
│   ├── auth/                   # AuthShell, LoginForm, RegisterForm, PasswordInput
│   ├── dashboard/              # UserDashboard and AdminDashboard
│   ├── layout/                 # Navbar and ThemeToggle
│   ├── tickets/                # TicketForm, dialogs, toolbar, pagination, badges, summary cards
│   ├── ui/                     # shadcn/ui primitives
│   └── theme-provider.tsx      # next-themes wrapper
├── hooks/
│   └── use-current-user.ts     # External-store subscription for current user display profile
├── lib/
│   ├── api/
│   │   ├── client.ts           # openapi-fetch client configured with credentials: "include"
│   │   ├── error.ts            # NestJS error parser and 401 session cleanup
│   │   └── schema.d.ts         # Auto-generated OpenAPI TypeScript types
│   ├── validators/             # Client-side form validation for auth and tickets
│   ├── auth-session.ts         # Public user display profile storage helpers
│   ├── format.ts               # Date/time formatting helpers
│   └── utils.ts                # Class name utility re-export
├── services/
│   ├── auth.service.ts         # /auth/register, /auth/login, /auth/logout
│   └── ticket.service.ts       # /tickets endpoints (user, admin, status, delete requests)
└── types/
    ├── auth.ts                 # User and Auth DTO interfaces
    └── ticket.ts               # Ticket, DTO, query, and count interfaces
```

---

## Setup & Running from Scratch

The frontend runs on **`http://localhost:3001`** and expects the backend API to run on **`http://localhost:3000`**.

### 1. Prerequisites

- **Node.js** `20+` and **npm**
- **PostgreSQL** running locally (or accessible via your backend configuration)
- The **Support Ticket Management System Backend** (NestJS + TypeORM) ([GitHub Link](https://github.com/PrarthiKothari/support-ticket-management-system))

### 2. Start the Backend & Database First

1.  In your backend repository, configure the `.env` file with the PostgreSQL connection and session/cookie settings. Set `FRONTEND_URL` to `http://localhost:3001` (or your frontend deployment URL) and ensure CORS is configured with `credentials: true`.
2. Run your backend database setup/migrations and seed script for initial `ADMIN` / `USER` accounts.
3. Start the backend server so it listens on **`http://localhost:3000`** (with Swagger/OpenAPI JSON served at `http://localhost:3000/api/docs/json`).

### 3. Install & Configure the Frontend

```bash
# 1. Navigate to the frontend directory
cd support-ticket-management-system-frontend

# 2. Install dependencies
npm install

# 3. Create your local environment file from the example template
cp .env.example .env
# (On Windows PowerShell: Copy-Item .env.example .env)
```

Verify `.env` contains:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 4. (Optional) Regenerate OpenAPI Types

If the backend OpenAPI schema changes while the backend is running on port `3000`:

```bash
npm run generate:api
```

### 5. Run the Frontend Application

**Development mode (port `3001`):**

```bash
npm run dev
```

Open **[http://localhost:3001](http://localhost:3001)** in your browser:
- Register a new standard user at `/register` (automatically signs in and redirects to `/dashboard`).
- Sign in with an `ADMIN` account at `/login` to access `/admin`.

---

## Environment Variables

See [`.env.example`](.env.example):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:3000` | Base URL of the NestJS backend API |

---

## Future Enhancements

- **User profile management:** A dedicated `/auth/me` endpoint could be introduced to keep user profile and role information up to date without relying on locally cached data.
- **Deletion request management:** Future API improvements could support server-side search, filtering, sorting, and pagination for deletion requests.
- **Creator information:** Ticket API responses could include user details to simplify creator name lookup and reduce additional API calls.
- **Account management:** Password reset, email verification, and self-service admin registration could be added in future iterations.
- **Automated testing:** Unit and end-to-end testing could be introduced to improve reliability and simplify future maintenance.

---

## AI Assistance Disclosure
- The application's requirements, business logic, and core workflows were defined independently, with AI tools used to support parts of the frontend development workflow, including initial implementation, UI scaffolding, documentation, and repetitive development tasks.
- The development process also involved manual reviewing and refining implementations, integrating frontend components with backend APIs, validating application behavior, resolving issues, and ensuring consistency with the project's requirements.

---
## Author

**Prarthi Kothari**

- **GitHub:** [github.com/PrarthiKothari](https://github.com/PrarthiKothari)
- **LinkedIn:** [LinkedIn Profile](https://www.linkedin.com/in/prarthi-kothari28/)
