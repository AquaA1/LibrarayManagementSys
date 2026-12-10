import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeftRight,
  BarChart3,
  BookCopy,
  BookOpen,
  Check,
  Edit2,
  Eye,
  LayoutDashboard,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  SearchInput,
  Tabs,
} from '../../components/ui';
import {
  INITIAL_ADMIN_BOOKS,
  INITIAL_PENDING_REQUESTS,
  MOCK_ADMIN_FINES,
  MOCK_ADMIN_MEMBERS,
  MOCK_RECENT_TRANSACTIONS,
  MOCK_REPORT_SUMMARY,
} from '../../data/mockAdminData';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'inventory', label: 'Book Inventory', icon: BookCopy },
  { id: 'members', label: 'Member Management', icon: Users },
  { id: 'circulation', label: 'Circulation', icon: ArrowLeftRight },
  { id: 'fines', label: 'Overdue & Fines', icon: AlertCircle },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

const EMPTY_BOOK_FORM = {
  title: '',
  author: '',
  isbn: '',
  totalCopies: '1',
  availableCopies: '1',
};

export default function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab = ADMIN_TABS.some((t) => t.id === tabParam) ? tabParam : 'overview';

  // Local state for interactive frontend demonstrations
  const [books, setBooks] = useState(INITIAL_ADMIN_BOOKS);
  const [requests, setRequests] = useState(INITIAL_PENDING_REQUESTS);
  const [memberSearch, setMemberSearch] = useState('');
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

  // Book Add/Edit Modal state
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBookId, setEditingBookId] = useState(null);
  const [bookForm, setBookForm] = useState(EMPTY_BOOK_FORM);
  const [bookErrors, setBookErrors] = useState({});

  // Member Detail Modal state
  const [selectedMember, setSelectedMember] = useState(null);

  const handleTabChange = (nextTab) => {
    setFeedback(null);
    if (nextTab === 'overview') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: nextTab });
    }
  };

  // Overview KPIs derived from current state
  const overviewStats = useMemo(() => {
    const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
    const availableCopies = books.reduce((sum, b) => sum + b.availableCopies, 0);
    const issuedCopies = totalCopies - availableCopies;
    const pendingCount = requests.filter((r) => r.status === 'Pending').length;
    const overdueCount = MOCK_ADMIN_FINES.filter((f) => f.status === 'Unpaid').length;

    return [
      { label: 'Total Books', value: totalCopies, icon: BookCopy },
      { label: 'Total Members', value: MOCK_ADMIN_MEMBERS.length, icon: Users },
      { label: 'Issued Books', value: issuedCopies, icon: ArrowLeftRight },
      { label: 'Available Books', value: availableCopies, icon: BookOpen },
      { label: 'Pending Requests', value: pendingCount, icon: LayoutDashboard },
      { label: 'Overdue Books', value: overdueCount, icon: AlertCircle },
    ];
  }, [books, requests]);

  // Filtered members
  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return MOCK_ADMIN_MEMBERS;
    return MOCK_ADMIN_MEMBERS.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.memberId.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
    );
  }, [memberSearch]);

  // Outstanding fines total in INR
  const outstandingFinesInr = useMemo(
    () =>
      MOCK_ADMIN_FINES.filter((f) => f.status === 'Unpaid').reduce(
        (sum, f) => sum + f.amountInr,
        0
      ),
    []
  );

  // Book CRUD handlers
  const openAddBookModal = () => {
    setEditingBookId(null);
    setBookForm(EMPTY_BOOK_FORM);
    setBookErrors({});
    setBookModalOpen(true);
  };

  const openEditBookModal = (book) => {
    setEditingBookId(book.id);
    setBookForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      totalCopies: String(book.totalCopies),
      availableCopies: String(book.availableCopies),
    });
    setBookErrors({});
    setBookModalOpen(true);
  };

  const handleBookFieldChange = (field) => (event) => {
    const value = event.target.value;
    setBookForm((prev) => ({ ...prev, [field]: value }));
    if (bookErrors[field]) {
      setBookErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateBookForm = () => {
    const errors = {};
    const total = Number(bookForm.totalCopies);
    const available = Number(bookForm.availableCopies);

    if (!bookForm.title.trim()) errors.title = 'Book title is required.';
    if (!bookForm.author.trim()) errors.author = 'Author is required.';
    if (!bookForm.isbn.trim()) errors.isbn = 'ISBN is required.';
    if (!Number.isInteger(total) || total < 1) {
      errors.totalCopies = 'Total copies must be at least 1.';
    }
    if (!Number.isInteger(available) || available < 0 || available > total) {
      errors.availableCopies = 'Available copies must be between 0 and total copies.';
    }
    return errors;
  };

  const handleSaveBook = (event) => {
    event.preventDefault();
    const errors = validateBookForm();
    if (Object.keys(errors).length > 0) {
      setBookErrors(errors);
      return;
    }

    const payload = {
      title: bookForm.title.trim(),
      author: bookForm.author.trim(),
      isbn: bookForm.isbn.trim(),
      totalCopies: Number(bookForm.totalCopies),
      availableCopies: Number(bookForm.availableCopies),
    };

    if (editingBookId) {
      setBooks((prev) =>
        prev.map((b) => (b.id === editingBookId ? { ...b, ...payload } : b))
      );
      setFeedback({ type: 'success', text: `Updated "${payload.title}" in local inventory.` });
    } else {
      const newBook = { id: `ab-${Date.now()}`, ...payload };
      setBooks((prev) => [newBook, ...prev]);
      setFeedback({ type: 'success', text: `Added "${payload.title}" to local inventory.` });
    }

    setBookModalOpen(false);
  };

  const handleDeleteBook = (book) => {
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
    setFeedback({ type: 'success', text: `Removed "${book.title}" from local inventory.` });
  };

  // Circulation Approve / Reject handlers
  const handleRequestDecision = (reqId, decision) => {
    const target = requests.find((r) => r.id === reqId);
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: decision } : r))
    );
    if (target) {
      setFeedback({
        type: 'success',
        text: `${decision} request for "${target.bookTitle}" by ${target.memberName} (local demo state).`,
      });
    }
  };

  return (
    <AdminLayout pageTitle="Admin Dashboard">
      <div className="dashboard">
        <Tabs
          tabs={ADMIN_TABS}
          activeTab={activeTab}
          onChange={handleTabChange}
          ariaLabel="Admin dashboard sections"
        />

        {feedback && (
          <div
            className={`alert-banner alert-banner--${feedback.type}`}
            role="status"
            aria-live="polite"
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss message"
              style={{ color: 'inherit' }}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* 1. Overview */}
        {activeTab === 'overview' && (
          <>
            <section className="kpi-grid--3" aria-label="Library overview metrics">
              {overviewStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.label}>
                    <div className="kpi-card">
                      <div>
                        <div className="kpi-card__label">{stat.label}</div>
                        <div className="kpi-card__value">{stat.value}</div>
                      </div>
                      <div className="kpi-card__icon" aria-hidden="true">
                        <Icon size={18} />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </section>

            <Card title="Recent Transactions" subtitle="Latest book issue and return activity">
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Book Title</th>
                      <th>Action</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_RECENT_TRANSACTIONS.map((tx) => (
                      <tr key={tx.id}>
                        <td style={{ fontWeight: 500 }}>{tx.memberName}</td>
                        <td>{tx.bookTitle}</td>
                        <td>
                          <Badge variant={tx.type === 'Issued' ? 'primary' : 'success'}>
                            {tx.type}
                          </Badge>
                        </td>
                        <td className="mono">{tx.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}

        {/* 2. Book Inventory */}
        {activeTab === 'inventory' && (
          <Card
            title="Book Inventory"
            subtitle="Add, edit, or remove books in local state"
            action={
              <Button variant="primary" size="sm" onClick={openAddBookModal}>
                <Plus size={15} aria-hidden="true" />
                <span>Add Book</span>
              </Button>
            }
          >
            {books.length === 0 ? (
              <EmptyState
                title="No books in inventory"
                description="Add a new book to start managing library inventory."
                action={
                  <Button variant="primary" size="sm" onClick={openAddBookModal}>
                    Add Book
                  </Button>
                }
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Book Title</th>
                      <th>Author</th>
                      <th>ISBN</th>
                      <th>Total Copies</th>
                      <th>Available Copies</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map((book) => (
                      <tr key={book.id}>
                        <td style={{ fontWeight: 500 }}>{book.title}</td>
                        <td>{book.author}</td>
                        <td className="mono">{book.isbn}</td>
                        <td>{book.totalCopies}</td>
                        <td>
                          <Badge variant={book.availableCopies > 0 ? 'success' : 'danger'}>
                            {book.availableCopies}
                          </Badge>
                        </td>
                        <td>
                          <div className="table-actions">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => openEditBookModal(book)}
                              aria-label={`Edit ${book.title}`}
                            >
                              <Edit2 size={14} aria-hidden="true" />
                              <span>Edit</span>
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleDeleteBook(book)}
                              aria-label={`Delete ${book.title}`}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                              <span>Delete</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* 3. Member Management */}
        {activeTab === 'members' && (
          <Card title="Member Management" subtitle="Registered college students and public visitors">
            <div style={{ marginBottom: 'var(--space-md)', maxWidth: '360px' }}>
              <SearchInput
                label="Search Members"
                placeholder="Search by name, ID, or email..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                onClear={() => setMemberSearch('')}
              />
            </div>

            {filteredMembers.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No members match your search"
                description="Try clearing the search query to view all members."
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Member Name</th>
                      <th>Member ID</th>
                      <th>Account Type</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map((member) => (
                      <tr key={member.id}>
                        <td style={{ fontWeight: 500 }}>{member.name}</td>
                        <td className="mono">{member.memberId}</td>
                        <td>
                          <Badge variant={member.accountType === 'Student' ? 'primary' : 'neutral'}>
                            {member.accountType}
                          </Badge>
                        </td>
                        <td>{member.email}</td>
                        <td>
                          <Badge variant={member.status === 'Active' ? 'success' : 'danger'}>
                            {member.status}
                          </Badge>
                        </td>
                        <td>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSelectedMember(member)}
                          >
                            <Eye size={14} aria-hidden="true" />
                            <span>View Details</span>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* 4. Circulation */}
        {activeTab === 'circulation' && (
          <Card
            title="Circulation — Borrow Requests"
            subtitle="Approve or reject member borrow requests in local state"
          >
            {requests.length === 0 ? (
              <EmptyState title="No borrow requests" description="All borrow requests have been processed." />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Member Name</th>
                      <th>Book Title</th>
                      <th>Request Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((req) => (
                      <tr key={req.id}>
                        <td style={{ fontWeight: 500 }}>{req.memberName}</td>
                        <td>{req.bookTitle}</td>
                        <td className="mono">{req.requestDate}</td>
                        <td>
                          <Badge
                            variant={
                              req.status === 'Approved'
                                ? 'success'
                                : req.status === 'Rejected'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {req.status}
                          </Badge>
                        </td>
                        <td>
                          <div className="table-actions">
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={req.status !== 'Pending'}
                              onClick={() => handleRequestDecision(req.id, 'Approved')}
                            >
                              <Check size={14} aria-hidden="true" />
                              <span>Approve</span>
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              disabled={req.status !== 'Pending'}
                              onClick={() => handleRequestDecision(req.id, 'Rejected')}
                            >
                              <X size={14} aria-hidden="true" />
                              <span>Reject</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* 5. Overdue and Fines */}
        {activeTab === 'fines' && (
          <Card title="Overdue and Fines" subtitle="Overdue borrowings and penalty amounts in INR (₹)">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Member Name</th>
                    <th>Book Title</th>
                    <th>Due Date</th>
                    <th>Overdue Days</th>
                    <th>Fine Amount (₹)</th>
                    <th>Payment Status</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_ADMIN_FINES.map((fine) => (
                    <tr key={fine.id}>
                      <td style={{ fontWeight: 500 }}>{fine.memberName}</td>
                      <td>{fine.bookTitle}</td>
                      <td className="mono">{fine.dueDate}</td>
                      <td>{fine.overdueDays} days</td>
                      <td className="mono">₹{fine.amountInr}</td>
                      <td>
                        <Badge variant={fine.status === 'Paid' ? 'success' : 'danger'}>
                          {fine.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* 6. Reports */}
        {activeTab === 'reports' && (
          <>
            <section className="kpi-grid--3" aria-label="Library report summary">
              <Card>
                <div className="kpi-card">
                  <div>
                    <div className="kpi-card__label">Total Borrowing Transactions</div>
                    <div className="kpi-card__value">
                      {MOCK_REPORT_SUMMARY.totalBorrowingTransactions}
                    </div>
                  </div>
                  <div className="kpi-card__icon" aria-hidden="true">
                    <ArrowLeftRight size={18} />
                  </div>
                </div>
              </Card>
              <Card>
                <div className="kpi-card">
                  <div>
                    <div className="kpi-card__label">Total Returns</div>
                    <div className="kpi-card__value">{MOCK_REPORT_SUMMARY.totalReturns}</div>
                  </div>
                  <div className="kpi-card__icon" aria-hidden="true">
                    <BookOpen size={18} />
                  </div>
                </div>
              </Card>
              <Card>
                <div className="kpi-card">
                  <div>
                    <div className="kpi-card__label">Outstanding Fines</div>
                    <div className="kpi-card__value">₹{outstandingFinesInr}</div>
                  </div>
                  <div className="kpi-card__icon" aria-hidden="true">
                    <AlertCircle size={18} />
                  </div>
                </div>
              </Card>
            </section>

            <Card title="Most Borrowed Books" subtitle="Top titles by cumulative checkouts">
              <ul className="activity-list">
                {MOCK_REPORT_SUMMARY.mostBorrowedBooks.map((item, idx) => (
                  <li key={item.title} className="activity-list__item">
                    <div>
                      <div className="activity-list__title">
                        #{idx + 1} {item.title}
                      </div>
                    </div>
                    <Badge variant="neutral">{item.count} borrows</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        )}
      </div>

      {/* Add / Edit Book Modal */}
      <Modal
        isOpen={bookModalOpen}
        onClose={() => setBookModalOpen(false)}
        title={editingBookId ? 'Edit Book' : 'Add Book'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setBookModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="book-inventory-form" variant="primary">
              {editingBookId ? 'Save Changes' : 'Add Book'}
            </Button>
          </>
        }
      >
        <form id="book-inventory-form" className="form-stack" onSubmit={handleSaveBook} noValidate>
          <Input
            label="Book Title"
            placeholder="Enter book title"
            value={bookForm.title}
            onChange={handleBookFieldChange('title')}
            error={bookErrors.title}
            required
          />
          <Input
            label="Author"
            placeholder="Enter author name"
            value={bookForm.author}
            onChange={handleBookFieldChange('author')}
            error={bookErrors.author}
            required
          />
          <Input
            label="ISBN"
            placeholder="e.g., 978-0132350884"
            value={bookForm.isbn}
            onChange={handleBookFieldChange('isbn')}
            error={bookErrors.isbn}
            required
          />
          <div className="form-row-2">
            <Input
              label="Total Copies"
              type="number"
              min="1"
              value={bookForm.totalCopies}
              onChange={handleBookFieldChange('totalCopies')}
              error={bookErrors.totalCopies}
              required
            />
            <Input
              label="Available Copies"
              type="number"
              min="0"
              value={bookForm.availableCopies}
              onChange={handleBookFieldChange('availableCopies')}
              error={bookErrors.availableCopies}
              required
            />
          </div>
        </form>
      </Modal>

      {/* Member Details Modal */}
      <Modal
        isOpen={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
        title={selectedMember?.name || 'Member Details'}
        footer={
          <Button variant="secondary" onClick={() => setSelectedMember(null)}>
            Close
          </Button>
        }
      >
        {selectedMember && (
          <div className="book-modal__details">
            <div className="book-modal__row">
              <strong>Member ID:</strong> <span className="mono">{selectedMember.memberId}</span>
            </div>
            <div className="book-modal__row">
              <strong>Account Type:</strong> {selectedMember.accountType}
            </div>
            <div className="book-modal__row">
              <strong>Email:</strong> {selectedMember.email}
            </div>
            <div className="book-modal__row">
              <strong>Department / Category:</strong> {selectedMember.department}
            </div>
            <div className="book-modal__row">
              <strong>Active Borrowings:</strong> {selectedMember.activeLoans}
            </div>
            <div>
              <Badge variant={selectedMember.status === 'Active' ? 'success' : 'danger'}>
                {selectedMember.status}
              </Badge>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
