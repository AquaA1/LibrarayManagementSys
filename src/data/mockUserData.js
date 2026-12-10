export const MOCK_USER = {
  id: 'user-demo-1',
  name: 'Aarav Sharma',
  accountType: 'student', // 'student' or 'visitor' — both share the exact same dashboard UI
  identifier: 'PES1UG23CS042',
  summary: {
    currentlyBorrowed: 3,
    pendingRequests: 1,
    booksDueSoon: 1,
    outstandingFines: '$0.00',
  },
};

export const MOCK_CURRENT_BORROWINGS = [
  {
    id: 'loan-1',
    title: 'Clean Code',
    issueDate: '2026-11-28',
    dueDate: '2026-12-12',
    status: 'Due Soon',
    variant: 'warning',
  },
  {
    id: 'loan-2',
    title: 'Introduction to Algorithms',
    issueDate: '2026-12-01',
    dueDate: '2026-12-15',
    status: 'Borrowed',
    variant: 'success',
  },
  {
    id: 'loan-3',
    title: 'Operating System Concepts',
    issueDate: '2026-12-04',
    dueDate: '2026-12-18',
    status: 'Borrowed',
    variant: 'success',
  },
];

export const MOCK_RECENT_ACTIVITY = [
  {
    id: 'act-1',
    action: 'Submitted borrow request',
    bookTitle: 'The Pragmatic Programmer',
    date: '2026-12-09',
  },
  {
    id: 'act-2',
    action: 'Issued book',
    bookTitle: 'Operating System Concepts',
    date: '2026-12-04',
  },
  {
    id: 'act-3',
    action: 'Issued book',
    bookTitle: 'Introduction to Algorithms',
    date: '2026-12-01',
  },
  {
    id: 'act-4',
    action: 'Returned book on time',
    bookTitle: 'Database System Concepts',
    date: '2026-11-26',
  },
];

export const MOCK_BOOKS = [
  {
    id: 'book-1',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Software Engineering',
    isbn: '978-0132350884',
    availableCopies: 4,
    totalCopies: 5,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg',
    description:
      'A handbook of agile software craftsmanship covering naming, functions, formatting, unit testing, and refactoring.',
  },
  {
    id: 'book-2',
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    category: 'Computer Science',
    isbn: '978-0262033848',
    availableCopies: 2,
    totalCopies: 4,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780262033848-M.jpg',
    description:
      'Comprehensive textbook covering data structures, sorting, graph algorithms, dynamic programming, and complexity analysis.',
  },
  {
    id: 'book-3',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    category: 'Systems',
    isbn: '978-1449373320',
    availableCopies: 0,
    totalCopies: 3,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781449373320-M.jpg',
    description:
      'Explores the principles behind reliable, scalable, and maintainable distributed data systems.',
  },
  {
    id: 'book-4',
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    category: 'Software Engineering',
    isbn: '978-0135957059',
    availableCopies: 3,
    totalCopies: 3,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780135957059-M.jpg',
    description:
      'Practical advice on software architecture, debugging, automation, and career-long engineering habits.',
  },
  {
    id: 'book-5',
    title: 'Operating System Concepts',
    author: 'Abraham Silberschatz',
    category: 'Systems',
    isbn: '978-1118063330',
    availableCopies: 2,
    totalCopies: 5,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781118063330-M.jpg',
    description:
      'Foundational guide to processes, threads, CPU scheduling, memory management, and file systems.',
  },
  {
    id: 'book-6',
    title: 'Database System Concepts',
    author: 'Abraham Silberschatz',
    category: 'Databases',
    isbn: '978-0073523323',
    availableCopies: 5,
    totalCopies: 5,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780073523323-M.jpg',
    description:
      'Covers relational models, SQL, transaction management, indexing, and query optimization.',
  },
  {
    id: 'book-7',
    title: 'Computer Networking: A Top-Down Approach',
    author: 'James F. Kurose & Keith W. Ross',
    category: 'Networking',
    isbn: '978-0133594140',
    availableCopies: 0,
    totalCopies: 2,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780133594140-M.jpg',
    description:
      'Clear top-down exploration of application, transport, network, and link layers of the Internet.',
  },
  {
    id: 'book-8',
    title: 'Artificial Intelligence: A Modern Approach',
    author: 'Stuart Russell & Peter Norvig',
    category: 'Computer Science',
    isbn: '978-0136042594',
    availableCopies: 1,
    totalCopies: 3,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780136042594-M.jpg',
    description:
      'Standard reference on intelligent agents, search, knowledge representation, probabilistic reasoning, and machine learning.',
  },
  {
    id: 'book-9',
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'General',
    isbn: '978-0735211292',
    availableCopies: 3,
    totalCopies: 4,
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg',
    description:
      'Practical framework for building good habits, breaking bad ones, and mastering small daily improvements.',
  },
];
