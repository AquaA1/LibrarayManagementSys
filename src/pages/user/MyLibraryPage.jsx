import { useState } from 'react';
import { BookOpen, Clock, History, IndianRupee } from 'lucide-react';
import UserLayout from '../../layouts/UserLayout';
import { Badge, Card, EmptyState, Tabs } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { MOCK_CURRENT_BORROWINGS } from '../../data/mockUserData';
import {
  MOCK_BORROWING_HISTORY,
  MOCK_MY_FINES,
  MOCK_MY_REQUESTS,
} from '../../data/mockLibraryData';

const LIBRARY_TABS = [
  { id: 'requests', label: 'My Requests', icon: Clock },
  { id: 'borrowed', label: 'Currently Borrowed', icon: BookOpen },
  { id: 'history', label: 'Borrowing History', icon: History },
  { id: 'fines', label: 'Fines', icon: IndianRupee },
];

export default function MyLibraryPage() {
  const [activeTab, setActiveTab] = useState('requests');
  const { profile, user } = useAuth();

  const displayName = profile?.full_name || user?.email || 'Library Member';
  const isStudent = profile?.account_type === 'student';
  const accountLabel = profile?.role === 'admin' ? 'Admin' : isStudent ? 'Student' : 'Visitor';
  const identifier = isStudent
    ? profile?.srn || user?.email
    : profile?.public_library_id || user?.email;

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

        {activeTab === 'requests' && (
          <Card title="My Requests" subtitle="Status of your submitted borrow requests">
            {MOCK_MY_REQUESTS.length === 0 ? (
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
                    {MOCK_MY_REQUESTS.map((req) => (
                      <tr key={req.id}>
                        <td style={{ fontWeight: 500 }}>{req.bookTitle}</td>
                        <td className="mono">{req.requestDate}</td>
                        <td>
                          <Badge variant={req.variant}>{req.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {activeTab === 'borrowed' && (
          <Card title="Currently Borrowed" subtitle="Active books checked out to your account">
            {MOCK_CURRENT_BORROWINGS.length === 0 ? (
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
            )}
          </Card>
        )}

        {activeTab === 'history' && (
          <Card title="Borrowing History" subtitle="Previously borrowed and returned books">
            {MOCK_BORROWING_HISTORY.length === 0 ? (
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
                    {MOCK_BORROWING_HISTORY.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 500 }}>{item.bookTitle}</td>
                        <td className="mono">{item.issueDate}</td>
                        <td className="mono">{item.returnDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {activeTab === 'fines' && (
          <Card title="Fines" subtitle="Late return penalties in Indian Rupees (₹)">
            {MOCK_MY_FINES.length === 0 ? (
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
                    {MOCK_MY_FINES.map((fine) => (
                      <tr key={fine.id}>
                        <td style={{ fontWeight: 500 }}>{fine.bookTitle}</td>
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
            )}
          </Card>
        )}
      </div>
    </UserLayout>
  );
}
