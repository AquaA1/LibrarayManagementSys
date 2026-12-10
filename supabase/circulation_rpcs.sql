-- ============================================================================
-- BookNest — Circulation RPCs (Atomic Issue, Return & Overdue Fine Calculation)
-- ============================================================================
-- Run this SQL in the Supabase SQL Editor before testing book approval,
-- issuing, returns, and overdue fine generation.

-- 1. Atomically approve a pending borrow request (optional) and issue a book (admin-only).
-- Locks the borrow_request (if provided) and the book row inside one transaction.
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
  v_req_status text;
  v_req_user_id uuid;
  v_req_book_id uuid;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  IF p_user_id IS NULL OR p_book_id IS NULL OR p_due_date IS NULL THEN
    RAISE EXCEPTION 'Missing required parameters: p_user_id, p_book_id, and p_due_date are required';
  END IF;

  IF p_request_id IS NOT NULL THEN
    SELECT status, user_id, book_id
    INTO v_req_status, v_req_user_id, v_req_book_id
    FROM public.borrow_requests
    WHERE id = p_request_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Borrow request not found';
    END IF;

    IF v_req_status <> 'pending' THEN
      RAISE EXCEPTION 'Only pending requests can be approved';
    END IF;

    IF v_req_user_id <> p_user_id OR v_req_book_id <> p_book_id THEN
      RAISE EXCEPTION 'Borrow request does not match the specified user or book';
    END IF;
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
    WHERE id = p_request_id;
  END IF;

  RETURN v_borrowing_id;
END;
$$;

-- 2. Atomically return a borrowed book and calculate overdue fines (admin-only).
-- Locks the borrowing row so it cannot be returned twice and increments available_copies once.
CREATE OR REPLACE FUNCTION public.return_book(
  p_borrowing_id uuid,
  p_return_date date DEFAULT CURRENT_DATE,
  p_fine_per_day numeric DEFAULT 20
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_book_id uuid;
  v_due_date date;
  v_status text;
  v_overdue_days integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT user_id, book_id, due_date, status
  INTO v_user_id, v_book_id, v_due_date, v_status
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

  v_overdue_days := GREATEST(0, p_return_date - v_due_date);

  IF v_overdue_days > 0 THEN
    INSERT INTO public.fines (user_id, borrowing_id, amount, overdue_days, payment_status)
    VALUES (
      v_user_id,
      p_borrowing_id,
      v_overdue_days * p_fine_per_day,
      v_overdue_days,
      'unpaid'
    )
    ON CONFLICT (borrowing_id) DO NOTHING;
  END IF;
END;
$$;

-- 3. Restrict RPC execution privileges (admin check still runs inside each function)
REVOKE ALL ON FUNCTION public.issue_book(uuid, uuid, date, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.return_book(uuid, date, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.issue_book(uuid, uuid, date, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.return_book(uuid, date, numeric) TO authenticated;

-- 4. Duplicate active-loan protection
-- Fail safely without modifying data if duplicate active borrowings already exist.
DO $$
DECLARE
  v_conflict_count integer;
BEGIN
  SELECT COUNT(*)
  INTO v_conflict_count
  FROM (
    SELECT user_id, book_id
    FROM public.borrowings
    WHERE status IN ('borrowed', 'overdue')
    GROUP BY user_id, book_id
    HAVING COUNT(*) > 1
  ) duplicates;

  IF v_conflict_count > 0 THEN
    RAISE EXCEPTION 'Cannot create uq_borrowings_active_user_book: % duplicate active (user_id, book_id) pair(s) exist in public.borrowings', v_conflict_count;
  END IF;
END;
$$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_borrowings_active_user_book
  ON public.borrowings (user_id, book_id)
  WHERE status IN ('borrowed', 'overdue');
