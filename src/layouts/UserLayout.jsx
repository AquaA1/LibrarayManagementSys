import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Library, LogOut } from 'lucide-react';
import SidebarShell from '../components/layout/SidebarShell';
import { Badge, Button } from '../components/ui';
import { useAuth } from '../context/AuthContext';

const USER_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/catalog', label: 'Book Catalog', icon: BookOpen },
  { to: '/my-library', label: 'My Library', icon: Library },
];

export default function UserLayout({ pageTitle, children }) {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();

  const displayName = profile?.full_name || user?.email || 'Member';
  const isStudent = profile?.account_type === 'student';
  const accountLabel = profile?.role === 'admin' ? 'Admin' : isStudent ? 'Student' : 'Visitor';

  const handleLogout = async () => {
    await signOut();
    navigate('/auth', { replace: true });
  };

  return (
    <SidebarShell
      navItems={USER_NAV_ITEMS}
      pageTitle={pageTitle}
      roleLabel="Shared Member Workspace"
      headerRight={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: 'var(--text-label)', fontWeight: 500 }}>{displayName}</span>
          <Badge variant={isStudent ? 'primary' : 'neutral'}>{accountLabel}</Badge>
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
