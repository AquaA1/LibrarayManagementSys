# BookNest — Project Blueprint

**BookNest** is an Online Library Management System built for a hackathon timeline with a clean, single-codebase architecture. It serves three types of users—College Students, Public Visitors, and Admin/Librarians—while keeping the interface streamlined to six core pages.

---

## 1. Project Objectives

- Provide a unified, intuitive web platform for discovering, requesting, borrowing, and returning books.
- Support both College Students and Public Visitors on a **shared user dashboard and interface**, differentiated only by account type and borrowing permissions.
- Equip Librarians/Admins with a centralized management dashboard for inventory, member oversight, circulation workflows, overdue/fine tracking, and basic reporting.
- Maintain a simple, maintainable architecture suitable for rapid delivery without unnecessary abstractions.

---

## 2. Features and Requirements

### Core Capabilities
- **Public Landing Page**: Overview of BookNest, key library highlights, and direct entry points to Login/Registration and Book Catalog preview.
- **Role-Aware Authentication**:
  - Student Login (SRN + college password).
  - Visitor Login (Public Library ID or email + password).
  - Visitor Registration (self-service signup generating a unique Public Library ID).
  - Admin/Librarian Login.
- **Shared User Experience (Students & Visitors)**:
  - Personal dashboard summarizing active borrowings, pending requests, fines, and quick catalog access.
  - Searchable and filterable Book Catalog with availability status and request-to-borrow action (via modal/drawer).
  - My Library hub with tabbed views for Requests, Currently Borrowed, Borrowing History, and Fines.
- **Admin/Librarian Management**:
  - Overview metrics (total books, active loans, pending requests, overdue items, unpaid fines).
  - Book Inventory management (add, edit, archive/remove books via modals/drawers).
  - Member Management (view students and visitors, inspect borrowing eligibility/status).
  - Circulation desk (approve/reject borrow requests, issue books, process returns).
  - Overdue and Fines management (view overdue loans, mark fines paid/waived).
  - Reports and Analytics (basic circulation and inventory summaries).

### Authentication Note (College Integration)
> **Important:** Because no official college authentication API or SSO endpoint is currently available, Student Login **must not** be represented as a real institutional integration. For the initial release, BookNest uses a **temporary demo authentication approach**:
> - Student accounts are pre-seeded or registered in Supabase Auth using a synthetic/demo email mapped to the student's SRN (e.g., `<srn>@demo.booknest.local`) or verified against a demo `student_details` lookup, with passwords managed by Supabase Auth.
> - The UI and documentation will clearly label this as a demo/hackathon authentication flow until an official college identity provider (LDAP/SAML/OAuth) is integrated.

---

## 3. User Roles & Account Types

BookNest separates **authorization role** (`role`: `user` | `admin`) from **account type** (`account_type`: `student` | `visitor` | `null` for admin):

| Access Type | Authorization Role | Account Type | Dashboard & UI | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **College Student** | `user` | `student` | Shared User Dashboard | Browse catalog, submit borrow requests, view loans/history/fines. Higher borrow limit / longer loan duration (configurable). |
| **Public Visitor** | `user` | `visitor` | Shared User Dashboard | Browse catalog, submit borrow requests, view loans/history/fines. Standard/restricted borrow limit & duration compared to students. |
| **Admin / Librarian** | `admin` | `null` (staff) | Admin Dashboard | Full CRUD on books, approve/reject requests, issue/return books, manage members, manage fines, view reports. |

---

## 4. Page Architecture (6 Pages)

The application is strictly limited to **six main pages**. Secondary operations (book details, borrow confirmation, add/edit book, member details, fine payment confirmation) use **modals, drawers, tabs, and dropdowns**.

1. **Landing Page (`/`)**
   - Public entry point introducing BookNest, library access types, and navigation to Authentication or Catalog.
2. **Authentication Page (`/auth`)**
   - Tabbed/mode-switched view supporting:
     - Student Login (SRN + password)
     - Visitor Login (Public Library ID / email + password)
     - Visitor Registration (creates account + issues unique Public Library ID)
     - Admin Login
3. **Shared User Dashboard (`/dashboard`)**
   - Used by both Students and Visitors.
   - Displays account badge (Student vs. Visitor), borrowing quota summary, active loans, pending requests, outstanding fines, and quick actions.
4. **Book Catalog (`/catalog`)**
   - Searchable, filterable grid/list of books with availability counts.
   - Clicking a book opens a detail modal/drawer with a "Request Borrow" action.
5. **My Library (`/my-library`)**
   - Tabbed workspace containing:
     - **Requests**: Pending, approved, or rejected borrow requests (with cancel option for pending).
     - **Currently Borrowed**: Active loans with due dates and overdue indicators.
     - **Borrowing History**: Returned books and past loan dates.
     - **Fines**: Itemized late/damage fines and payment status.
6. **Admin Dashboard (`/admin`)**
   - Tabbed/sub-navigated workspace within the admin shell containing:
     - **Overview**: Key library KPIs and recent activity.
     - **Book Inventory**: Add, edit, and manage book copies and cover images.
     - **Member Management**: View registered students and visitors, account types, and status.
     - **Circulation**: Approve/reject borrow requests, mark books as issued or returned.
     - **Overdue and Fines**: Track overdue borrowings and settle/waive fines.
     - **Reports and Analytics**: Summary charts/tables of popular books, loan volume, and fine totals.

---

## 5. Technology Stack

- **Frontend Framework:** React.js (JavaScript, JSX)
- **Build Tool:** Vite
- **Styling:** Plain CSS (with CSS Custom Properties / design tokens)
- **Backend-as-a-Service:** Supabase
  - **Database:** PostgreSQL
  - **Authentication:** Supabase Auth
  - **Storage:** Supabase Storage (for book cover images)
