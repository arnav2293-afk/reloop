<div align="center">

# ReLoop

**A circular resource exchange for college campuses.**
Sell used oil to verified buyers, route e-waste to resale, repair, donation or recycling, and measure rooftop rainwater, with one dashboard for revenue, compliance and impact.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

### [Live demo → reloop-tan.vercel.app](https://reloop-tan.vercel.app)

Sign in with a demo account: `admin@symbiosis.edu.in` / `password123`

[Run locally](#running-locally) · [Deploy your own](#deployment) · [Project report](docs/report/ReLoop_Project_Report.pdf)

</div>

![ReLoop landing page](docs/screenshots/landing.png)

## Overview

Institutions discard three resources every month: used cooking and lubricant oil, electronic waste, and the rain that falls on their roofs. Oil goes down the drain or to informal buyers, old devices pile up in storerooms, and rooftop runoff is never measured. Each is handled by a different person, and nothing adds up to one view of revenue, compliance (NAAC, CSR/ESG) and environmental impact.

ReLoop puts all three on one exchange:

| Module | What it does |
|---|---|
| **Oil Exchange** | Departments list used oil by type, litres and grade (A/B/C) and get a suggested price per litre. Only buyers with an FSSAI licence can bid. |
| **E-Waste Market** | Each item is triaged to resell, repair, donate or recycle with a value range. CPCB-registered recyclers and verified buyers can buy. |
| **Rainwater** | Harvest potential per building from roof area, rainfall and runoff, a monsoon forecast and the tank size each building needs. |
| **Pickups** | Two-hour collection slots, a status timeline, and verification on arrival (TPC reading, grade, quantity). |
| **Compliance** | FSSAI and CPCB certificates generated from verified pickups, with expiry tracking and PDF download. |
| **Reports** | Monthly impact and CSR/ESG reports (PDF), a transaction ledger (CSV) and SDG alignment. |
| **Dashboard** | KPIs, the institution's financial benefit (revenue, cost savings, carbon value) and a department leaderboard. |
| **Admin Panel** | User and role management and institution-wide pickup verification. |

There are four roles: **Institution Admin**, **Department Head**, **Verified Buyer** and **Recycler Partner**. Each sees only its own screens, and every data route checks the session and the role.

## Screenshots

| Admin dashboard | Oil Exchange: suggested price |
|---|---|
| ![Admin dashboard](docs/screenshots/dashboard.png) | ![Oil Exchange](docs/screenshots/oil-exchange.png) |
| **E-Waste Market: triage** | **Rainwater** |
| ![E-Waste triage](docs/screenshots/ewaste-triage.png) | ![Rainwater](docs/screenshots/rainwater.png) |
| **Pickups** | **Compliance** |
| ![Pickups](docs/screenshots/pickups.png) | ![Compliance](docs/screenshots/compliance.png) |
| **Reports** | **Admin Panel** |
| ![Reports](docs/screenshots/reports.png) | ![Admin panel](docs/screenshots/admin-panel.png) |

## Tech stack

| Layer | Technology |
|---|---|
| Front end | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts, lucide-react, jsPDF |
| API | Next.js route handlers in `app/api`; an Express version with Helmet, CORS and rate limiting in `backend/` |
| Database | PostgreSQL 14+ via `pg` |
| Auth | bcrypt password hashes, signed JWT in an httpOnly cookie, `requireUser(roles)` on every data route |
| Landing page | Static HTML in `public/landing`, served at `/` |

![Architecture](docs/architecture.png)

## Live demo

The app is deployed on Vercel with a Neon PostgreSQL database: **https://reloop-tan.vercel.app**

The landing page is public. Use any demo account below (password `password123`) or the one-click buttons on the sign-in page to explore each role.

## Running locally

Requirements: **Node.js 20+** and **PostgreSQL 14+**.

```bash
git clone https://github.com/arnav2293-afk/reloop.git
cd reloop
npm install
cp .env.example .env.local      # then set DATABASE_URL and JWT_SECRET
createdb reloop
npm run db:init                 # creates the tables and loads the demo campus
npm run dev                     # http://localhost:3000
```

`npm run db:init` reads `DATABASE_URL` from your shell. If it is only in `.env.local`, run it as `DATABASE_URL="postgresql://..." npm run db:init`.

### Demo accounts

All use the password `password123`. The sign-in page also has one-click demo buttons.

| Role | Email |
|---|---|
| Institution Admin | `admin@symbiosis.edu.in` |
| Department Head (Hostel Mess) | `suraj@symbiosis.edu.in` |
| Verified Buyer | `buyer@greenfuel.in` |
| Recycler Partner | `recycler@techrecycle.in` |

## Deployment

ReLoop runs on Vercel with any hosted PostgreSQL (Neon has a free tier and connects to Vercel in two clicks).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Farnav2293-afk%2Freloop&env=DATABASE_URL,JWT_SECRET&envDescription=PostgreSQL%20connection%20string%20and%20a%20long%20random%20secret%20for%20sessions&project-name=reloop&repository-name=reloop)

