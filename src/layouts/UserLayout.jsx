import { LayoutDashboard, BookOpen, Library } from 'lucide-react';
import SidebarShell from '../components/layout/SidebarShell';
import { Badge } from '../components/ui';

const USER_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/catalog', label: 'Book Catalog', icon: BookOpen },
  { to: '/my-library', label: 'My Library', icon: Library },
];

export default function UserLayout({ pageTitle, children }) {
  return (
    <SidebarShell
      navItems={USER_NAV_ITEMS}
      pageTitle={pageTitle}
      roleLabel="Shared Member Workspace"
      headerRight={<Badge variant="primary">Member</Badge>}
    >
      {children}
    </SidebarShell>
  );
}
