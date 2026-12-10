export const INITIAL_ADMIN_BOOKS = [
  {
    id: 'ab-1',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '978-0132350884',
    totalCopies: 5,
    availableCopies: 4,
  },
  {
    id: 'ab-2',
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    isbn: '978-0262033848',
    totalCopies: 4,
    availableCopies: 2,
  },
  {
    id: 'ab-3',
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    isbn: '978-1449373320',
    totalCopies: 3,
    availableCopies: 0,
  },
  {
    id: 'ab-4',
    title: 'Operating System Concepts',
    author: 'Abraham Silberschatz',
    isbn: '978-1118063330',
    totalCopies: 5,
    availableCopies: 2,
  },
  {
    id: 'ab-5',
    title: 'Database System Concepts',
    author: 'Abraham Silberschatz',
    isbn: '978-0073523323',
    totalCopies: 5,
    availableCopies: 5,
  },
];

export const MOCK_ADMIN_MEMBERS = [
  {
    id: 'mem-1',
    name: 'Aarav Sharma',
    memberId: 'PES1UG23CS042',
    accountType: 'Student',
    email: 'aarav.sharma@college.edu',
    status: 'Active',
    department: 'Computer Science',
    activeLoans: 3,
  },
  {
    id: 'mem-2',
    name: 'Diya Nair',
    memberId: 'PES1UG23EC019',
    accountType: 'Student',
    email: 'diya.nair@college.edu',
    status: 'Active',
    department: 'Electronics',
    activeLoans: 1,
  },
  {
    id: 'mem-3',
    name: 'Rohan Kulkarni',
    memberId: 'LIB-2026-0104',
    accountType: 'Visitor',
    email: 'rohan.k@gmail.com',
    status: 'Active',
    department: 'Public Member',
    activeLoans: 2,
  },
  {
    id: 'mem-4',
    name: 'Meera Iyer',
    memberId: 'LIB-2026-0118',
    accountType: 'Visitor',
    email: 'meera.iyer@yahoo.com',
    status: 'Suspended',
    department: 'Public Member',
    activeLoans: 1,
  },
];

export const INITIAL_PENDING_REQUESTS = [
  {
    id: 'creq-1',
    memberName: 'Aarav Sharma',
    bookTitle: 'The Pragmatic Programmer',
    requestDate: '2026-12-09',
    status: 'Pending',
  },
  {
    id: 'creq-2',
    memberName: 'Diya Nair',
    bookTitle: 'Clean Code',
    requestDate: '2026-12-09',
    status: 'Pending',
  },
  {
    id: 'creq-3',
    memberName: 'Rohan Kulkarni',
    bookTitle: 'Database System Concepts',
    requestDate: '2026-12-08',
    status: 'Pending',
  },
];

export const MOCK_RECENT_TRANSACTIONS = [
  {
    id: 'tx-1',
    memberName: 'Aarav Sharma',
    bookTitle: 'Operating System Concepts',
    type: 'Issued',
    date: '2026-12-04',
  },
  {
    id: 'tx-2',
    memberName: 'Rohan Kulkarni',
    bookTitle: 'Introduction to Algorithms',
    type: 'Issued',
    date: '2026-12-03',
  },
  {
    id: 'tx-3',
    memberName: 'Diya Nair',
    bookTitle: 'Atomic Habits',
    type: 'Returned',
    date: '2026-12-02',
  },
];

export const MOCK_ADMIN_FINES = [
  {
    id: 'af-1',
    memberName: 'Meera Iyer',
    bookTitle: 'Designing Data-Intensive Applications',
    dueDate: '2026-12-01',
    overdueDays: 9,
    amountInr: 180,
    status: 'Unpaid',
  },
  {
    id: 'af-2',
    memberName: 'Aarav Sharma',
    bookTitle: 'Clean Code',
    dueDate: '2026-12-08',
    overdueDays: 2,
    amountInr: 40,
    status: 'Unpaid',
  },
  {
    id: 'af-3',
    memberName: 'Rohan Kulkarni',
    bookTitle: 'Computer Networking: A Top-Down Approach',
    dueDate: '2026-11-25',
    overdueDays: 3,
    amountInr: 60,
    status: 'Paid',
  },
];

export const MOCK_REPORT_SUMMARY = {
  totalBorrowingTransactions: 148,
  totalReturns: 132,
  mostBorrowedBooks: [
    { title: 'Clean Code', count: 29 },
    { title: 'Introduction to Algorithms', count: 24 },
    { title: 'Database System Concepts', count: 19 },
    { title: 'Operating System Concepts', count: 16 },
  ],
};
