import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CalendarClock,
  Clock,
  Library,
} from 'lucide-react';
import UserLayout from '../../layouts/UserLayout';
import { Badge, Button, Card, EmptyState, LoadingSpinner } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

function formatDate(value) {
  if (!value) return '—';
  return String(value).slice(0, 10);
}

function getBorrowingBadge(loan) {
  if (loan.status === 'overdue') return { label: 'Overdue', variant: 'danger' };
  const due = new Date(loan.due_date);
  const diffDays = Math.ceil((due - new Date()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 3) return { label: 'Due Soon', variant: 'warning' };
  return { label: 'Borrowed', variant: 'success' };
}

export default function UserDashboardPage() {
  const { profile, user, loading: authLoading } = useAuth();
  const displayName = profile?.full_name || user?.email || 'Library Member';
  const isStudent = profile?.account_type === 'student';
  const accountLabel = profile?.role === 'admin' ? 'Admin' : isStudent ? 'Student' : 'Visitor';
  const identifier = authLoading
    ? 'Loading...'
    : !profile
      ? 'Profile unavailable'
      : isStudent
        ? profile.srn || 'Not assigned'
        : profile.public_library_id || 'Not assigned';

  const [borrowings, setBorrowings] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [unpaidFines, setUnpaidFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');

    const [borrowingsRes, requestsRes, finesRes] = await Promise.all([
      supabase
        .from('borrowings')
        .select('id, issue_date, due_date, status, books(title)')
        .eq('user_id', user.id)
        .in('status', ['borrowed', 'overdue'])
        .order('due_date', { ascending: true }),
      supabase
        .from('borrow_requests')
        .select('id, status, request_date, books(title)')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .order('request_date', { ascending: false }),
      supabase
        .from('fines')
        .select('id, amount, payment_status')
        .eq('user_id', user.id)
        .eq('payment_status', 'unpaid'),
    ]);

    const firstError = borrowingsRes.error || requestsRes.error || finesRes.error;
    if (firstError) {
      setError(firstError.message || 'Failed to load your library summary.');
    } else {
      setBorrowings(borrowingsRes.data || []);
      setPendingRequests(requestsRes.data || []);
      setUnpaidFines(finesRes.data || []);
    }

    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const dueSoonCount = useMemo(() => {
    const now = new Date();
    return borrowings.filter((loan) => {
      if (loan.status === 'overdue') return true;
      const diffDays = Math.ceil((new Date(loan.due_date) - now) / (1000 * 60 * 60 * 24));
      return diffDays <= 3;
    }).length;
  }, [borrowings]);

  const outstandingFinesTotal = useMemo(
    () => unpaidFines.reduce((sum, fine) => sum + Number(fine.amount || 0), 0),
    [unpaidFines]
  );

  const summaryCards = [
    {
      label: 'Currently Borrowed Books',
      value: borrowings.length,
      icon: BookOpen,
    },
    {
      label: 'Pending Requests',
      value: pendingRequests.length,
      icon: Clock,
    },
    {
      label: 'Books Due Soon',
      value: dueSoonCount,
      icon: CalendarClock,
    },
    {
      label: 'Outstanding Fines',
      value: `₹${outstandingFinesTotal}`,
      icon: AlertCircle,
    },
  ];

  return (
    <UserLayout pageTitle="Dashboard">
      <div className="dashboard">
        <Card>
          <div className="welcome-banner">
            <div className="welcome-banner__info">
              <div className="welcome-banner__title-row">
                <h2>Welcome back, {displayName}</h2>
                <Badge variant={isStudent ? 'primary' : 'neutral'}>{accountLabel}</Badge>
              </div>
              <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-label)' }}>
                {isStudent ? 'SRN' : 'Library ID'}:{' '}
                <span className="mono">{identifier}</span> — Manage your borrowed books, requests,
                and library activity.
              </p>
            </div>

            <div className="welcome-banner__actions">
              <Link to="/catalog">
                <Button variant="primary">
                  <BookOpen size={16} aria-hidden="true" />
                  <span>Browse Books</span>
                </Button>
              </Link>
              <Link to="/my-library">
                <Button variant="secondary">
                  <Library size={16} aria-hidden="true" />
                  <span>My Library</span>
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {loading && (
          <Card>
            <LoadingSpinner label="Loading your library summary..." centered />
          </Card>
        )}

        {!loading && error && (
          <EmptyState
            icon={AlertCircle}
            title="Unable to load dashboard data"
            description={error}
            action={
              <Button variant="secondary" size="sm" onClick={fetchDashboardData}>
                Retry
              </Button>
            }
          />
        )}

        {!loading && !error && (
          <>
            <section className="kpi-grid" aria-label="Library summary">
              {summaryCards.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.label}>
                    <div className="kpi-card">
                      <div>
                        <div className="kpi-card__label">{item.label}</div>
                        <div className="kpi-card__value">{item.value}</div>
                      </div>
                      <div className="kpi-card__icon" aria-hidden="true">
                        <Icon size={18} />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </section>

            <div className="dashboard-split">
              <Card
                title="Current Borrowings"
                subtitle="Books currently checked out to your account"
                action={
                  <Link to="/my-library">
                    <Button variant="ghost" size="sm">
                      View All
                    </Button>
                  </Link>
                }
              >
                {borrowings.length === 0 ? (
                  <EmptyState
                    title="No active borrowings"
                    description="Books issued to you will appear here."
                    action={
                      <Link to="/catalog">
                        <Button variant="secondary" size="sm">
                          Browse Catalog
                        </Button>
                      </Link>
                    }
                  />
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Book Title</th>
                          <th>Issue Date</th>
                          <th>Due Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {borrowings.map((loan) => {
                          const badge = getBorrowingBadge(loan);
                          return (
                            <tr key={loan.id}>
                              <td style={{ fontWeight: 500 }}>
                                {loan.books?.title || 'Untitled Book'}
                              </td>
                              <td className="mono">{formatDate(loan.issue_date)}</td>
                              <td className="mono">{formatDate(loan.due_date)}</td>
                              <td>
                                <Badge variant={badge.variant}>{badge.label}</Badge>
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
                title="Pending Borrow Requests"
                subtitle="Requests awaiting librarian approval"
                action={
                  <Link to="/my-library">
                    <Button variant="ghost" size="sm">
                      My Library
                    </Button>
                  </Link>
                }
              >
                {pendingRequests.length === 0 ? (
                  <EmptyState
                    icon={Clock}
                    title="No pending requests"
                    description="Submit a request from the Book Catalog to borrow a book."
                  />
                ) : (
                  <ul className="activity-list">
                    {pendingRequests.map((req) => (
                      <li key={req.id} className="activity-list__item">
                        <div>
                          <div className="activity-list__title">
                            {req.books?.title || 'Untitled Book'}
                          </div>
                          <div className="activity-list__meta">
                            Requested on <span className="mono">{formatDate(req.request_date)}</span>
                          </div>
                        </div>
                        <Badge variant="warning">Pending</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </UserLayout>
  );
}
