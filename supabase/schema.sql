-- ============================================================================
-- BookNest — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Sequence & Helper for Unique Visitor Public Library ID
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.visitor_library_id_seq START WITH 1001;

CREATE OR REPLACE FUNCTION public.generate_public_library_id()
RETURNS text
LANGUAGE sql
VOLATILE
AS $$
  SELECT 'LIB-' || to_char(CURRENT_DATE, 'YYYY') || '-' || lpad(nextval('public.visitor_library_id_seq')::text, 4, '0');
$$;

-- ----------------------------------------------------------------------------
-- 2. Tables
-- ----------------------------------------------------------------------------

-- Core user profile linked 1:1 to Supabase Auth (auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  phone text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  account_type text CHECK (account_type IN ('student', 'visitor')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_user_must_have_account_type
    CHECK (role = 'admin' OR account_type IS NOT NULL)
);

-- Student-specific details (never stores college passwords)
CREATE TABLE IF NOT EXISTS public.student_details (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  srn text NOT NULL UNIQUE,
  department text NOT NULL,
  semester integer NOT NULL CHECK (semester BETWEEN 1 AND 12)
);

-- Public visitor-specific details with database-generated Public Library ID
CREATE TABLE IF NOT EXISTS public.visitor_details (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  public_library_id text NOT NULL UNIQUE DEFAULT public.generate_public_library_id(),
  address text NOT NULL
);

-- Library book catalog & inventory
CREATE TABLE IF NOT EXISTS public.books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  isbn text NOT NULL UNIQUE,
  category text NOT NULL,
  description text,
  cover_url text,
  total_copies integer NOT NULL DEFAULT 1 CHECK (total_copies >= 0),
  available_copies integer NOT NULL DEFAULT 1 CHECK (available_copies >= 0 AND available_copies <= total_copies),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Borrow requests submitted by students/visitors
CREATE TABLE IF NOT EXISTS public.borrow_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  request_date timestamptz NOT NULL DEFAULT now()
);

-- Issued and returned book loans
CREATE TABLE IF NOT EXISTS public.borrowings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE RESTRICT,
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date NOT NULL,
  return_date date,
  status text NOT NULL DEFAULT 'borrowed' CHECK (status IN ('borrowed', 'returned', 'overdue')),
  CONSTRAINT borrowings_due_after_issue CHECK (due_date >= issue_date),
  CONSTRAINT borrowings_return_after_issue CHECK (return_date IS NULL OR return_date >= issue_date),
  CONSTRAINT borrowings_id_user_unique UNIQUE (id, user_id)
);

-- Late return fines (INR)
CREATE TABLE IF NOT EXISTS public.fines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  borrowing_id uuid NOT NULL UNIQUE,
  amount numeric(10, 2) NOT NULL CHECK (amount >= 0),
  overdue_days integer NOT NULL CHECK (overdue_days >= 0),
  payment_status text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('paid', 'unpaid')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fines_borrowing_owner_fk
    FOREIGN KEY (borrowing_id, user_id)
    REFERENCES public.borrowings(id, user_id)
    ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 3. Indexes
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_books_category ON public.books(category);
CREATE INDEX IF NOT EXISTS idx_books_title ON public.books(title);
CREATE INDEX IF NOT EXISTS idx_borrow_requests_user_id ON public.borrow_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_borrow_requests_status ON public.borrow_requests(status);
CREATE UNIQUE INDEX IF NOT EXISTS uq_borrow_requests_pending_user_book
  ON public.borrow_requests (user_id, book_id)
  WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_borrowings_user_id ON public.borrowings(user_id);
CREATE INDEX IF NOT EXISTS idx_borrowings_status ON public.borrowings(status);
CREATE INDEX IF NOT EXISTS idx_fines_user_id ON public.fines(user_id);
CREATE INDEX IF NOT EXISTS idx_fines_payment_status ON public.fines(payment_status);

-- ----------------------------------------------------------------------------
-- 4. Security Helpers & Triggers
-- ----------------------------------------------------------------------------

-- Helper function to check admin role without causing RLS recursion on profiles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Prevent non-admin users from escalating role or changing account_type
CREATE OR REPLACE FUNCTION public.prevent_protected_profile_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Unauthorized: role cannot be modified by user';
    END IF;
    IF NEW.account_type IS DISTINCT FROM OLD.account_type THEN
      RAISE EXCEPTION 'Unauthorized: account_type cannot be modified by user';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_protect_fields ON public.profiles;
CREATE TRIGGER trg_profiles_protect_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_protected_profile_changes();

-- Automatically provision profile & role-specific details on Supabase Auth signup
-- Always forces role = 'user' so clients can never self-register as admin
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_account_type text;
  v_full_name text;
