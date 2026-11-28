# E-commerce Landing Page & Order Management System

A reusable, full-stack e-commerce platform built with **React + Vite** (frontend) and **Node.js + Express + Prisma + MySQL** (backend).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router, Axios, Lucide React |
| Backend | Node.js 24, Express.js, ES Modules, Zod, JWT, bcryptjs |
| ORM | Prisma 7 (with `@prisma/adapter-mariadb`) |
| Database | MySQL 8 / MariaDB 10.6+ (utf8mb4) |

---

## Project Structure

```
Ecommerce-Project/
├── frontend/                   # React + Vite SPA
│   ├── src/
│   │   ├── api/                # Axios instance + API modules
│   │   │   ├── axios.js
│   │   │   └── health.js
│   │   ├── pages/              # Route-level page components
│   │   │   ├── HomePage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── App.jsx             # Root router
│   │   ├── main.jsx            # React entry point
│   │   └── index.css           # Tailwind CSS v4 + custom styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env                    # Local dev env (not committed)
│   └── .env.example
│
├── backend/                    # Express REST API
│   ├── src/
│   │   ├── controllers/        # Route handler functions
│   │   │   ├── health.controller.js
│   │   │   └── auth.controller.js
│   │   ├── middleware/         # Express middleware
│   │   │   ├── auth.js         # JWT authenticate + authorize
│   │   │   ├── errorHandler.js # Global error handler
│   │   │   └── notFoundHandler.js
│   │   ├── routes/             # Express routers
│   │   │   ├── index.js        # API v1 root
│   │   │   ├── health.routes.js
│   │   │   └── auth.routes.js
│   │   ├── database/
│   │   │   ├── client.js       # Prisma singleton (w/ MariaDB/MySQL adapter)
│   │   │   └── seed.js         # DB seeder
│   │   ├── utils/
│   │   │   ├── logger.js
│   │   │   ├── ApiResponse.js  # Standardised responses
│   │   │   ├── AppError.js     # Custom error class
│   │   │   └── validate.js     # Zod helper
│   │   ├── server.js           # HTTP server entry point
│   │   └── app.js              # Express app setup
│   ├── prisma/
│   │   └── schema.prisma       # Prisma data model
│   ├── prisma.config.ts        # Prisma 7 config (datasource URL)
│   ├── nodemon.json
│   ├── .env                    # Local dev env (not committed)
│   └── .env.example
│
└── database/                   # Reserved for SQL scripts / backups
```

---

## Prerequisites

- **Node.js** ≥ 20 (project uses Node.js 24)
- **MySQL** 8 (or MariaDB 10.6+) running locally or remotely
- **npm** ≥ 10

---

## Quick Start

### 1. Clone / enter the project

```bash
cd D:\Ecommerce\Ecommerce-Project
```

### 2. Configure Backend Environment

```bash
cd backend
copy .env.example .env     # Windows
# Edit .env — set DATABASE_URL with your real MySQL credentials
```

**Minimum required values in `backend/.env`:**
```env
DATABASE_URL="mysql://root:yourpassword@localhost:3306/ecommerce_db"
JWT_SECRET=some_long_random_secret_at_least_32_chars
```

### 3. Configure Frontend Environment

```bash
cd ..\frontend
copy .env.example .env     # Windows
# Edit .env if your backend runs on a different port
```

### 4. Set up the Database

```bash
cd ..\backend

# Create the database in MySQL first (MySQL Workbench or mysql CLI):
# CREATE DATABASE ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Run migrations
npx prisma migrate dev --name init

# Seed admin user
npm run db:seed
```

### 5. Start the Backend (dev mode)

```bash
cd backend
npm run dev
# → http://localhost:5000
# → Health check: http://localhost:5000/api/v1/health
```

### 6. Start the Frontend (dev mode)

```bash
cd frontend
npm run dev
# → http://localhost:5173
```

---

## API Endpoints (Phase 1)

| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | `/api/v1/health` | Public | Basic health check |
| GET | `/api/v1/health/detailed` | Public | Health + DB + memory |
| POST | `/api/v1/auth/login` | Public | Admin login → JWT |
| GET | `/api/v1/auth/me` | Bearer JWT | Get current user |

---

## Prisma Commands

```bash
# Generate client after schema changes
npm run db:generate

# Create and run a new migration
npm run db:migrate

# Deploy migrations in production
npm run db:migrate:prod

# Seed database with admin user
npm run db:seed

# Open Prisma Studio (GUI)
npx prisma studio
```

> **Prisma 7 Note:** The database URL is configured in `prisma.config.ts`, not in `schema.prisma`. This is a Prisma 7 breaking change.

---

## Production Deployment (VPS — PM2 + Nginx)

### Backend with PM2

```bash
npm install -g pm2
cd backend
NODE_ENV=production npm run db:migrate:prod
pm2 start src/server.js --name ecommerce-api
pm2 save
pm2 startup
```

### Frontend (static build)

```bash
cd frontend
npm run build
# Serve dist/ folder via Nginx
```

### Nginx Example

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    root /var/www/ecommerce/frontend/dist;
    index index.html;
    location / { try_files $uri $uri/ /index.html; }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## Default Admin Credentials (seed)

> Change these immediately after first login.

| Field | Value |
|-------|-------|
| Email | admin@example.com |
| Password | Admin@123 |

---

## Roadmap (Upcoming Phases)

- **Phase 2** — Product management (CRUD, images, variants, stock)
- **Phase 3** — Customer-facing product page, order placement, BD validation
- **Phase 4** — Admin dashboard (orders, customers, analytics)
- **Phase 5** — SMS integration, courier API, online payments
- **Phase 6** — Facebook Pixel + Google Analytics

---

## Notes

- Never commit `.env` files — they are in `.gitignore`
- All secrets and config are environment-variable driven
- The backend uses centralised error handling — throw `AppError` from anywhere
- Zod validates all request bodies before they reach business logic
