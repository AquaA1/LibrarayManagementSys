import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookCopy,
  Users,
  ArrowLeftRight,
  AlertCircle,
  BarChart3,
  LogOut,
} from 'lucide-react';
import SidebarShell from '../components/layout/SidebarShell';
import { Badge, Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin?tab=inventory', label: 'Book Inventory', icon: BookCopy },
  { to: '/admin?tab=members', label: 'Member Management', icon: Users },
  { to: '/admin?tab=circulation', label: 'Circulation', icon: ArrowLeftRight },
  { to: '/admin?tab=fines', label: 'Overdue & Fines', icon: AlertCircle },
  { to: '/admin?tab=reports', label: 'Reports & Analytics', icon: BarChart3 },
];

export default function AdminLayout({ pageTitle = 'Admin Dashboard', children }) {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();

  const displayName = profile?.full_name || user?.email || 'Librarian';

  const handleLogout = async () => {
    await signOut();
    navigate('/auth', { replace: true });
  };

  return (
    <SidebarShell
      navItems={ADMIN_NAV_ITEMS}
      pageTitle={pageTitle}
      roleLabel="Librarian / Admin"
      headerRight={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>{displayName}</span>
          <Badge variant="neutral">Admin</Badge>
          <Button variant="ghost" size="sm" onClick={handleLogout} aria-label="Sign out">
            <LogOut size={15} aria-hidden="true" />
            <span>Logout</span>
          </Button>
        </div>
      }
    >
      {children}
    </SidebarShell>
  );
}
