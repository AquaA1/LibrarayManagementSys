import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, BookOpen, Clock, History, IndianRupee } from 'lucide-react';
import UserLayout from '../../layouts/UserLayout';
import { Badge, Button, Card, EmptyState, LoadingSpinner, Tabs } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

const LIBRARY_TABS = [
  { id: 'requests', label: 'My Requests', icon: Clock },
  { id: 'borrowed', label: 'Currently Borrowed', icon: BookOpen },
  { id: 'history', label: 'Borrowing History', icon: History },
  { id: 'fines', label: 'Fines', icon: IndianRupee },
];

function formatDate(value) {
  if (!value) return '—';
  return String(value).slice(0, 10);
}

function getRequestBadgeVariant(status) {
  if (status === 'approved') return 'success';
  if (status === 'rejected') return 'danger';
  return 'warning';
}

function formatStatusLabel(status) {
  if (!status) return '';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function MyLibraryPage() {
  const [activeTab, setActiveTab] = useState('requests');
  const { profile, user, loading: authLoading } = useAuth();

  const [requests, setRequests] = useState([]);
  const [borrowings, setBorrowings] = useState([]);
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const fetchLibraryData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');

    const [requestsRes, borrowingsRes, finesRes] = await Promise.all([
      supabase
        .from('borrow_requests')
        .select('id, status, request_date, books(title)')
        .eq('user_id', user.id)
        .order('request_date', { ascending: false }),
      supabase
        .from('borrowings')
        .select('id, issue_date, due_date, return_date, status, books(title)')
        .eq('user_id', user.id)
        .order('issue_date', { ascending: false }),
      supabase
        .from('fines')
        .select('id, amount, overdue_days, payment_status, borrowings(books(title))')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    const firstError = requestsRes.error || borrowingsRes.error || finesRes.error;
    if (firstError) {
      setError(firstError.message || 'Failed to load your library records.');
    } else {
      setRequests(requestsRes.data || []);
      setBorrowings(borrowingsRes.data || []);
      setFines(finesRes.data || []);
    }

    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    fetchLibraryData();
  }, [fetchLibraryData]);

  const currentLoans = useMemo(
    () => borrowings.filter((b) => b.status !== 'returned'),
    [borrowings]
  );

  const borrowingHistory = useMemo(
    () => borrowings.filter((b) => b.status === 'returned'),
    [borrowings]
  );

  return (
    <UserLayout pageTitle="My Library">
      <div className="dashboard">
        <Card>
          <div className="profile-summary">
            <div className="welcome-banner__title-row">
              <h2>{displayName}</h2>
              <Badge variant={isStudent ? 'primary' : 'neutral'}>{accountLabel}</Badge>
            </div>
            <div className="profile-summary__meta">
              <span>
                {isStudent ? 'Student SRN' : 'Visitor Library ID'}:{' '}
                <strong className="mono" style={{ color: 'var(--color-text)' }}>
                  {identifier}
                </strong>
              </span>
            </div>
          </div>
        </Card>

        <Tabs
          tabs={LIBRARY_TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
          ariaLabel="My Library sections"
        />

        {loading && (
          <Card>
            <LoadingSpinner label="Loading your library records..." centered />
          </Card>
        )}

        {!loading && error && (
          <EmptyState
            icon={AlertCircle}
            title="Unable to load library records"
            description={error}
            action={
              <Button variant="secondary" size="sm" onClick={fetchLibraryData}>
                Retry
              </Button>
            }
          />
        )}

        {!loading && !error && activeTab === 'requests' && (
          <Card title="My Requests" subtitle="Status of your submitted borrow requests">
            {requests.length === 0 ? (
              <EmptyState title="No borrow requests" description="You have not requested any books yet." />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Book Title</th>
                      <th>Request Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((req) => (
                      <tr key={req.id}>
                        <td style={{ fontWeight: 500 }}>{req.books?.title || 'Untitled Book'}</td>
                        <td className="mono">{formatDate(req.request_date)}</td>
                        <td>
                          <Badge variant={getRequestBadgeVariant(req.status)}>
                            {formatStatusLabel(req.status)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {!loading && !error && activeTab === 'borrowed' && (
          <Card title="Currently Borrowed" subtitle="Active books checked out to your account">
            {currentLoans.length === 0 ? (
              <EmptyState title="No active borrowings" description="You have no books checked out right now." />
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
                    {currentLoans.map((loan) => (
                      <tr key={loan.id}>
                        <td style={{ fontWeight: 500 }}>{loan.books?.title || 'Untitled Book'}</td>
                        <td className="mono">{formatDate(loan.issue_date)}</td>
                        <td className="mono">{formatDate(loan.due_date)}</td>
                        <td>
                          <Badge variant={loan.status === 'overdue' ? 'danger' : 'success'}>
                            {formatStatusLabel(loan.status)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {!loading && !error && activeTab === 'history' && (
          <Card title="Borrowing History" subtitle="Previously borrowed and returned books">
            {borrowingHistory.length === 0 ? (
              <EmptyState title="No borrowing history" description="Returned books will appear here." />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Book Title</th>
                      <th>Issue Date</th>
                      <th>Return Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {borrowingHistory.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 500 }}>{item.books?.title || 'Untitled Book'}</td>
                        <td className="mono">{formatDate(item.issue_date)}</td>
                        <td className="mono">{formatDate(item.return_date)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {!loading && !error && activeTab === 'fines' && (
          <Card title="Fines" subtitle="Late return penalties in Indian Rupees (₹)">
            {fines.length === 0 ? (
              <EmptyState title="No fines" description="You have no overdue fines on your account." />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Book Title</th>
                      <th>Overdue Days</th>
                      <th>Fine Amount (₹)</th>
                      <th>Payment Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fines.map((fine) => (
                      <tr key={fine.id}>
                        <td style={{ fontWeight: 500 }}>
                          {fine.borrowings?.books?.title || 'Library Book'}
                        </td>
                        <td>{fine.overdue_days} days</td>
                        <td className="mono">₹{fine.amount}</td>
                        <td>
                          <Badge variant={fine.payment_status === 'paid' ? 'success' : 'danger'}>
                            {formatStatusLabel(fine.payment_status)}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}
      </div>
    </UserLayout>
  );
}
