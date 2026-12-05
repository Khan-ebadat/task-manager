# TaskFlow – Task Manager (MERN)

TaskFlow is a full-stack Task Management application built with the MERN stack. It provides a clean, SaaS-style dashboard for creating, organizing, tracking, and completing daily tasks with real-time persistence in MongoDB.

![TaskFlow](https://img.shields.io/badge/TaskFlow-Task%20Manager-4F46E5?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Folder Structure](#project-folder-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [MongoDB Setup](#mongodb-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Sample Data (Seed)](#sample-data-seed)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)

---

## Overview

TaskFlow helps users manage their work through an intuitive dashboard. Users can create tasks, assign priorities and statuses, set due dates, search and filter tasks, and monitor progress through live statistics. All data is stored in MongoDB and served through a RESTful Express API.

## Features

### Authentication & Accounts
- **Sign up** with name, email, and password (passwords hashed with bcrypt)
- **Log in** and stay signed in with a JWT session token
- **Protected app routes**: unauthenticated visitors are redirected to the login page
- **Per-user workspaces**: every task belongs to its owner, and users can only see or change their own tasks
- **Forgot password** flow with a single-use, 15-minute reset link
- **Reset password** page that logs you in automatically after saving the new password
- **Log out** from the header or sidebar

### Task Management
- **Create tasks** with title, description, status, priority, and due date
- **View all tasks** in a responsive card layout
- **View task details** including full description, dates, and metadata
- **Edit tasks** using a reusable create/edit form
- **Delete tasks** with a confirmation dialog (no accidental deletions)
- **Search tasks** by title (debounced, case-insensitive)
- **Filter tasks** by status and priority
- **Sort tasks** by due date (ascending/descending)
- **Clear filters** with one click

### Dashboard
- **Statistics cards**: Total, Pending, In Progress, Completed (calculated from real data)
- **Recent tasks** list with quick navigation
- **Upcoming deadlines** section highlighting overdue and due-soon tasks
- **Completion overview** with progress bar and percentage
- **Quick Add Task** action

### UX & Quality
- Loading indicators during API requests
- Success and error toast notifications
- Inline form validation with clear messages
- Empty states for no tasks and no search results
- Responsive layout (desktop, tablet, mobile) with mobile sidebar navigation
- Overdue and "due soon" visual indicators
- Clean SaaS-style UI with consistent design system

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, JavaScript (JSX), Tailwind CSS |
| Routing | React Router DOM v6 |
| HTTP Client | Axios |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB (Atlas or local) with Mongoose ODM |
| Testing | Jest, Supertest, mongodb-memory-server |
| Dev Tools | Nodemon, dotenv, morgan, CORS |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## Application Architecture

```
┌─────────────────────┐        HTTP/JSON        ┌──────────────────────┐        Mongoose        ┌─────────────┐
│   React Frontend    │  ───────────────────▶   │   Express REST API   │  ──────────────────▶   │   MongoDB   │
│   (Vite + Tailwind) │  ◀───────────────────   │   (Node.js)          │  ◀──────────────────   │   Atlas     │
└─────────────────────┘                         └──────────────────────┘                        └─────────────┘
        │                                                  │
        ├─ Pages (Dashboard, Tasks, Details)               ├─ Routes (/api/tasks)
        ├─ Components (layout, tasks, common)              ├─ Controllers (business logic)
        ├─ Services (Axios API layer)                      ├─ Models (Mongoose Task schema)
        └─ Utils / Constants                               ├─ Middleware (errors, validation)
                                                           └─ Config (DB connection)
```

**Key design decisions:**
- Centralized Axios instance with response interceptor for consistent error handling
- Service layer (`taskService.js`) separates API calls from UI components
- Reusable `TaskForm` component handles both create and edit modes
- Centralized Express error-handling middleware with proper HTTP status codes
- Mongoose schema validation + controller-level validation for defense in depth
- Environment-based configuration (no hardcoded secrets)

## Project Folder Structure

```
task-manager/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, login, current user
│   │   └── taskController.js      # Task CRUD + stats logic (user-scoped)
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification (protect)
│   │   └── errorMiddleware.js     # AppError, 404, centralized error handler
│   ├── models/
│   │   ├── User.js                # User schema, bcrypt hashing
│   │   └── Task.js                # Mongoose Task schema & model
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth route definitions
│   │   └── taskRoutes.js          # /api/tasks route definitions
│   ├── tests/
│   │   ├── setup.js               # In-memory MongoDB test setup
│   │   ├── auth.test.js           # Auth API tests
│   │   └── tasks.test.js          # Task API + ownership tests
│   ├── utils/
│   │   ├── seed.js                # Sample data seeder
│   │   └── sendEmail.js           # SMTP email sender with console fallback
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js                     # Express app configuration
│   ├── package.json
│   └── server.js                  # Server entry point
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/              # AuthLayout, ProtectedRoute
│   │   │   ├── common/            # Badge, Modal, Toast, Spinner, EmptyState, etc.
│   │   │   ├── dashboard/         # StatCard, RecentTasks, UpcomingDeadlines, CompletionOverview
│   │   │   ├── layout/            # Sidebar, Header, Layout
│   │   │   └── tasks/             # TaskCard, TaskFilters, TaskForm
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── ForgotPassword.jsx
│   │   │   ├── ResetPassword.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── TaskDetails.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/
│   │   │   ├── api.js             # Axios instance + token/401 handling
│   │   │   ├── authService.js     # Auth API functions
│   │   │   └── taskService.js     # Task API functions
│   │   ├── utils/
│   │   │   ├── AppContext.js      # Shared app context
│   │   │   ├── AuthContext.jsx    # Session state (login/register/logout)
│   │   │   ├── authStorage.js     # Token/session persistence
│   │   │   ├── constants.js       # Status/priority config
│   │   │   └── format.js          # Date/format helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
├── .gitignore
├── README.md
└── vercel.json
```

## Prerequisites

- **Node.js** v18+ (v20+ recommended)
- **npm** v9+
- **MongoDB** – either a local MongoDB instance or a MongoDB Atlas cluster
- **Git**

## Installation

Clone the repository and install dependencies for both backend and frontend:

```bash
# Clone the repo
git clone <your-repo-url>
cd task-manager

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## Environment Variables

### Backend (`backend/.env`)

Create a `.env` file in the `backend/` directory (you can copy from `.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the Express server listens on | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://<user>:<pass>@cluster.mongodb.net/taskflow` |
| `JWT_SECRET` | Secret used to sign session tokens (required) | long random string |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Frontend origin for CORS and reset links | `http://localhost:5173` |
| `SMTP_HOST` | SMTP server for reset emails (optional) | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port | `587` |
| `SMTP_SECURE` | Use TLS on connect (`true` for port 465) | `false` |
| `SMTP_USER` | SMTP username | `you@gmail.com` |
| `SMTP_PASS` | SMTP password / app password | app password |
| `EMAIL_FROM` | From header for reset emails | `TaskFlow <you@gmail.com>` |
| `NODE_ENV` | Environment mode | `development` / `production` |

> Generate a strong secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

> **Password reset without SMTP:** if the SMTP variables are not set, reset links are printed to the backend console and returned in the API response outside production, and the frontend shows an “Open reset link” button. Configure SMTP to deliver real emails.

### Frontend (`frontend/.env`)

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend API | `https://your-backend.onrender.com/api` |

> **Note:** Never commit real `.env` files or secrets to version control. The `.env.example` files are provided as templates.

## MongoDB Setup

### Option A: Local MongoDB
1. Install MongoDB Community Edition and start the `mongod` service.
2. Use the default local URI in `backend/.env`:
   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
   ```

### Option B: MongoDB Atlas (recommended for deployment)
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user with a password.
3. In **Network Access**, allow your IP (or `0.0.0.0/0` for Render deployment).
4. Get your connection string and set it in `backend/.env`:
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskflow?retryWrites=true&w=majority
   ```
5. Replace `<username>`, `<password>`, and `<cluster>` with your actual values.

## Running the Application

### Run the backend (development)
```bash
cd backend
npm run dev
```
The API will start on `http://localhost:5000` (or your configured `PORT`).

### Run the frontend (development)
```bash
cd frontend
npm run dev
```
The app will start on `http://localhost:5173`.

### Run both
Open two terminals and run the backend and frontend commands above separately.

### Production build (frontend)
```bash
cd frontend
npm run build
npm run preview   # optional: preview the production build locally
```

## API Documentation

Base URL (local): `http://localhost:5000/api`

### Endpoint Summary

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Create an account and receive a token |
| POST | `/api/auth/login` | Public | Log in and receive a token |
| POST | `/api/auth/forgot-password` | Public | Email a password reset link (generic response) |
| PUT | `/api/auth/reset-password/:token` | Public | Set a new password from a reset token |
| GET | `/api/auth/me` | Bearer token | Get the current user |
| GET | `/api/tasks` | Bearer token | Get the current user's tasks (supports filters, search, sort, pagination) |
| GET | `/api/tasks/stats/summary` | Bearer token | Get the current user's task statistics |
| GET | `/api/tasks/:id` | Bearer token | Get one of the user's tasks by ID |
| POST | `/api/tasks` | Bearer token | Create a task for the current user |
| PUT | `/api/tasks/:id` | Bearer token | Update one of the user's tasks |
| DELETE | `/api/tasks/:id` | Bearer token | Delete one of the user's tasks |

All `/api/tasks` routes require the header `Authorization: Bearer <token>`. Tasks are scoped to the authenticated user — requesting another user's task returns `404`.

### Query Parameters for `GET /api/tasks`

| Parameter | Type | Description | Example |
|---|---|---|---|
| `search` | string | Search by title (case-insensitive) | `?search=report` |
| `status` | string | Filter by status | `?status=Pending` |
| `priority` | string | Filter by priority | `?priority=High` |
| `sortBy` | string | Field to sort by (`dueDate` or `createdAt`) | `?sortBy=dueDate` |
| `sortOrder` | string | `asc` or `desc` | `?sortOrder=desc` |
| `page` | number | Page number (enables pagination) | `?page=1` |
| `limit` | number | Items per page | `?limit=10` |

### Request/Response Examples

#### Register
`POST /api/auth/register`

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123"
}
```

```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": { "_id": "...", "name": "Jane Doe", "email": "jane@example.com" },
    "token": "<jwt>"
  }
}
```

#### Log in
`POST /api/auth/login`

```json
{ "email": "jane@example.com", "password": "secret123" }
```

#### Forgot password
`POST /api/auth/forgot-password`

```json
{ "email": "jane@example.com" }
```

Returns a generic success message whether or not the account exists. Without SMTP configured, non-production responses also include `data.resetToken` and `data.resetUrl` (the frontend displays the link).

#### Reset password
`PUT /api/auth/reset-password/:token`

```json
{ "password": "newSecret123" }
```

On success the token is consumed and a new session token is returned in `data.token`, so the user is logged in immediately.

#### Create a task
`POST /api/tasks` (requires `Authorization: Bearer <token>`)

```json
{
  "title": "Prepare presentation",
  "description": "Create slides for the team meeting",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2026-12-15"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "665f1a...",
    "title": "Prepare presentation",
    "description": "Create slides for the team meeting",
    "status": "Pending",
    "priority": "High",
    "dueDate": "2026-12-15T00:00:00.000Z",
    "createdAt": "2026-12-04T10:00:00.000Z",
    "updatedAt": "2026-12-04T10:00:00.000Z"
  }
}
```

#### Get all tasks
`GET /api/tasks?status=Pending&priority=High&sortOrder=asc`

**Response (200):**
```json
{
  "success": true,
  "count": 1,
  "total": 1,
  "page": 1,
  "pages": 1,
  "data": [ /* task objects */ ]
}
```

#### Update a task
`PUT /api/tasks/:id`
```json
{
  "status": "In Progress",
  "priority": "Medium"
}
```

#### Delete a task
`DELETE /api/tasks/:id`

**Response (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": { "id": "665f1a..." }
}
```