1. **Import the repository** on [vercel.com/new](https://vercel.com/new) (or use the button above). The framework is detected as Next.js; no build settings are needed.
2. **Add a database.** In the Vercel project open **Storage → Create Database → Neon (Postgres)** and connect it to the project. This sets `DATABASE_URL`.
3. **Add `JWT_SECRET`** under **Settings → Environment Variables**. Any long random string works:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. **Create the tables and demo data** once, from your computer, with the database URL from the Neon dashboard:
   ```bash
   DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require" npm run db:init
   ```
5. **Redeploy** from the Vercel dashboard so the new variables take effect, then sign in with a demo account.

To upgrade a database created from an older `schema.sql`, run `db/migrations/001_pickup_verification_and_ewaste_orders.sql`. It is safe to run more than once.

## Project structure

```
app/
  (dashboard)/        dashboard, oil-exchange, ewaste, rainwater, schedule, collections,
                      compliance, reports, leaderboard, admin, seller, orders, settings, help
  api/                REST route handlers (auth, oil, ewaste, pickups, compliance, reports, admin, ...)
  components/         sidebar, top bar, stat cards, logo
  login/  signup/     authentication pages
lib/                  auth (JWT, requireUser), database pool, useUser hook
db/                   schema.sql, seed.sql, migrations/
scripts/db-init.mjs   one-step database setup
public/landing/       the landing page served at /
backend/              Express API with security middleware (alternative deployment)
docs/                 project report, diagrams, screenshots
```

## How the estimates work

The estimators are transparent formulas, so the platform is useful from the first listing. Models trained on real transactions are on the roadmap.

- **Oil price:** base price per litre for the oil type × grade (A 1.0, B 0.7, C 0.45) × volume factor, shown as a ±10% range.
- **E-waste triage:** category base value adjusted for brand, age, accessories, cosmetics and function; the route follows from condition, function and age.
- **Rainwater:** litres = roof area (m²) × rainfall (mm) × runoff coefficient; tank size = 25% of the monthly harvest, rounded up to 1,000 L.

## Testing

The project was tested in two rounds: 25 cases covering authentication, role checks, the oil and e-waste flows, pickups, reports, every screen at phone width and the production build. All 25 pass. The cases and results are in chapter 6 of the [project report](docs/report/ReLoop_Project_Report.pdf).

## Roadmap

1. **Pilot** on one campus with two or three verified biodiesel buyers and a CPCB-registered recycler in Indore.
2. **Models:** price prediction trained on pilot bids, image-based e-waste triage, rainfall forecasts from a weather API.
3. **Campus rollout:** payments with automatic commission, automatic checks of buyer documents, a public impact leaderboard.
4. **Scale:** corporate campuses, hospitals and hotels; ESG reporting as a service.

## Team EcoNova

B.Tech Artificial Intelligence and Machine Learning, Symbiosis University of Applied Sciences, Indore. Mentor: Dr. Kush Bhushanwar.

| Member | Role |
|---|---|
| Arnav Shahi | Research & Data Analysis |
| Shivam Mathur | Full-Stack Development |
| Mohit Sapkal | Front-End Development & UI/UX Design |
| Atharv Joshi | Pricing & Triage Logic |

Aligned with UN Sustainable Development Goals 6, 11, 12, 13 and 17.

## Documentation

- [Integrated Skill Project report (PDF)](docs/report/ReLoop_Project_Report.pdf) · [Word](docs/report/ReLoop_Project_Report.docx)
- [Pitch deck](GT12_ReLoop_Greentech.pptx)
