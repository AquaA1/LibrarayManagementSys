export const MOCK_MY_REQUESTS = [
  {
    id: 'req-1',
    bookTitle: 'The Pragmatic Programmer',
    requestDate: '2026-12-09',
    status: 'Pending',
    variant: 'warning',
  },
  {
    id: 'req-2',
    bookTitle: 'Operating System Concepts',
    requestDate: '2026-12-03',
    status: 'Approved',
    variant: 'success',
  },
  {
    id: 'req-3',
    bookTitle: 'Designing Data-Intensive Applications',
    requestDate: '2026-11-20',
    status: 'Rejected',
    variant: 'danger',
  },
];

export const MOCK_BORROWING_HISTORY = [
  {
    id: 'hist-1',
    bookTitle: 'Database System Concepts',
    issueDate: '2026-11-12',
    returnDate: '2026-11-26',
  },
  {
    id: 'hist-2',
    bookTitle: 'Computer Networking: A Top-Down Approach',
    issueDate: '2026-10-18',
    returnDate: '2026-11-01',
  },
  {
    id: 'hist-3',
    bookTitle: 'Atomic Habits',
    issueDate: '2026-10-02',
    returnDate: '2026-10-15',
  },
];

export const MOCK_MY_FINES = [
  {
    id: 'fine-1',
    bookTitle: 'Computer Networking: A Top-Down Approach',
    overdueDays: 3,
    amountInr: 60,
    status: 'Paid',
  },
  {
    id: 'fine-2',
    bookTitle: 'Clean Code',
    overdueDays: 2,
    amountInr: 40,
    status: 'Unpaid',
  },
];