### Error Responses

Errors return a consistent JSON shape:

```json
{
  "success": false,
  "message": "Validation failed",
  "details": ["Task title is required", "Due date must be a valid date"]
}
```

Common status codes: `400` (validation/invalid ID), `401` (missing/invalid token or bad login), `404` (not found or not owned by the user), `409` (email already registered), `500` (server error).

## Database Schema

### User

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | String | Yes | 2–60 chars |
| `email` | String | Yes | Unique, lowercase, valid email format |
| `password` | String | Yes | Hashed with bcrypt; never returned by the API |
| `resetPasswordToken` | String | No | SHA-256 hash of the reset token (raw token is never stored) |
| `resetPasswordExpire` | Date | No | Reset token expiry (15 minutes) |
| `createdAt` / `updatedAt` | Date | Auto | Managed by Mongoose timestamps |

### Task

| Field | Type | Required | Default | Notes |
|---|---|---|---|---|
| `user` | ObjectId (ref `User`) | Yes | — | Owner of the task; all queries are scoped to it |
| `title` | String | Yes | — | Trimmed, max 120 chars |
| `description` | String | No | `""` | Trimmed, max 2000 chars |
| `status` | String | Yes | `Pending` | Enum: `Pending`, `In Progress`, `Completed` |
| `priority` | String | Yes | `Medium` | Enum: `Low`, `Medium`, `High` |
| `dueDate` | Date | Yes | — | Must be a valid date |
| `createdAt` | Date | Auto | — | Managed by Mongoose timestamps |
| `updatedAt` | Date | Auto | — | Managed by Mongoose timestamps |

