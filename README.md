# ReLoop

**A circular resource exchange for campuses.** ReLoop turns three things institutions throw away (used oil, e-waste and rooftop rainwater) into tracked, tradeable resources, with one dashboard for revenue, impact and compliance.

> Waste only stays waste until it's connected to the right buyer, recycler, or use case.

![ReLoop admin dashboard](docs/screenshots/dashboard.png)

## The problem

- **Used oil** from hostel messes and workshops goes down the drain or to informal buyers. Nobody knows a fair price, and there's no record for auditors.
- **E-waste** piles up in storerooms. Working laptops get scrapped next to dead batteries, and broken items often reach informal recyclers.
- **Rainwater** that falls on campus rooftops is never measured, so harvesting potential and savings stay invisible.

Each is handled by a different person with a different tool, if any. None of it feeds one view of revenue, compliance (NAAC, CSR/ESG) and environmental impact.

## What ReLoop does

| Module | What it does |
|---|---|
| **Oil Exchange** | Departments list used oil (type, litres, grade A/B/C) and get a suggested ₹/L range. Verified buyers bid; the seller accepts or rejects. |
| **E-Waste Market** | A triage estimator recommends **resell, repair, donate or recycle** from category, brand, condition, age and function, and suggests a value range. Verified buyers and recyclers buy listed items. |
| **Rainwater AI** | Harvest potential per building (roof area × rainfall × runoff coefficient), monsoon forecast, harvest calculator and recommended tank size. |
| **Pickups** | Schedule a collection, follow its status, and verify on arrival (TPC reading, grade, quantity). |
| **Compliance Docs** | FSSAI, CPCB and e-waste certificates with expiry tracking; upload and PDF download. |
| **Reports** | Monthly impact and CSR/ESG reports (PDF), transaction ledger (CSV), SDG alignment. |
| **Dashboard & Leaderboard** | KPIs, institutional P&L (revenue + cost savings + carbon value), and a department leaderboard. |
| **Admin Panel** | User and role management, institution-wide pickup verification. |

Four roles: **Institution Admin**, **Department Head**, **Verified Buyer** and **Recycler Partner**. Each sees only its own screens and actions.

## Screenshots

| Oil Exchange: suggested price | E-Waste Market: triage |
|---|---|
| ![Oil Exchange](docs/screenshots/oil-exchange.png) | ![E-Waste triage](docs/screenshots/ewaste-triage.png) |
| **Oil Exchange: buyer view** | **Rainwater AI** |
| ![Oil Exchange buyer view](docs/screenshots/oil-exchange-buyer.png) | ![Rainwater](docs/screenshots/rainwater.png) |
| **Pickups with status timeline** | **Compliance Docs** |
| ![Pickups](docs/screenshots/pickups.png) | ![Compliance](docs/screenshots/compliance.png) |
| **Reports & Impact** | **Admin Panel** |
| ![Reports](docs/screenshots/reports.png) | ![Admin panel](docs/screenshots/admin-panel.png) |

## Tech stack

- **Front end:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts, lucide-react, jsPDF
- **API:** Next.js route handlers in `app/api` (used by the app). An Express version with Helmet, CORS and rate limiting lives in `backend/`.
- **Database:** PostgreSQL via `pg`
- **Auth:** bcrypt password hashes, JWT in an httpOnly cookie (7 days), session and role checks on data routes (`requireUser()` in `lib/auth.ts`)

![Architecture](docs/architecture.png)

## Getting started

You need **Node.js 20+** and **PostgreSQL 14+**.

**1. Install dependencies**

```bash
npm install
```

**2. Create and load the database**

```bash
createdb reloop
psql -d reloop -f db/schema.sql
psql -d reloop -f db/seed.sql
```

Upgrading a database created from an older `schema.sql`? Run `psql -d reloop -f db/migrations/001_pickup_verification_and_ewaste_orders.sql`. It's safe to run more than once.

**3. Create `.env.local` in the project root**

```
DATABASE_URL=postgresql://<user>@localhost:5432/reloop
JWT_SECRET=<a long random string>
```

**4. Run**

```bash
npm run dev
```

Open http://localhost:3000 and use a **Quick demo** button on the sign-in page.

### Demo accounts

All use the password `password123` (seed data for Symbiosis University of Applied Sciences, Indore).

| Role | Email |
|---|---|
| Institution Admin | `admin@symbiosis.edu.in` |
| Department Head (Hostel Mess) | `suraj@symbiosis.edu.in` |
| Verified Buyer | `buyer@greenfuel.in` |
| Recycler Partner | `recycler@techrecycle.in` |

## Project structure

```
app/
  (dashboard)/     pages: dashboard, oil-exchange, ewaste, rainwater, schedule,
                   collections, compliance, reports, leaderboard, admin, seller, orders, settings, help
  api/             REST route handlers (auth, oil, ewaste, pickups, compliance, reports, admin, ...)
  login/ signup/   authentication pages
lib/               auth (JWT + requireUser), db pool, useUser hook
db/                schema.sql, seed.sql, migrations/
backend/           Express API with security middleware (alternative deployment)
docs/              report, diagrams, screenshots
```

## How the estimates work

The prototype uses transparent, rule-based estimators so it works from the first listing. Trained models are on the roadmap.

- **Oil price:** base ₹/L by oil type × grade (A 1.0, B 0.7, C 0.45) × volume factor, shown as ±10%.
- **E-waste triage:** category base value × brand, age, accessories, cosmetics and function multipliers; route chosen from condition, function and age.
- **Rainwater:** litres = catchment m² × rainfall mm × runoff coefficient; tank = 25% of monthly harvest, rounded up to 1,000 L.

## Roadmap

1. **Pilot** on one campus with 2–3 verified biodiesel buyers and a CPCB-certified recycler in Indore.
2. **Real AI:** XGBoost price model trained on pilot bids, image-based e-waste triage, Prophet rainfall forecast from a weather API.
3. **Campus rollout:** payment gateway with commission, automatic verification of buyer documents, public impact leaderboard, PWA.
4. **Scale:** corporate campuses, hospitals and hotels; ESG reporting-as-a-service; carbon-credit facilitation.

## Documentation

- [Integrated Skill Project report (PDF)](docs/report/ReLoop_Project_Report.pdf) · [Word](docs/report/ReLoop_Project_Report.docx)
- [Hackathon pitch deck](GT12_ReLoop_Greentech.pptx)

## Team EcoNova

Symbiosis University of Applied Sciences, Indore

| Member | Role |
|---|---|
| Hassan Kalal | AI Integrator |
| Shivam Mathur | Full Stack Developer |
| Arnav Shahi | Research & Data Analyzer |
| Mohit Sapkal | Frontend Developer & UI/UX Designer |

Aligned with UN SDGs 6, 11, 12, 13 and 17.
