-- ============================================================================
-- BookNest — Complete Least-Privilege PostgreSQL Permissions Fix
-- ============================================================================
-- Run this script in the Supabase SQL Editor.
-- It configures table-level GRANT/REVOKE privileges while keeping all existing
-- Row Level Security (RLS) policies enabled and enforced.

-- ----------------------------------------------------------------------------
-- 1. Schema Usage
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. Public Catalog (books)
--    - Anonymous users: read-only catalog browsing
--    - Authenticated users: read catalog; admins can INSERT/UPDATE/DELETE via RLS
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.books FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.books TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.books TO authenticated;

-- ----------------------------------------------------------------------------
-- 3. Member Profiles & Role-Specific Details
--    - Anonymous users: NO access to private member tables
--    - Authenticated users: read/update own rows via RLS (protected fields
--      guarded by trg_profiles_protect_fields); admins can read all via RLS
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

REVOKE ALL ON public.student_details FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.student_details TO authenticated;

REVOKE ALL ON public.visitor_details FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.visitor_details TO authenticated;

-- ----------------------------------------------------------------------------
-- 4. Borrow Requests
--    - Anonymous users: NO access
--    - Authenticated users: SELECT own + INSERT own pending requests via RLS;
--      only admins can UPDATE (approve/reject) or DELETE via RLS
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.borrow_requests FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.borrow_requests TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. Borrowings
--    - Anonymous users: NO access
--    - Authenticated users: SELECT own (or all if admin) via RLS
--    - Writes are performed exclusively through SECURITY DEFINER RPCs
--      (issue_book and return_book)
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.borrowings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.borrowings TO authenticated;

-- ----------------------------------------------------------------------------
-- 6. Fines
--    - Anonymous users: NO access
--    - Authenticated users: SELECT own (or all if admin) via RLS;
--      only admins can UPDATE payment_status via RLS
-- ----------------------------------------------------------------------------
REVOKE ALL ON public.fines FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.fines TO authenticated;

-- ----------------------------------------------------------------------------
-- 7. Functions / RPC Execution Privileges
-- ----------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE ALL ON FUNCTION public.issue_book(uuid, uuid, date, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.issue_book(uuid, uuid, date, uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.return_book(uuid, date, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.return_book(uuid, date, numeric) TO authenticated;