Indexes: compound text index on `user + title` (for search), compound index on `user + status + priority + dueDate`.

## Testing

Backend API tests are written with **Jest + Supertest + mongodb-memory-server** (no external MongoDB needed).

### Run tests
```bash
cd backend
npm test
```

### What is tested
- Register (success, duplicate email, invalid email, short password, missing name, password is hashed)
- Login (success, wrong password, unknown email, missing fields)
- Forgot password (token stored as hash, no account-existence leak, invalid/missing email)
- Reset password (success + auto-login, token single-use, invalid token, expired token, short password)
- `GET /api/auth/me` (valid token, missing token, invalid token)
- Task routes require authentication
- Create task (valid + validation errors: missing title, invalid status/priority/date)
- Get all tasks (list, filters, search, sort asc/desc, invalid filter)
- Get task by ID (success, 404 not found, 400 invalid ID)
- Update task (success, 404, invalid data, invalid ID)
- Delete task (success, 404, invalid ID)
- Per-user isolation: users cannot read, update, or delete another user's tasks
- Stats summary endpoint (scoped to the current user)
- Health endpoint

## Sample Data (Seed)

A seed script creates a demo account and inserts 8–10 realistic sample tasks with mixed statuses, priorities, and due dates.

```bash
cd backend
npm run seed
```

