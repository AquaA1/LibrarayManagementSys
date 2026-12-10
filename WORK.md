# BookNest — Phase-Wise Work Tracker

**Status Legend:** `Pending` | `In Progress` | `Completed` | `Blocked`

---

## Phase 1: Project Blueprint & Planning

| Task ID | Task Description | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| P1-01 | Define project scope, user roles, 6-page architecture, and DB schema in `PROJECT.md` | Completed | `PROJECT.md` exists in root, documents all 3 access types, 6 pages, 7 entities, and demo student auth note. |
| P1-02 | Define design tokens, layout rules, and component specs in `DESIGN.md` | Completed | `DESIGN.md` exists in root, includes all 6 initial tokens, typography, sidebar, cards, tables, modals, and responsive rules. |
| P1-03 | Create phase-wise task tracker in `WORK.md` | Completed | `WORK.md` exists in root with Task ID, description, status, and acceptance criteria for all phases. |

---

## Phase 2: Project Setup & Design System Foundation

| Task ID | Task Description | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| P2-01 | Initialize React + Vite (JavaScript) project and configure routing | Completed | Vite dev server runs cleanly; client-side routes exist for `/`, `/auth`, `/dashboard`, `/catalog`, `/my-library`, and `/admin` plus 404 fallback. |
| P2-02 | Implement CSS design tokens and base global styles | Completed | CSS variables in `DESIGN.md` are loaded globally; typography, reset, and utility classes match design specs. |
| P2-03 | Build shared layout shell (Dark Navy Sidebar, Top Bar, Responsive Drawer) and reusable UI primitives | Completed | Sidebar highlights active route in `#D9F46B`; responsive mobile drawer works; reusable Button, Card, Badge, Input, SearchInput, Select, Modal, Tabs, LoadingSpinner, and EmptyState components exist. |

**Task 02 Notes (P2-01):**
- **Dependencies installed:** `react` (`^19.3.1`), `react-dom` (`^19.3.1`), `react-router-dom` (`^7.18.7`), `lucide-react` (`^1.89.0`); devDependencies: `vite` (`^8.4.2`), `@vitejs/plugin-react` (`^6.3.1`).
- **Files created:** `package.json`, `vite.config.js`, `index.html`, `.gitignore`, `src/main.jsx`, `src/App.jsx`, `src/styles/index.css`, `src/routes/AppRoutes.jsx`, `src/pages/public/LandingPage.jsx`, `src/pages/public/AuthPage.jsx`, `src/pages/public/NotFoundPage.jsx`, `src/pages/user/UserDashboardPage.jsx`, `src/pages/user/BookCatalogPage.jsx`, `src/pages/user/MyLibraryPage.jsx`, `src/pages/admin/AdminDashboardPage.jsx`.

---

## Phase 3: Supabase Backend & Database Schema

| Task ID | Task Description | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| P3-01 | Create Supabase project and configure environment variables | Completed | `.env` holds `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (ignored by Git); `@supabase/supabase-js` installed and `src/lib/supabase.js` initialized; `BookCatalogPage` wired to `public.books` (note: `anon` requires `GRANT SELECT ON public.books TO anon, authenticated;` in Supabase). |
| P3-02 | Provision database tables (`profiles`, `student_details`, `visitor_details`, `books`, `borrow_requests`, `borrowings`, `fines`) | Completed | SQL schema (`supabase/schema.sql`) created with all 7 tables, constraints, indexes (including partial unique pending-request index and composite fine-ownership FK), atomic `issue_book`/`return_book` RPCs, triggers, and `role` separated from `account_type`. |
| P3-03 | Configure Row Level Security (RLS) policies and Storage bucket for book covers | Completed | RLS policies for all 7 tables and protected-field triggers implemented in `supabase/schema.sql`; setup instructions documented in `supabase/README.md`. |
| P3-04 | Seed initial books and demo student/admin accounts for hackathon testing | Completed | Idempotent 10-book SQL seed script created in `supabase/seed.sql` (safe admin provisioning steps documented in `supabase/README.md`). |

---

## Phase 4: Public Pages & Authentication

| Task ID | Task Description | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| P4-01 | Build Landing Page (`/`) | Completed | Clean SaaS landing page introducing BookNest, featured sample books, About section, and navigation to `/auth` and `/catalog`. |
| P4-02 | Build Authentication Page (`/auth`) with mode switcher | Completed | Supports Student Login (demo SRN flow note), Visitor Login, Visitor Registration (with frontend validation), and Admin Login in frontend demo mode. |
| P4-03 | Implement Auth Context and Route Guards | Completed | `AuthContext` (`src/context/AuthContext.jsx`) restores sessions via `getSession`/`onAuthStateChange`, fetches `profiles` + `student_details`/`visitor_details`, and `RequireAuth`/`RequireAdmin` protect `/dashboard`, `/my-library`, and `/admin`. |

---

## Phase 5: Shared User Experience (Students & Visitors)

| Task ID | Task Description | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| P5-01 | Build Shared User Dashboard (`/dashboard`) | Completed | Displays Student or Visitor badge, identifier, 4 summary KPI cards, current borrowings table, recent activity list, and quick links using local mock data. |
| P5-02 | Build Book Catalog (`/catalog`) with search, category filter, and Book Detail drawer/modal | Completed | Users can search by title/author, filter by category and availability, inspect book details in a modal with cover fallback, and see a demo notification on Request Book. |
| P5-03 | Build My Library (`/my-library`) with 4 tabs | Completed | Profile summary at top plus 4 tabs (My Requests, Currently Borrowed, Borrowing History, Fines in ₹) using local mock data. |

---

## Phase 6: Admin / Librarian Dashboard

| Task ID | Task Description | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| P6-01 | Build Admin Overview tab | Completed | Displays 6 KPI cards (Total Books, Total Members, Issued Books, Available Books, Pending Requests, Overdue Books) and recent transactions table. |
| P6-02 | Build Book Inventory tab with Add/Edit modals and cover upload | Completed | Admin can Add, Edit, and Delete books in local React state via a validated modal form (cover upload deferred to Supabase phase). |
| P6-03 | Build Member Management tab with detail drawer | Completed | Admin can view all Students and Visitors, search by name/ID/email, and inspect member details in a modal. |
| P6-04 | Build Circulation tab (Requests -> Issue -> Return) | Completed | Admin can Approve or Reject pending borrow requests in local React state with confirmation messages. |
| P6-05 | Build Overdue and Fines tab | Completed | Admin can view overdue loans and fine amounts in INR (₹) with payment status. |
| P6-06 | Build Reports and Analytics tab | Completed | Displays Most Borrowed Books list, Total Borrowing Transactions, Total Returns, and Outstanding Fines in INR (₹). |

---

## Phase 7: Verification & Polish

| Task ID | Task Description | Status | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| P7-01 | End-to-end manual QA across Student, Visitor, and Admin flows | Pending | All 6 pages and secondary modals/drawers/tabs work cleanly on desktop and mobile viewports without console errors. |
| P7-02 | Security & RLS verification | Pending | Verified that `user` accounts cannot escalate roles or mutate inventory/other users' records. |
