# BookNest — Supabase Database Setup Guide

This directory contains the PostgreSQL schema, Row Level Security (RLS) policies, and sample book seed data for **BookNest**.

---

## 1. Create a Supabase Project

1. Sign in at [https://supabase.com](https://supabase.com) and click **New Project**.
2. Choose your organization, name the project (e.g., `booknest-library`), set a strong database password, and select a region close to your users.
3. Wait for the project provisioning to finish.
4. From **Project Settings → API**, note your `Project URL` (`VITE_SUPABASE_URL`) and `anon` public key (`VITE_SUPABASE_ANON_KEY`) for later frontend integration. **Never** place the `service_role` key in frontend code or `.env` files exposed to Vite.

---

## 2. Execute the SQL Files

1. Open your Supabase project dashboard and navigate to **SQL Editor** in the left sidebar.
2. Click **New query**, copy the entire contents of `supabase/schema.sql`, and click **Run**.
   - This creates the 7 tables (`profiles`, `student_details`, `visitor_details`, `books`, `borrow_requests`, `borrowings`, `fines`), indexes, triggers, the `generate_public_library_id()` sequence/function, and all RLS policies.
3. Open another **New query**, copy the contents of `supabase/seed.sql`, and click **Run**.
   - This inserts 10 sample college library books safely (`ON CONFLICT (isbn) DO NOTHING`), so re-running it will not create duplicates.

---

## 3. Configure Authentication

1. Go to **Authentication → Providers → Email** in the Supabase dashboard.
2. Ensure **Email** provider is enabled.
   - **Visitors** register and sign in with their email and password. On signup, the `on_auth_user_created` database trigger automatically creates their `profiles` row (`role = 'user'`, `account_type = 'visitor'`) and `visitor_details` row with an auto-generated `public_library_id` (e.g., `LIB-2026-1001`).
   - **Students** use the documented **temporary demo SRN authentication approach** (mapping SRN to a synthetic/demo email in Supabase Auth, with `account_type = 'student'` and `srn` in user metadata). **Actual college passwords are never stored in `student_details` or `profiles`.**
3. For rapid hackathon/exam testing, you may optionally disable **Confirm email** under **Authentication → Providers → Email** if you want immediate sign-in without email verification.

---

## 4. Create an Admin Account Safely

Users **cannot** register themselves as `admin` from the client—the `on_auth_user_created` trigger forces `role = 'user'`, and `trg_profiles_protect_fields` blocks non-admins from changing `role` or `account_type`.

To provision an admin/librarian safely:

1. In the Supabase dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter the librarian's email and password and create the user.
3. Open **SQL Editor** (which runs as a privileged database role where `auth.uid()` is `NULL`) and promote that user:

```sql
UPDATE public.profiles
SET role = 'admin',
    account_type = NULL
WHERE email = 'librarian@booknest.local';
```

*(Replace `'librarian@booknest.local'` with the email you created.)*

---

## 5. Verify Tables and RLS Policies

Run the following verification queries in **SQL Editor**:

```sql
-- Verify all 7 tables exist and have RLS enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Verify RLS policies on all public tables
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Verify seeded books count
SELECT COUNT(*) AS seeded_books FROM public.books;
```