Default credentials (override with `SEED_NAME`, `SEED_EMAIL`, and `SEED_PASSWORD` in `backend/.env`):

```
email: demo@taskflow.local
password: demo1234
```

The script is **idempotent**: it reuses an existing account and skips tasks whose titles already exist for that user, so running it multiple times will not create duplicates. Tasks created before authentication existed are assigned to the demo account.

> Make sure `MONGODB_URI` is configured in `backend/.env` before running the seed.

## Deployment

### Backend on Render

1. Push your repository to GitHub.
2. Create a new **Web Service** on [Render](https://render.com).
3. Connect your GitHub repo.
4. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add environment variables in Render:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `CLIENT_URL` = your Vercel frontend URL (e.g. `https://your-app.vercel.app`)
   - `NODE_ENV` = `production`
6. Deploy. Render will provide a public URL like `https://taskflow-api.onrender.com`.

> The backend uses `process.env.PORT` automatically (Render sets this).

### Frontend on Vercel

1. Create a new project on [Vercel](https://vercel.com) and import your GitHub repo.
2. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api`
4. Deploy.

A `frontend/vercel.json` is included with an SPA rewrite rule so client-side routes work on refresh.

### Post-deployment checklist
- [ ] Set `CLIENT_URL` on Render to the actual Vercel URL (for CORS)
- [ ] Confirm `VITE_API_URL` on Vercel points to the Render API `/api`
- [ ] Verify creating, editing, deleting, filtering, and searching tasks in production
- [ ] Confirm MongoDB Atlas network access allows Render connections

## Screenshots

> Add screenshots of the running application here.

| Dashboard | Task List |
|---|---|
| ![Dashboard](./docs/screenshots/dashboard.png) | ![Tasks](./docs/screenshots/tasks.png) |

| Task Details | Create/Edit Task |
|---|---|
| ![Task Details](./docs/screenshots/task-details.png) | ![Task Form](./docs/screenshots/task-form.png) |

## Future Improvements

- Email verification for new accounts
- Rate limiting on auth endpoints
- Task labels/tags and categories
- Drag-and-drop task board (Kanban view)
- Due date reminders and notifications
- Bulk actions (complete/delete multiple tasks)
- Task comments and activity history
- Dark mode
- Pagination UI on the tasks page (API support already included)
- Export tasks (CSV/PDF)
- Docker Compose setup for one-command local startup

---

## Available Scripts

### Backend (`/backend`)

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with nodemon |
| `npm start` | Start production server |
| `npm test` | Run API tests with Jest |
| `npm run seed` | Insert sample tasks into MongoDB |

### Frontend (`/frontend`)

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |

---

Built as a full-stack MERN technical assignment project.
