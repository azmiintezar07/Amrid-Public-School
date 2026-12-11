# Amrid-Public-School

Official full-stack web portal and administrative management system for **AMRID Public School** (English Medium, Classes Nursery to Class VIII), built with **React + Vite** (`frontend/`) and **Express 5 + MongoDB Atlas + Cloudinary + Nodemailer** (`backend/`).

## Project Architecture (MVC & Monorepo)

```text
AMRID_PUBLIC_SCHOOL/
├── package.json              # Root build & start scripts (for fullstack hosts like Render / Railway)
├── render.yaml               # Render Blueprint deployment spec
├── DEPLOYMENT.md             # Production deployment guide (Render, Vercel + Render, VPS)
├── frontend/                 # React 19 + Vite SPA
│   ├── vercel.json           # SPA routing rewrites for Vercel
│   ├── .env.example
│   └── src/
│       ├── components/       # Header, Footer, Hero Carousel, Theme toggle, Developer Modal
│       ├── pages/            # Public routes & modular Admin Console tabs
│       ├── services/         # API client (VITE_API_URL / relative /api)
│       └── styles/           # Responsive design system (light/dark themes)
└── backend/                  # Express 5 REST API (MVC)
    ├── .env.example
    └── src/
        ├── config/           # Environment, MongoDB Atlas, Cloudinary, Nodemailer setup
        ├── controllers/      # Auth, Admissions, Contact, Content, Media, Notifications
        ├── middleware/       # JWT auth (cookie + Bearer) & Multer upload validation
        ├── models/           # Mongoose schemas (SiteContent, Admission, ContactMessage, Media)
        ├── routes/           # Modular Express routers (/api/*)
        └── services/         # Cloudinary uploads, email notifications, content defaults
```

## Key Features

- **Public School Portal**: Smooth-scrolling responsive pages for Home (live admin-managed hero carousel), About, Vision & Mission, Academics, Admissions (online enquiry form), Faculty & Staff (directory & visibility controls), Leadership, Gallery, Notices & Events, and Contact.
- **Admin Console (`/admin`)**: JWT-secured dashboard to manage Notices/Events, Hero Carousel slides, Admissions inbox, Contact Messages, Faculty & Staff, Academic Programs, Leadership details, Gallery, Social & Theme links, Cloudinary Media Library, and Email notification status.
- **Cloud Storage & Email**:
  - **Cloudinary**: Persistent media uploads (`AMRID_PUBLIC_SCHOOL` folder) via URL or file upload.
  - **MongoDB Atlas**: Primary cloud database for site content, admissions, messages, and media metadata.
  - **Nodemailer (SMTP)**: Instant admission/contact email alerts and test dispatch from Admin.

## Local Development

### 1. Configure Environment Variables

Copy the example environment files and populate your credentials (never commit `.env` files):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Install & Run

```bash
# Install dependencies for both frontend & backend
npm run install:all

# Terminal 1: Start Express API (http://localhost:8000)
npm run dev:backend

# Terminal 2: Start Vite React app (http://localhost:5173)
npm run dev:frontend
```

## Production Build & Deployment

- Build the frontend bundle into `frontend/dist` and install backend dependencies:
  ```bash
  npm run build
  npm start
  ```
- See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for complete instructions covering:
  - **Recommended Split Setup**: **Vercel** (`frontend/`) + **Render** (`backend/`)
  - **Single-Service Fullstack Setup**: **Render** (via `render.yaml`) or **Railway**
  - **Self-Hosted VPS**: Ubuntu + Nginx + PM2 + Certbot SSL
