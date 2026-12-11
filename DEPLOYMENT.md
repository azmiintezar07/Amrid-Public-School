# AMRID PUBLIC SCHOOL - Production Deployment Guide

This guide covers deploying the **AMRID PUBLIC SCHOOL** React frontend (`frontend/`) and Express 5 MVC backend (`backend/`) to production.

---

## Table of Contents
1. [Architecture Overview](#1-architecture-overview)
2. [Pre-Deployment Security Checklist](#2-pre-deployment-security-checklist)
3. [MongoDB Atlas, Cloudinary & Nodemailer Setup](#3-mongodb-atlas-cloudinary--nodemailer-setup)
4. [Environment Variables Reference](#4-environment-variables-reference)
5. [Where to Publish (Hosting Options)](#5-where-to-publish-hosting-options)
   - [Option A: Single Fullstack Service on Render (Easiest)](#option-a-single-fullstack-service-on-render-easiest)
   - [Option B: Split Hosting — Vercel Frontend + Render Backend (Recommended Free Tier)](#option-b-split-hosting--vercel-frontend--render-backend-recommended-free-tier)
   - [Option C: Self-Hosted VPS (Ubuntu + Nginx + PM2)](#option-c-self-hosted-vps-ubuntu--nginx--pm2)
6. [CORS & Authentication Tokens](#6-cors--authentication-tokens)
7. [Post-Deployment Verification Checklist](#7-post-deployment-verification-checklist)

---

## 1. Architecture Overview

- **Frontend (`frontend/`)**: React 19 + React Router 7 + Vite 5 Single Page Application. Supports split deployment via `VITE_API_URL` or same-origin serving directly from `backend/`.
- **Backend (`backend/`)**: Node.js + Express 5 MVC REST API (`/api/*`) with JWT authentication (HTTP-only cookie + `Authorization: Bearer` header fallback), Multer file uploads, and static serving of `frontend/dist` when present.
- **Database**: MongoDB Atlas (`MONGODB_URI`).
- **Media Storage**: Cloudinary (`CLOUDINARY_URL` or individual `CLOUDINARY_*` keys) for persistent images and videos without local ephemeral disk loss.
- **Email Alerts**: Nodemailer via Gmail App Password or custom SMTP (`SMTP_*` variables).

---

## 2. Pre-Deployment Security Checklist

- [x] `backend/.env` and `frontend/.env` are excluded via `.gitignore` and never committed to Git.
- [x] `backend/.env.example` and `frontend/.env.example` document all required keys cleanly.
- [x] Production build succeeds: `npm --prefix frontend run build`.
- [x] Admin routes enforce JWT authentication and password hashing (`ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH`).
- [x] `JWT_SECRET` is set to a strong random 32+ character string in production.

---

## 3. MongoDB Atlas, Cloudinary & Nodemailer Setup

1. **MongoDB Atlas**:
   - Create an **M0 Free** cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
   - Under **Database Access**, create a database user with read/write privileges.
   - Under **Network Access**, allow access from anywhere (`0.0.0.0/0`) so dynamic cloud server IPs from Render/Railway can connect.
   - Copy the `mongodb+srv://...` URI into `MONGODB_URI`.
2. **Cloudinary**:
   - Copy your Cloud Name, API Key, and API Secret from [cloudinary.com](https://cloudinary.com/) into `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (or `CLOUDINARY_URL`).
3. **Nodemailer (Gmail SMTP)**:
   - Enable 2-Step Verification on your Google account, generate a 16-character **App Password**, and configure:
     - `SMTP_HOST=smtp.gmail.com`
     - `SMTP_PORT=587`
     - `SMTP_SECURE=false`
     - `SMTP_USER=your_email@gmail.com`
     - `SMTP_PASS=your_16_char_app_password`
     - `ADMIN_EMAIL=your_email@gmail.com`

---

## 4. Environment Variables Reference

### Backend (`backend/.env` locally or host dashboard in production)

| Variable | Required | Example / Default | Purpose |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | **Yes** | `production` | Enables secure cookie behavior & production mode |
| `PORT` | Optional | `8000` | Express server listen port |
| `FRONTEND_URL` | **Yes** | `https://your-site.vercel.app` | Comma-separated allowed CORS origins |
| `MONGODB_URI` | **Yes** | `mongodb+srv://...` | MongoDB Atlas connection string |
| `ADMIN_USERNAME` | **Yes** | `admin` | Admin Portal login username |
| `ADMIN_PASSWORD` | **Yes** | Strong password | Admin password (or provide `ADMIN_PASSWORD_HASH`) |
| `JWT_SECRET` | **Yes** | Random 32+ chars | Signs Admin JWT tokens |
| `CLOUDINARY_URL` | Optional | `cloudinary://key:secret@cloud` | Full Cloudinary connection URI |
| `CLOUDINARY_CLOUD_NAME` | **Yes** | `amadnbsn` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | **Yes** | `...` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | **Yes** | `...` | Cloudinary API secret |
| `CLOUDINARY_FOLDER` | Optional | `AMRID_PUBLIC_SCHOOL` | Target Cloudinary folder |
| `SMTP_HOST` | Optional | `smtp.gmail.com` | Nodemailer SMTP host |
| `SMTP_PORT` | Optional | `587` | Nodemailer SMTP port (`587` STARTTLS / `465` SSL) |
| `SMTP_SECURE` | Optional | `false` | `true` for port `465`, `false` for `587` |
| `SMTP_USER` | Optional | `school@gmail.com` | SMTP login email |
| `SMTP_PASS` | Optional | App Password | SMTP password |
| `SMTP_FROM` | Optional | `"AMRID Public School" <school@gmail.com>` | Email sender display header |
| `ADMIN_EMAIL` | Optional | `school@gmail.com` | Destination email for enquiry/contact alerts |

### Frontend (`frontend/.env` locally or Vercel environment variables)

| Variable | Required | Example | Purpose |
| :--- | :---: | :--- | :--- |
| `VITE_API_URL` | Split deploy only | `https://amrid-backend.onrender.com` | Leave empty for same-origin builds; set to Render backend URL on Vercel |

---

## 5. Where to Publish (Hosting Options)

### Option A: Single Fullstack Service on Render (Easiest)

Uses the root [`package.json`](./package.json) and [`render.yaml`](./render.yaml) so Express serves both the built React app (`frontend/dist`) and `/api/*` from **one URL**, eliminating CORS headaches.

1. Push this repo to GitHub (`https://github.com/azmiintezar07/Amrid-Public-School.git`).
2. Go to [render.com](https://render.com) → **New +** → **Blueprint** (or **Web Service**) and select your repository.
3. Render reads `render.yaml` automatically (`Build Command: npm run build`, `Start Command: npm start`, `Health Check: /api/health`).
4. Add the environment variables (`MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `CLOUDINARY_*`, `SMTP_*`, `FRONTEND_URL` set to your Render URL).
5. Deploy and open `/api/health` to confirm `"status": "ok"` and `"database": { "connected": true }`.

> Note: Render's Free Web Service spins down after 15 minutes of inactivity (~30–50s wake-up on the first request). Paid Starter plans (~$7/mo) or Railway eliminate cold starts.

---

### Option B: Split Hosting — Vercel Frontend + Render Backend (Recommended Free Tier)

Gives **instant global CDN loading** for visitors on Vercel while keeping the Node/Express API on Render.

1. **Deploy Backend on Render**:
   - Create a **Web Service** on Render pointing to `Amrid-Public-School`.
   - Set **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - Set all Backend environment variables (you will update `FRONTEND_URL` right after step 2).
2. **Deploy Frontend on Vercel ([vercel.com](https://vercel.com))**:
   - Import the GitHub repository in Vercel.
   - Set **Root Directory**: `frontend`
   - Vercel automatically detects Vite and [`frontend/vercel.json`](./frontend/vercel.json) (which handles client-side route rewrites like `/faculty`, `/gallery`, `/admin`).
   - Add **Environment Variable**: `VITE_API_URL` = your Render backend URL (e.g. `https://amrid-backend.onrender.com`, without a trailing slash).
   - Deploy!
3. **Connect CORS**:
   - Go back to your Render Backend service → **Environment** → set `FRONTEND_URL` = your Vercel URL (e.g. `https://amrid-public-school.vercel.app`, comma-separate custom domain too if added).

---

### Option C: Self-Hosted VPS (Ubuntu + Nginx + PM2)

```bash
git clone https://github.com/azmiintezar07/Amrid-Public-School.git /var/www/amrid-school
cd /var/www/amrid-school
cp backend/.env.example backend/.env
nano backend/.env
npm run build
pm2 start npm --name "amrid-school" -- start
pm2 save
```

Proxy Nginx on port `80`/`443` to `http://127.0.0.1:8000` with `client_max_body_size 30M;` and enable SSL with `certbot --nginx`.

---

## 6. CORS & Authentication Tokens

- **Same-Domain (Option A / C)**: Cookies use `SameSite=Lax`.
- **Cross-Domain (Option B)**: Express automatically sets `SameSite=None; Secure` in production, and the React API client stores and sends `Authorization: Bearer <token>` so `/admin` stays logged in reliably even if third-party cookies are blocked by mobile browsers or Safari.

---

## 7. Post-Deployment Verification Checklist

1. Open `https://your-domain/` → confirm public pages load smoothly and Hero Carousel images display from Cloudinary.
2. Open `https://your-backend-domain/api/health` → confirm `"status": "ok"` and `"database": { "connected": true }`.
3. Submit a test Admission Enquiry and Contact Message → confirm persistence in Admin and email delivery via Nodemailer.
4. Open `https://your-domain/admin` → log in, inspect Admissions & Notices, test saving a notice, and upload a test image to Media Library (Cloudinary).
