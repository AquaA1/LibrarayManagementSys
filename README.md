# BookNest — Online Library Management System

**BookNest** is an Online Library Management System built with **React**, **Vite**, **plain CSS**, and **Supabase** (PostgreSQL & Auth). It supports **College Students**, **Public Visitors**, and **Library Administrators** in a streamlined six-page application.

---

## Features

- **Public Landing Page (`/`)** — Overview of BookNest, access types, and featured catalog highlights.
- **Role-Aware Authentication (`/auth`)** — Tabbed interface for Student Login, Visitor Login, Visitor Registration (auto-generates a unique Public Library ID such as `LIB-YYYY-XXXX`), and Admin Login.
- **Shared User Dashboard (`/dashboard`)** — Common workspace for Students and Visitors showing account badge, SRN or Public Library ID, active borrowings, pending requests, books due soon, and outstanding fines in INR (`₹`).
- **Book Catalog (`/catalog`)** — Publicly browsable catalog with search by title/author, category & availability filters, book detail modal, and borrow request submission for authenticated users (preventing duplicate pending requests).
- **My Library (`/my-library`)** — Tabbed personal library hub for **My Requests**, **Currently Borrowed**, **Borrowing History**, and **Fines**.
- **Admin Dashboard (`/admin`)** — Protected admin workspace with six tabs:
  - **Overview:** Live library KPIs and recent borrowings.
  - **Book Inventory:** Add, edit, and delete books in `public.books`.
  - **Member Management:** Search registered students and visitors and view member details.
  - **Circulation:** Approve or reject borrow requests (`issue_book` RPC) and mark active loans as returned (`return_book` RPC).
  - **Overdue & Fines:** View overdue fines (₹20/day) and mark unpaid fines as paid.
  - **Reports:** Transaction, return, and outstanding fine summaries.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router (`react-router-dom`), Lucide Icons (`lucide-react`), plain CSS with CSS custom properties
- **Backend / Database:** Supabase (`@supabase/supabase-js`, PostgreSQL, Row Level Security, Supabase Auth)

---

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
├── PROJECT.md              # Architecture, roles, DB design, and business rules
├── DESIGN.md               # Color tokens, typography, layout, and component specs
├── WORK.md                 # Phase-wise development tracker
├── supabase/
│   ├── schema.sql          # 7 tables, triggers, indexes, and RLS policies
│   ├── seed.sql            # 10 idempotent sample college library books
│   ├── circulation_rpcs.sql# Atomic issue_book & return_book RPCs + active-loan index
│   ├── permissions_fix.sql # Least-privilege GRANT/REVOKE statements
│   └── README.md           # Supabase setup & admin provisioning guide
└── src/
    ├── context/            # AuthContext (session restoration & profile loading)
    ├── layouts/            # PublicLayout, UserLayout, AdminLayout
    ├── lib/                # Supabase client initialization
    ├── pages/              # 6 main pages (public, user, admin) + 404
    ├── routes/             # AppRoutes & RequireAuth/RequireAdmin guards
    ├── styles/             # tokens.css, global.css, components.css, public.css, user.css
    └── components/         # Reusable UI primitives and SidebarShell
```

---
## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root (ignored by Git):

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```
