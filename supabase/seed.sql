-- ============================================================================
-- BookNest — Idempotent Sample Book Seed Data (10 College Library Books)
-- ============================================================================
-- Safe to run multiple times: uses ON CONFLICT (isbn) DO NOTHING.
-- Does NOT create fake auth users or store passwords.

INSERT INTO public.books (
  title,
  author,
  isbn,
  category,
  description,
  cover_url,
  total_copies,
  available_copies
)
VALUES
  (
    'Clean Code',
    'Robert C. Martin',
    '978-0132350884',
    'Software Engineering',
    'A handbook of agile software craftsmanship covering naming, functions, formatting, unit testing, and refactoring.',
    'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg',
    5,
    4
  ),
  (
    'Introduction to Algorithms',
    'Thomas H. Cormen',
    '978-0262033848',
    'Computer Science',
    'Comprehensive textbook covering data structures, sorting, graph algorithms, dynamic programming, and complexity analysis.',
    'https://covers.openlibrary.org/b/isbn/9780262033848-M.jpg',
    4,
    2
  ),
  (
    'Designing Data-Intensive Applications',
    'Martin Kleppmann',
    '978-1449373320',
    'Systems',
    'Explores the principles behind reliable, scalable, and maintainable distributed data systems.',
    'https://covers.openlibrary.org/b/isbn/9781449373320-M.jpg',
    3,
    0
  ),
  (
    'The Pragmatic Programmer',
    'Andrew Hunt & David Thomas',
    '978-0135957059',
    'Software Engineering',
    'Practical advice on software architecture, debugging, automation, and career-long engineering habits.',
    'https://covers.openlibrary.org/b/isbn/9780135957059-M.jpg',
    3,
    3
  ),
  (
    'Operating System Concepts',
    'Abraham Silberschatz',
    '978-1118063330',
    'Systems',
    'Foundational guide to processes, threads, CPU scheduling, memory management, and file systems.',
    'https://covers.openlibrary.org/b/isbn/9781118063330-M.jpg',
    5,
    2
  ),
  (
    'Database System Concepts',
    'Abraham Silberschatz',
    '978-0073523323',
    'Databases',
    'Covers relational models, SQL, transaction management, indexing, and query optimization.',
    'https://covers.openlibrary.org/b/isbn/9780073523323-M.jpg',
    5,
    5
  ),
  (
    'Computer Networking: A Top-Down Approach',
    'James F. Kurose & Keith W. Ross',
    '978-0133594140',
    'Networking',
    'Clear top-down exploration of application, transport, network, and link layers of the Internet.',
    'https://covers.openlibrary.org/b/isbn/9780133594140-M.jpg',
    2,
    0
  ),
  (
    'Artificial Intelligence: A Modern Approach',
    'Stuart Russell & Peter Norvig',
    '978-0136042594',
    'Computer Science',
    'Standard reference on intelligent agents, search, knowledge representation, probabilistic reasoning, and machine learning.',
    'https://covers.openlibrary.org/b/isbn/9780136042594-M.jpg',
    3,
    1
  ),
  (
    'Atomic Habits',
    'James Clear',
    '978-0735211292',
    'General',
    'Practical framework for building good habits, breaking bad ones, and mastering small daily improvements.',
    'https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg',
    4,
    3
  ),
  (
    'Computer Organization and Design',
    'David A. Patterson & John L. Hennessy',
    '978-0124077263',
    'Computer Architecture',
    'Covers instruction sets, pipelining, memory hierarchies, and processor architecture fundamentals.',
    'https://covers.openlibrary.org/b/isbn/9780124077263-M.jpg',
    4,
    4
  )
ON CONFLICT (isbn) DO NOTHING;