- **Routing:** Client-side routing (e.g., `react-router-dom`) mapped to the 6 pages.

---

## 6. Database Architecture (Planned)

> **Status:** Planned only. No SQL has been executed and no Supabase project has been created yet.

### Design Principle
- `profiles.role` (`user` | `admin`) governs **authorization** (RLS policies and route access).
- `profiles.account_type` (`student` | `visitor` | `null`) governs **domain borrowing rules** (quotas, loan periods).

### Entities & Relationships

1. **`profiles`**
   - **Responsibility:** Core user record linked 1:1 to `auth.users(id)`. Stores `id` (UUID, PK), `full_name`, `email`, `role` (`user` | `admin`), `account_type` (`student` | `visitor` | `null`), `is_active`, and timestamps.
   - **Relationships:** 1:1 with `student_details` or `visitor_details`; 1:N with `borrow_requests`, `borrowings`, and `fines`.

2. **`student_details`**
   - **Responsibility:** Student-specific metadata. Stores `profile_id` (PK/FK -> `profiles.id`), `srn` (unique), `department`, `semester`/`year`, and demo auth metadata if needed.
   - **Relationships:** 1:1 with `profiles` (where `account_type = 'student'`).

3. **`visitor_details`**
   - **Responsibility:** Public visitor metadata. Stores `profile_id` (PK/FK -> `profiles.id`), `public_library_id` (unique, auto-generated e.g. `VIS-XXXXXX`), `phone`, and `address`.
   - **Relationships:** 1:1 with `profiles` (where `account_type = 'visitor'`).

4. **`books`**
   - **Responsibility:** Library catalog items. Stores `id` (UUID, PK), `title`, `author`, `isbn` (unique), `category`, `description`, `cover_url` (Supabase Storage), `total_copies`, `available_copies`, and timestamps.
   - **Relationships:** 1:N with `borrow_requests` and `borrowings`.

5. **`borrow_requests`**
   - **Responsibility:** Tracks user requests before a book is physically/officially issued. Stores `id` (UUID, PK), `user_id` (FK -> `profiles.id`), `book_id` (FK -> `books.id`), `status` (`pending` | `approved` | `rejected` | `cancelled`), `requested_at`, `reviewed_at`, `reviewed_by` (FK -> `profiles.id`), and `notes`.
   - **Relationships:** N:1 with `profiles` and `books`; optional 1:1 link to `borrowings` once issued.

6. **`borrowings`**
   - **Responsibility:** Active and historical book loans. Stores `id` (UUID, PK), `request_id` (nullable FK -> `borrow_requests.id`), `user_id` (FK -> `profiles.id`), `book_id` (FK -> `books.id`), `issued_at`, `due_date`, `returned_at`, and `status` (`borrowed` | `returned` | `overdue`).
   - **Relationships:** N:1 with `profiles` and `books`; 1:N (typically 1:0..1) with `fines`.

7. **`fines`**
   - **Responsibility:** Financial penalties for overdue or damaged returns. Stores `id` (UUID, PK), `borrowing_id` (FK -> `borrowings.id`), `user_id` (FK -> `profiles.id`), `amount`, `reason`, `status` (`unpaid` | `paid` | `waived`), `issued_at`, and `settled_at`.
   - **Relationships:** N:1 with `borrowings` and `profiles`.

### Entity Relationship Diagram

```text
auth.users (1) ──── (1) profiles
                         ├── (0..1) student_details
                         ├── (0..1) visitor_details
                         ├── (1..N) borrow_requests ── (N..1) books
                         ├── (1..N) borrowings ─────── (N..1) books
                         └── (1..N) fines ──────────── (N..1) borrowings
```

---

## 7. Business Rules

1. **Borrowing Limits by Account Type:**
   - **Students:** Up to 5 concurrent active borrowings + pending requests; 14-day loan period.
   - **Visitors:** Up to 2 concurrent active borrowings + pending requests; 7-day loan period.
   - *(Exact limits may be adjusted via configuration constants before implementation.)*
2. **Inventory Integrity:**
   - A book can only be requested/issued when `available_copies > 0`.
   - Issuing a book decrements `available_copies` by 1; returning a book increments `available_copies` by 1.
3. **Fine Blocking:**
   - Users with unpaid fines above a defined threshold (or any unpaid fines, configurable) are blocked from submitting new borrow requests until settled.
4. **Duplicate Request Prevention:**
   - A user cannot have more than one `pending` request or active `borrowed` record for the same book simultaneously.
5. **Public Library ID Generation:**
   - Generated automatically upon Visitor Registration in a readable, unique format (e.g., `LIB-YYYY-XXXX`).

---

## 8. Security Requirements

- **Row Level Security (RLS):** Enabled on all Supabase tables.
  - `user` role: Can read `books`, read/update own `profiles` (excluding `role` and `account_type`), read/insert/cancel own `borrow_requests`, and read own `borrowings` and `fines`.
  - `admin` role: Full read/write access across inventory, circulation, members, and fines.
- **Role & Account Type Protection:** Users must never be able to self-escalate `role` to `admin` or alter `account_type` from the client.
- **Route Guards:** Frontend routes must enforce authentication and redirect unauthorized users (e.g., non-admins accessing `/admin`).
- **Storage Security:** Book cover uploads restricted to `admin` role; public/authenticated read access for catalog display.
- **Secrets Management:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are exposed to the Vite client; no service-role keys in frontend code.

---

## 9. Future Improvements (Post-Hackathon)

- Official college SSO / LDAP / OAuth integration to replace the demo student login.
- Automated email/in-app reminders for upcoming due dates and overdue books.
- Book reservation waitlist when `available_copies === 0`.
- Barcode / QR code scanning for physical desk circulation.
- Online payment gateway integration for settling fines.
