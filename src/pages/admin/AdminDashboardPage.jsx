import { useCallback, useEffect, useMemo, useState } from 'react';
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
  RotateCcw,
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
  LoadingSpinner,
  Modal,
  SearchInput,
  Tabs,
} from '../../components/ui';
import { supabase } from '../../lib/supabase';
import { MOCK_REPORT_SUMMARY } from '../../data/mockAdminData';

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
  category: '',
  description: '',
  totalCopies: '1',
  availableCopies: '1',
};

function formatDate(value) {
  if (!value) return '—';
  return String(value).slice(0, 10);
}

function formatStatusLabel(status) {
  if (!status) return '';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function computeDueDateIso(accountType) {
  const days = accountType === 'student' ? 14 : 7;
  const due = new Date();
  due.setDate(due.getDate() + days);
  return due.toISOString().slice(0, 10);
}

export default function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab = ADMIN_TABS.some((t) => t.id === tabParam) ? tabParam : 'overview';

  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [borrowings, setBorrowings] = useState([]);
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [memberSearch, setMemberSearch] = useState('');
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }
  const [busyActionId, setBusyActionId] = useState(null);

  // Book Add/Edit Modal state
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBookId, setEditingBookId] = useState(null);
  const [bookForm, setBookForm] = useState(EMPTY_BOOK_FORM);
  const [bookErrors, setBookErrors] = useState({});
  const [isSavingBook, setIsSavingBook] = useState(false);

  // Delete Confirmation Modal state
  const [bookToDelete, setBookToDelete] = useState(null);
  const [isDeletingBook, setIsDeletingBook] = useState(false);

  // Member Detail Modal state
  const [selectedMember, setSelectedMember] = useState(null);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setLoadError('');

    const [booksRes, membersRes, requestsRes, borrowingsRes, finesRes] = await Promise.all([
      supabase
        .from('books')
        .select('id, title, author, isbn, category, description, total_copies, available_copies')
        .order('created_at', { ascending: false }),
      supabase
        .from('profiles')
        .select('id, full_name, email, account_type, role, created_at, student_details(srn), visitor_details(public_library_id)')
        .eq('role', 'user')
        .order('created_at', { ascending: false }),
      supabase
        .from('borrow_requests')
        .select('id, user_id, book_id, status, request_date, profiles(full_name, email, account_type), books(title, available_copies)')
        .order('request_date', { ascending: false }),
      supabase
        .from('borrowings')
        .select('id, user_id, book_id, issue_date, due_date, return_date, status, profiles(full_name), books(title)')
        .order('issue_date', { ascending: false }),
      supabase
        .from('fines')
        .select('id, user_id, borrowing_id, amount, overdue_days, payment_status, created_at, profiles(full_name), borrowings(due_date, books(title))')
        .order('created_at', { ascending: false }),
    ]);

    const firstError =
      booksRes.error ||
      membersRes.error ||
      requestsRes.error ||
      borrowingsRes.error ||
      finesRes.error;

    if (firstError) {
      setLoadError(firstError.message || 'Failed to load admin data from Supabase.');
    } else {
      setBooks(booksRes.data || []);
      setMembers(membersRes.data || []);
      setRequests(requestsRes.data || []);
      setBorrowings(borrowingsRes.data || []);
      setFines(finesRes.data || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleTabChange = (nextTab) => {
    setFeedback(null);
    if (nextTab === 'overview') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: nextTab });
    }
  };

  // Overview KPIs derived from live Supabase state
  const overviewStats = useMemo(() => {
    const totalCopies = books.reduce((sum, b) => sum + Number(b.total_copies || 0), 0);
    const availableCopies = books.reduce((sum, b) => sum + Number(b.available_copies || 0), 0);
    const pendingCount = requests.filter((r) => r.status === 'pending').length;
    const activeBorrowedCount = borrowings.filter(
      (b) => b.status === 'borrowed' || b.status === 'overdue'
    ).length;
    const overdueCount = borrowings.filter((b) => b.status === 'overdue').length;

    return [
      { label: 'Total Books', value: totalCopies, icon: BookCopy },
      { label: 'Total Registered Members', value: members.length, icon: Users },
      { label: 'Pending Borrow Requests', value: pendingCount, icon: LayoutDashboard },
      { label: 'Currently Borrowed Books', value: activeBorrowedCount, icon: ArrowLeftRight },
      { label: 'Available Copies', value: availableCopies, icon: BookOpen },
      { label: 'Overdue Books', value: overdueCount, icon: AlertCircle },
    ];
  }, [books, members, requests, borrowings]);

  const normalizedMembers = useMemo(
    () =>
      members.map((m) => {
        const studentRow = Array.isArray(m.student_details)
          ? m.student_details[0]
          : m.student_details;
        const visitorRow = Array.isArray(m.visitor_details)
          ? m.visitor_details[0]
          : m.visitor_details;
        const memberIdentifier =
          m.account_type === 'student'
            ? studentRow?.srn || '—'
            : visitorRow?.public_library_id || '—';

        return {
          id: m.id,
          name: m.full_name,
          email: m.email,
          accountType: m.account_type === 'student' ? 'Student' : 'Visitor',
          memberId: memberIdentifier,
          createdAt: formatDate(m.created_at),
        };
      }),
    [members]
  );

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return normalizedMembers;
    return normalizedMembers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.memberId.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
    );
  }, [memberSearch, normalizedMembers]);

  const activeBorrowings = useMemo(
    () => borrowings.filter((b) => b.status !== 'returned'),
    [borrowings]
  );

  const outstandingFinesInr = useMemo(
    () =>
      fines
        .filter((f) => f.payment_status === 'unpaid')
        .reduce((sum, f) => sum + Number(f.amount || 0), 0),
    [fines]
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
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      category: book.category || '',
      description: book.description || '',
      totalCopies: String(book.total_copies ?? 1),
      availableCopies: String(book.available_copies ?? 1),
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
    if (!bookForm.category.trim()) errors.category = 'Category is required.';
    if (!Number.isInteger(total) || total < 1) {
      errors.totalCopies = 'Total copies must be at least 1.';
    }
    if (!Number.isInteger(available) || available < 0 || available > total) {
      errors.availableCopies = 'Available copies must be between 0 and total copies.';
    }
    return errors;
  };

  const handleSaveBook = async (event) => {
    event.preventDefault();
    const errors = validateBookForm();
    if (Object.keys(errors).length > 0) {
      setBookErrors(errors);
      return;
    }

    setIsSavingBook(true);
    setFeedback(null);

    const payload = {
      title: bookForm.title.trim(),
      author: bookForm.author.trim(),
      isbn: bookForm.isbn.trim(),
      category: bookForm.category.trim(),
      description: bookForm.description.trim() || null,
      total_copies: Number(bookForm.totalCopies),
      available_copies: Number(bookForm.availableCopies),
    };

    try {
      if (editingBookId) {
        const { data, error } = await supabase
          .from('books')
          .update(payload)
          .eq('id', editingBookId)
          .select('id, title, author, isbn, category, description, total_copies, available_copies')
          .single();

        if (error) {
          setFeedback({ type: 'error', text: error.message });
          return;
        }

        setBooks((prev) => prev.map((b) => (b.id === editingBookId ? data : b)));
        setFeedback({ type: 'success', text: `Updated "${data.title}" in book inventory.` });
      } else {
        const { data, error } = await supabase
          .from('books')
          .insert(payload)
          .select('id, title, author, isbn, category, description, total_copies, available_copies')
          .single();

        if (error) {
          setFeedback({ type: 'error', text: error.message });
          return;
        }

        setBooks((prev) => [data, ...prev]);
        setFeedback({ type: 'success', text: `Added "${data.title}" to book inventory.` });
      }

      setBookModalOpen(false);
    } finally {
      setIsSavingBook(false);
    }
  };

  const confirmDeleteBook = async () => {
    if (!bookToDelete) return;
    setIsDeletingBook(true);
    setFeedback(null);

    try {
      const { error } = await supabase
        .from('books')
        .delete()
        .eq('id', bookToDelete.id);

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        return;
      }

      setBooks((prev) => prev.filter((b) => b.id !== bookToDelete.id));
      setFeedback({ type: 'success', text: `Deleted "${bookToDelete.title}" from inventory.` });
      setBookToDelete(null);
    } finally {
      setIsDeletingBook(false);
    }
  };

  // Circulation: Approve / Reject Borrow Requests
  const handleApproveRequest = async (req) => {
    if (req.books?.available_copies <= 0) {
      setFeedback({
        type: 'error',
        text: `Cannot issue "${req.books?.title || 'book'}": no available copies.`,
      });
      return;
    }

    setBusyActionId(req.id);
    setFeedback(null);

    try {
      const dueDate = computeDueDateIso(req.profiles?.account_type);
      const { error } = await supabase.rpc('issue_book', {
        p_user_id: req.user_id,
        p_book_id: req.book_id,
        p_due_date: dueDate,
        p_request_id: req.id,
      });

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        return;
      }

      await fetchAdminData();
      setFeedback({
        type: 'success',
        text: `Approved and issued "${req.books?.title || 'book'}" to ${req.profiles?.full_name || 'member'} (Due: ${dueDate}).`,
      });
    } finally {
      setBusyActionId(null);
    }
  };

  const handleRejectRequest = async (req) => {
    setBusyActionId(req.id);
    setFeedback(null);

    try {
      const { error } = await supabase
        .from('borrow_requests')
        .update({ status: 'rejected' })
        .eq('id', req.id);

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        return;
      }

      setRequests((prev) =>
        prev.map((r) => (r.id === req.id ? { ...r, status: 'rejected' } : r))
      );
      setFeedback({
        type: 'success',
        text: `Rejected borrow request for "${req.books?.title || 'book'}".`,
      });
    } finally {
      setBusyActionId(null);
    }
  };

  // Circulation: Mark Active Borrowing as Returned
  const handleReturnBook = async (loan) => {
    setBusyActionId(loan.id);
    setFeedback(null);

    try {
      const { error } = await supabase.rpc('return_book', {
        p_borrowing_id: loan.id,
      });

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        return;
      }

      await fetchAdminData();
      setFeedback({
        type: 'success',
        text: `Marked "${loan.books?.title || 'book'}" as returned.`,
      });
    } finally {
      setBusyActionId(null);
    }
  };

  // Fines: Mark Fine as Paid
  const handleMarkFinePaid = async (fine) => {
    setBusyActionId(fine.id);
    setFeedback(null);

    try {
      const { error } = await supabase
        .from('fines')
        .update({ payment_status: 'paid' })
        .eq('id', fine.id);

      if (error) {
        setFeedback({ type: 'error', text: error.message });
        return;
      }

      setFines((prev) =>
        prev.map((f) => (f.id === fine.id ? { ...f, payment_status: 'paid' } : f))
      );
      setFeedback({
        type: 'success',
        text: `Marked ₹${fine.amount} fine for ${fine.profiles?.full_name || 'member'} as paid.`,
      });
    } finally {
      setBusyActionId(null);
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

        {loading && (
          <Card>
            <LoadingSpinner label="Loading library data from Supabase..." centered />
          </Card>
        )}

        {!loading && loadError && (
          <EmptyState
            icon={AlertCircle}
            title="Unable to load admin dashboard"
            description={loadError}
            action={
              <Button variant="secondary" size="sm" onClick={fetchAdminData}>
                Retry
              </Button>
            }
          />
        )}

        {/* 1. Overview */}
        {!loading && !loadError && activeTab === 'overview' && (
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

            <Card title="Recent Borrowings" subtitle="Latest issued and returned book records">
              {borrowings.length === 0 ? (
                <EmptyState
                  title="No borrowing transactions yet"
                  description="Issued and returned books will appear here."
                />
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Member</th>
                        <th>Book Title</th>
                        <th>Status</th>
                        <th>Issue Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {borrowings.slice(0, 6).map((tx) => (
                        <tr key={tx.id}>
                          <td style={{ fontWeight: 500 }}>
                            {tx.profiles?.full_name || 'Member'}
                          </td>
                          <td>{tx.books?.title || 'Untitled Book'}</td>
                          <td>
                            <Badge
                              variant={
                                tx.status === 'returned'
                                  ? 'success'
                                  : tx.status === 'overdue'
                                    ? 'danger'
                                    : 'primary'
                              }
                            >
                              {formatStatusLabel(tx.status)}
                            </Badge>
                          </td>
                          <td className="mono">{formatDate(tx.issue_date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}

        {/* 2. Book Inventory */}
        {!loading && !loadError && activeTab === 'inventory' && (
          <Card
            title="Book Inventory"
            subtitle="Manage books stored in Supabase public.books"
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
                      <th>Category</th>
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
                        <td>{book.category}</td>
                        <td className="mono">{book.isbn}</td>
                        <td>{book.total_copies}</td>
                        <td>
                          <Badge variant={book.available_copies > 0 ? 'success' : 'danger'}>
                            {book.available_copies}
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
                              onClick={() => setBookToDelete(book)}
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
        {!loading && !loadError && activeTab === 'members' && (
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
                title="No members found"
                description="Registered students and visitors will appear here."
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Member Name</th>
                      <th>SRN / Library ID</th>
                      <th>Account Type</th>
                      <th>Email</th>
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

        {/* 4. Circulation (Approve/Reject Requests + Return Active Borrowings) */}
        {!loading && !loadError && activeTab === 'circulation' && (
          <>
            <Card
              title="Borrow Requests"
              subtitle="Approve pending requests to issue a book, or reject them"
            >
              {requests.length === 0 ? (
                <EmptyState
                  title="No borrow requests"
                  description="Submitted borrow requests from members will appear here."
                />
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Member Name</th>
                        <th>Book Title</th>
                        <th>Available</th>
                        <th>Request Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((req) => {
                        const isPending = req.status === 'pending';
                        const noCopies = (req.books?.available_copies ?? 0) <= 0;
                        const isBusy = busyActionId === req.id;

                        return (
                          <tr key={req.id}>
                            <td style={{ fontWeight: 500 }}>
                              {req.profiles?.full_name || 'Member'}
                            </td>
                            <td>{req.books?.title || 'Untitled Book'}</td>
                            <td>
                              <Badge variant={noCopies ? 'danger' : 'success'}>
                                {req.books?.available_copies ?? 0}
                              </Badge>
                            </td>
                            <td className="mono">{formatDate(req.request_date)}</td>
                            <td>
                              <Badge
                                variant={
                                  req.status === 'approved'
                                    ? 'success'
                                    : req.status === 'rejected'
                                      ? 'danger'
                                      : 'warning'
                                }
                              >
                                {formatStatusLabel(req.status)}
                              </Badge>
                            </td>
                            <td>
                              <div className="table-actions">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={!isPending || noCopies || isBusy}
                                  onClick={() => handleApproveRequest(req)}
                                >
                                  <Check size={14} aria-hidden="true" />
                                  <span>{isBusy ? 'Working...' : 'Approve'}</span>
                                </Button>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  disabled={!isPending || isBusy}
                                  onClick={() => handleRejectRequest(req)}
                                >
                                  <X size={14} aria-hidden="true" />
                                  <span>Reject</span>
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card
              title="Active Borrowings (Return Books)"
              subtitle="Mark checked-out books as returned (automatically creates fines if overdue)"
            >
              {activeBorrowings.length === 0 ? (
                <EmptyState
                  title="No active borrowings"
                  description="Approved and issued books will appear here until returned."
                />
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Member Name</th>
                        <th>Book Title</th>
                        <th>Issue Date</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeBorrowings.map((loan) => {
                        const isBusy = busyActionId === loan.id;
                        return (
                          <tr key={loan.id}>
                            <td style={{ fontWeight: 500 }}>
                              {loan.profiles?.full_name || 'Member'}
                            </td>
                            <td>{loan.books?.title || 'Untitled Book'}</td>
                            <td className="mono">{formatDate(loan.issue_date)}</td>
                            <td className="mono">{formatDate(loan.due_date)}</td>
                            <td>
                              <Badge variant={loan.status === 'overdue' ? 'danger' : 'primary'}>
                                {formatStatusLabel(loan.status)}
                              </Badge>
                            </td>
                            <td>
                              <Button
                                variant="secondary"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleReturnBook(loan)}
                              >
                                <RotateCcw size={14} aria-hidden="true" />
                                <span>{isBusy ? 'Returning...' : 'Mark Returned'}</span>
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )}

        {/* 5. Overdue and Fines */}
        {!loading && !loadError && activeTab === 'fines' && (
          <Card title="Overdue and Fines" subtitle="Fines generated on overdue returns (₹20/day)">
            {fines.length === 0 ? (
              <EmptyState
                title="No fines recorded"
                description="Fines are automatically created when overdue books are returned."
              />
            ) : (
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
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fines.map((fine) => {
                      const isPaid = fine.payment_status === 'paid';
                      const isBusy = busyActionId === fine.id;
                      return (
                        <tr key={fine.id}>
                          <td style={{ fontWeight: 500 }}>
                            {fine.profiles?.full_name || 'Member'}
                          </td>
                          <td>{fine.borrowings?.books?.title || 'Library Book'}</td>
                          <td className="mono">{formatDate(fine.borrowings?.due_date)}</td>
                          <td>{fine.overdue_days} days</td>
                          <td className="mono">₹{fine.amount}</td>
                          <td>
                            <Badge variant={isPaid ? 'success' : 'danger'}>
                              {formatStatusLabel(fine.payment_status)}
                            </Badge>
                          </td>
                          <td>
                            <Button
                              variant="primary"
                              size="sm"
                              disabled={isPaid || isBusy}
                              onClick={() => handleMarkFinePaid(fine)}
                            >
                              {isPaid ? 'Paid' : isBusy ? 'Saving...' : 'Mark Paid'}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* 6. Reports */}
        {!loading && !loadError && activeTab === 'reports' && (
          <>
            <section className="kpi-grid--3" aria-label="Library report summary">
              <Card>
                <div className="kpi-card">
                  <div>
                    <div className="kpi-card__label">Total Borrowing Transactions</div>
                    <div className="kpi-card__value">{borrowings.length}</div>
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
                    <div className="kpi-card__value">
                      {borrowings.filter((b) => b.status === 'returned').length}
                    </div>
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

            <Card title="Most Borrowed Books" subtitle="Summary highlights">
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
        onClose={() => !isSavingBook && setBookModalOpen(false)}
        title={editingBookId ? 'Edit Book' : 'Add Book'}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={isSavingBook}
              onClick={() => setBookModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="book-inventory-form"
              variant="primary"
              disabled={isSavingBook}
            >
              {isSavingBook ? 'Saving...' : editingBookId ? 'Save Changes' : 'Add Book'}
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
            disabled={isSavingBook}
            required
          />
          <Input
            label="Author"
            placeholder="Enter author name"
            value={bookForm.author}
            onChange={handleBookFieldChange('author')}
            error={bookErrors.author}
            disabled={isSavingBook}
            required
          />
          <div className="form-row-2">
            <Input
              label="ISBN"
              placeholder="e.g., 978-0132350884"
              value={bookForm.isbn}
              onChange={handleBookFieldChange('isbn')}
              error={bookErrors.isbn}
              disabled={isSavingBook}
              required
            />
            <Input
              label="Category"
              placeholder="e.g., Computer Science"
              value={bookForm.category}
              onChange={handleBookFieldChange('category')}
              error={bookErrors.category}
              disabled={isSavingBook}
              required
            />
          </div>
          <Input
            label="Description (Optional)"
            placeholder="Short book description"
            value={bookForm.description}
            onChange={handleBookFieldChange('description')}
            disabled={isSavingBook}
          />
          <div className="form-row-2">
            <Input
              label="Total Copies"
              type="number"
              min="1"
              value={bookForm.totalCopies}
              onChange={handleBookFieldChange('totalCopies')}
              error={bookErrors.totalCopies}
              disabled={isSavingBook}
              required
            />
            <Input
              label="Available Copies"
              type="number"
              min="0"
              value={bookForm.availableCopies}
              onChange={handleBookFieldChange('availableCopies')}
              error={bookErrors.availableCopies}
              disabled={isSavingBook}
              required
            />
          </div>
        </form>
      </Modal>

      {/* Delete Book Confirmation Modal */}
      <Modal
        isOpen={Boolean(bookToDelete)}
        onClose={() => !isDeletingBook && setBookToDelete(null)}
        title="Confirm Book Deletion"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={isDeletingBook}
              onClick={() => setBookToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={isDeletingBook}
              onClick={confirmDeleteBook}
            >
              {isDeletingBook ? 'Deleting...' : 'Delete Book'}
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--color-muted)' }}>
          Are you sure you want to delete{' '}
          <strong style={{ color: 'var(--color-text)' }}>{bookToDelete?.title}</strong> from the
          library inventory? This action cannot be undone.
        </p>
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
              <strong>SRN / Library ID:</strong>{' '}
              <span className="mono">{selectedMember.memberId}</span>
            </div>
            <div className="book-modal__row">
              <strong>Account Type:</strong> {selectedMember.accountType}
            </div>
            <div className="book-modal__row">
              <strong>Email:</strong> {selectedMember.email}
            </div>
            <div className="book-modal__row">
              <strong>Joined:</strong> <span className="mono">{selectedMember.createdAt}</span>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