BEGIN
  v_account_type := COALESCE(NEW.raw_user_meta_data ->> 'account_type', 'visitor');
  IF v_account_type NOT IN ('student', 'visitor') THEN
    v_account_type := 'visitor';
  END IF;

  v_full_name := COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''), split_part(NEW.email, '@', 1));

  INSERT INTO public.profiles (id, full_name, email, phone, role, account_type)
  VALUES (
    NEW.id,
    v_full_name,
    NEW.email,
    NEW.raw_user_meta_data ->> 'phone',
    'user',
    v_account_type
  );

  IF v_account_type = 'visitor' THEN
    INSERT INTO public.visitor_details (user_id, address)
    VALUES (
      NEW.id,
      COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'address', ''), 'Not provided')
    );
  ELSIF v_account_type = 'student' AND NULLIF(NEW.raw_user_meta_data ->> 'srn', '') IS NOT NULL THEN
    INSERT INTO public.student_details (user_id, srn, department, semester)
    VALUES (
      NEW.id,
      NEW.raw_user_meta_data ->> 'srn',
      COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'department', ''), 'General'),
      COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'semester', '')::integer, 1)
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.borrow_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.borrowings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fines ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

CREATE POLICY "profiles_insert_admin"
  ON public.profiles FOR INSERT
  WITH CHECK (public.is_admin());

-- student_details
CREATE POLICY "student_details_select_own_or_admin"
  ON public.student_details FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "student_details_update_own_or_admin"
  ON public.student_details FOR UPDATE
  USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "student_details_insert_admin"
  ON public.student_details FOR INSERT
  WITH CHECK (public.is_admin());

-- visitor_details
CREATE POLICY "visitor_details_select_own_or_admin"
  ON public.visitor_details FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "visitor_details_update_own_or_admin"
  ON public.visitor_details FOR UPDATE
  USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "visitor_details_insert_admin"
  ON public.visitor_details FOR INSERT
  WITH CHECK (public.is_admin());

-- books (public read, admin write)
CREATE POLICY "books_select_public"
  ON public.books FOR SELECT
  USING (true);

CREATE POLICY "books_insert_admin"
  ON public.books FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "books_update_admin"
  ON public.books FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "books_delete_admin"
  ON public.books FOR DELETE
  USING (public.is_admin());

-- borrow_requests (users can read own and insert pending requests; only admin can approve/reject)
CREATE POLICY "borrow_requests_select_own_or_admin"
  ON public.borrow_requests FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "borrow_requests_insert_own_pending"
  ON public.borrow_requests FOR INSERT
  WITH CHECK (user_id = auth.uid() AND status = 'pending');

CREATE POLICY "borrow_requests_update_admin"
  ON public.borrow_requests FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "borrow_requests_delete_admin"
  ON public.borrow_requests FOR DELETE
  USING (public.is_admin());

-- borrowings (users read own; only admin can issue/return/modify)
CREATE POLICY "borrowings_select_own_or_admin"
  ON public.borrowings FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "borrowings_insert_admin"
  ON public.borrowings FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "borrowings_update_admin"
  ON public.borrowings FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "borrowings_delete_admin"
  ON public.borrowings FOR DELETE
  USING (public.is_admin());

-- fines (users read own; only admin can create/update/delete)
CREATE POLICY "fines_select_own_or_admin"
  ON public.fines FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "fines_insert_admin"
  ON public.fines FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "fines_update_admin"
  ON public.fines FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "fines_delete_admin"
  ON public.fines FOR DELETE
  USING (public.is_admin());


-- ----------------------------------------------------------------------------
-- 6. Circulation RPC Functions (Atomic Issue & Return Integrity)
-- ----------------------------------------------------------------------------

-- Atomically issue a book to a user (admin-only).
-- Locks the book row to guarantee available_copies > 0 and decrements it once.
CREATE OR REPLACE FUNCTION public.issue_book(
  p_user_id uuid,
  p_book_id uuid,
  p_due_date date,
  p_request_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_available integer;
  v_borrowing_id uuid;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT available_copies
  INTO v_available
  FROM public.books
  WHERE id = p_book_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Book not found';
  END IF;

  IF v_available <= 0 THEN
    RAISE EXCEPTION 'No available copies for this book';
  END IF;

  UPDATE public.books
  SET available_copies = available_copies - 1
  WHERE id = p_book_id;

  INSERT INTO public.borrowings (user_id, book_id, due_date, status)
  VALUES (p_user_id, p_book_id, p_due_date, 'borrowed')
  RETURNING id INTO v_borrowing_id;

  IF p_request_id IS NOT NULL THEN
    UPDATE public.borrow_requests
    SET status = 'approved'
    WHERE id = p_request_id AND status = 'pending';
  END IF;

  RETURN v_borrowing_id;
END;
$$;

-- Atomically return a borrowed book (admin-only).
-- Locks the borrowing row so it cannot be returned twice and increments available_copies once.
CREATE OR REPLACE FUNCTION public.return_book(
  p_borrowing_id uuid,
  p_return_date date DEFAULT CURRENT_DATE
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_book_id uuid;
  v_status text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT book_id, status
  INTO v_book_id, v_status
  FROM public.borrowings
  WHERE id = p_borrowing_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Borrowing record not found';
  END IF;

  IF v_status = 'returned' THEN
    RAISE EXCEPTION 'Borrowing has already been returned';
  END IF;

  UPDATE public.borrowings
  SET status = 'returned',
      return_date = p_return_date
  WHERE id = p_borrowing_id;

  UPDATE public.books
  SET available_copies = available_copies + 1
  WHERE id = v_book_id;
END;
$$;
