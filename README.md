# AMRID Public School

Official full-stack web portal and administration platform for **AMRID Public School** (*Fatma Nagar, Mandel, Baisi, Purnia, Bihar — Nursery to Class VIII*).

Built with a separated **React + Vite** frontend (`frontend/`) and **Express 5 MVC** backend (`backend/`) powered by **MongoDB Atlas**, **Cloudinary**, and **Nodemailer**.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, React Router 7, Vite 5 |
| **Backend** | Node.js (ESM), Express 5 (MVC Architecture) |
| **Database** | MongoDB Atlas (Mongoose 9) |
| **Media Storage** | Cloudinary (URL import & multipart upload via Multer) |
| **Email Service** | Nodemailer (SMTP / Gmail App Password alerts) |
| **Authentication** | JWT (HTTP-only cookies + `Authorization: Bearer` header), bcryptjs, IP rate limiting |

---

## Core Modules

### Public Website
- **Pages**: `/` (Home with admin-managed Hero Carousel), `/about`, `/leadership`, `/faculty`, `/facilities`, `/gallery`, `/admissions`, `/apply`, `/contact`
- **Features**: Light/Dark theme persistence, smooth scroll-reveal animations, interactive staff directory modal with optional contact visibility controls, campus map embed, admission enquiry form, and contact form with instant SMTP email notifications.

### Admin Portal (`/admin`)
- JWT-authenticated dashboard managing:
  - **Overview**, **Hero Carousel**, **Notices & Events**, **Admissions**, **Messages**
  - **Faculty & Staff**, **Gallery**, **Hostel & Facilities**, **School Info**, **Social & Theme**
  - **Cloudinary Media Library** (upload, browse, attach, delete)
  - Live email notification diagnostics (`GET /api/health` & test dispatch)

---

## Repository Structure

```text
AMRID_PUBLIC_SCHOOL/
├── package.json              # Root build & start scripts (fullstack Render / Railway / VPS)
├── render.yaml               # Render Blueprint specification
├── DEPLOYMENT.md             # Production deployment & environment reference
├── frontend/                 # React + Vite SPA
│   ├── vercel.json           # Vercel SPA routing rewrites
│   ├── .env.example
│   └── src/
│       ├── components/       # Layout, Hero Carousel, Theme toggle, Modals, Icons
│       ├── context/          # Theme, Site Content, and Admin Auth contexts
│       ├── pages/            # Public pages & modular Admin dashboard tabs
│       ├── services/         # API client (VITE_API_URL / relative /api)
│       └── styles/           # Public & Admin stylesheets
└── backend/                  # Express 5 MVC API
    ├── .env.example
    ├── reset-admin.js        # CLI utility to reset admin credentials
    └── src/
        ├── config/           # Env, MongoDB Atlas, Cloudinary, Nodemailer config
        ├── controllers/      # Auth, Content, Media, Enquiry, Contact, Health
        ├── middleware/       # JWT auth, rate limiter, Multer upload validation, errors
        ├── models/           # SiteContent, Media, Enquiry, ContactMessage
        ├── routes/           # /api/* routers
        ├── services/         # Cloudinary & email services
        └── utils/            # Sanitization & initial database seeder
```

---

## Getting Started

### 1. Environment Configuration

Copy the sample environment files and add your credentials (never commit `.env` files):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

See [DEPLOYMENT.md](./DEPLOYMENT.md#4-environment-variables-reference) for the complete environment variable table (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `CLOUDINARY_*`, `SMTP_*`, `FRONTEND_URL`, and `VITE_API_URL`).

### 2. Install & Run Locally

```bash
# Install dependencies for both frontend and backend
npm run install:all

# Start Express API (http://localhost:8000)
npm run dev:backend

# Start Vite React dev server (http://localhost:5173)
npm run dev:frontend
```

### 3. Production Build

```bash
npm run build
npm start
```

---

## Deployment

Full step-by-step setup instructions are available in [DEPLOYMENT.md](./DEPLOYMENT.md):

- **Split Hosting (Recommended)**: Deploy `frontend/` to **Vercel** (using [`frontend/vercel.json`](./frontend/vercel.json)) and `backend/` to **Render**.
- **Single-Service Fullstack**: Deploy the repository root on **Render** using [`render.yaml`](./render.yaml) or **Railway**.
- **Self-Hosted VPS**: Run with Node.js 20+, PM2, Nginx, and Certbot SSL.

---

## Maintainers & Developers

- **Saleh Hayat** — Software Developer ([LinkedIn](https://www.linkedin.com/in/saleh-hayat-9504ab260/))
- **Intezar Azmi** — Software Developer ([LinkedIn](https://www.linkedin.com/in/intezar-azmi-585505431))
