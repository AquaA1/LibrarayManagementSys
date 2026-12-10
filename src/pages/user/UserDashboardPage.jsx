import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CalendarClock,
  Clock,
  Library,
} from 'lucide-react';
import UserLayout from '../../layouts/UserLayout';
import { Badge, Button, Card } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import {
  MOCK_CURRENT_BORROWINGS,
  MOCK_RECENT_ACTIVITY,
  MOCK_USER,
} from '../../data/mockUserData';

export default function UserDashboardPage() {
  const { profile, user } = useAuth();
  const displayName = profile?.full_name || user?.email || 'Library Member';
  const isStudent = profile?.account_type === 'student';
  const accountLabel = profile?.role === 'admin' ? 'Admin' : isStudent ? 'Student' : 'Visitor';
  const identifier = isStudent
    ? profile?.srn || user?.email
    : profile?.public_library_id || user?.email;

  const summaryCards = [
    {
      label: 'Currently Borrowed Books',
      value: MOCK_USER.summary.currentlyBorrowed,
      icon: BookOpen,
    },
    {
      label: 'Pending Requests',
      value: MOCK_USER.summary.pendingRequests,
      icon: Clock,
    },
    {
      label: 'Books Due Soon',
      value: MOCK_USER.summary.booksDueSoon,
      icon: CalendarClock,
    },
    {
      label: 'Outstanding Fines',
      value: MOCK_USER.summary.outstandingFines,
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
                  {MOCK_CURRENT_BORROWINGS.map((loan) => (
                    <tr key={loan.id}>
                      <td style={{ fontWeight: 500 }}>{loan.title}</td>
                      <td className="mono">{loan.issueDate}</td>
                      <td className="mono">{loan.dueDate}</td>
                      <td>
                        <Badge variant={loan.variant}>{loan.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Recent Activity" subtitle="Latest actions on your account">
            <ul className="activity-list">
              {MOCK_RECENT_ACTIVITY.map((activity) => (
                <li key={activity.id} className="activity-list__item">
                  <div>
                    <div className="activity-list__title">{activity.action}</div>
                    <div className="activity-list__meta">{activity.bookTitle}</div>
                  </div>
                  <span className="activity-list__date mono">{activity.date}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </UserLayout>
  );
}
