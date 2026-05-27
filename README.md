# NexusApp — Angular-Style Enterprise SPA

A full-stack SPA demonstrating Angular 12+ architecture patterns with a Node.js/Express backend.

---

## Architecture Overview

```
angular-spa/
├── backend/
│   ├── server.js          ← Express REST API (Node.js)
│   └── package.json
└── frontend/
    ├── index.html         ← Angular-style SPA (vanilla TypeScript patterns)
    └── types.ts           ← TypeScript interface declarations
```

### Angular Module Equivalents

| Angular Concept         | Implementation                          |
|-------------------------|-----------------------------------------|
| `AppModule`             | `bootstrap()` function                  |
| `RouterModule`          | `Router` service                        |
| `HttpClientModule`      | `HttpClient` service                    |
| `Injectable Service`    | `AuthService`, `UserService`, etc.      |
| `NgRx Store`            | `AppState` shared object                |
| `Route Guard`           | JWT check + auto-login on bootstrap     |
| `Component`             | `UIService.render*()` methods           |
| `Pipe`                  | `escHtml()`, `UserService.getInitials()`|

---

## Features

### 1. Login Page
- User ID, Password, Role selector (Admin / General User)
- JWT authentication via Node.js backend
- **Async delay parameter** — simulate slow APIs (0–5000ms)
- Quick-fill credential chips for demo
- Error handling with inline messages

### 2. Dashboard (Logged-in Page)
- **Profile card** — user details from API (`GET /api/me`)
- **Stats cards** — record counts by status
- **Records table** — role-based data:
  - Admin → all 8 records
  - General User → own records + public records only
- Search + status filter
- **Async indicator** — shows loading state with spinner, then success tick
- **Parallel API calls** — profile and records fetched simultaneously with `Promise.all()`
- Live delay slider — adjust simulated API delay and reload

### 3. Admin Panel (Admin role only)
- Full user management table
- **Create user** — modal form with validation
- **Edit user** — pre-populated modal
- **Delete user** — confirmation modal
- **Toggle active/inactive** — one-click status change
- Async delay slider per operation
- Cannot delete or demote your own account (safety guard)

---

## Quick Start

### Backend

```bash
cd backend
npm install
npm start
# Server runs at http://localhost:3000
```

### Frontend

Open `frontend/index.html` directly in a browser, or serve it:

```bash
# Python
python3 -m http.server 8080 --directory frontend

# Node.js
npx serve frontend
```

Then open `http://localhost:8080`.

---

## API Reference

### Authentication

| Method | Endpoint            | Body / Params              | Auth |
|--------|---------------------|----------------------------|------|
| POST   | `/api/auth/login`   | `{userId, password, delay}`| No   |
| POST   | `/api/auth/logout`  | —                          | JWT  |
| GET    | `/api/me`           | `?delay=<ms>`              | JWT  |

### Records

| Method | Endpoint       | Params        | Auth |
|--------|----------------|---------------|------|
| GET    | `/api/records` | `?delay=<ms>` | JWT  |

### Admin: User Management

| Method | Endpoint                        | Notes                    | Auth        |
|--------|---------------------------------|--------------------------|-------------|
| GET    | `/api/admin/users`              | `?delay=<ms>`            | JWT + Admin |
| POST   | `/api/admin/users`              | Create user              | JWT + Admin |
| PUT    | `/api/admin/users/:id`          | Update user              | JWT + Admin |
| DELETE | `/api/admin/users/:id`          | Delete user              | JWT + Admin |
| PATCH  | `/api/admin/users/:id/toggle`   | Toggle active status     | JWT + Admin |

---

## Demo Credentials

| User ID  | Password   | Role         |
|----------|------------|--------------|
| `admin`  | `admin123` | Admin        |
| `jdoe`   | `pass123`  | General User |
| `asmith` | `pass123`  | General User |

---

## Async Processing Showcase

Every API call accepts a `delay` parameter (milliseconds). The UI demonstrates:

1. **Spinner** appears immediately on API call
2. **Parallel fetching** — profile + records fetched with `Promise.all()`
3. **Completion tick** — spinner replaced with success message + elapsed time
4. **Toast notification** — confirms async operation completed

Set the delay slider to 1000–3000ms and reload to see the full async flow.

---

## Migrating to Full Angular 12+

To convert to a proper Angular project:

```bash
npm install -g @angular/cli
ng new nexus-app --routing --style=scss
cd nexus-app

# Generate modules
ng generate module auth
ng generate module dashboard  
ng generate module admin
ng generate module shared

# Generate services
ng generate service auth/auth
ng generate service user/user
ng generate service records/records
ng generate service admin/admin

# Generate components
ng generate component auth/login
ng generate component dashboard/dashboard
ng generate component admin/user-management
ng generate component shared/navbar
```

Then move the TypeScript types from `types.ts` into `src/app/models/`.

---

## Tech Stack

- **Frontend**: Vanilla TypeScript patterns (Angular-equivalent architecture)
- **Backend**: Node.js + Express 4
- **Auth**: JWT (jsonwebtoken) + bcryptjs
- **Storage**: In-memory (drop-in replaceable with MongoDB/DynamoDB)
- **Styling**: Custom CSS design system (dark theme)
