import {
  LayoutDashboard,
  BookCopy,
  Users,
  ArrowLeftRight,
  AlertCircle,
  BarChart3,
} from 'lucide-react';
import SidebarShell from '../components/layout/SidebarShell';
import { Badge } from '../components/ui';

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin?tab=inventory', label: 'Book Inventory', icon: BookCopy },
  { to: '/admin?tab=members', label: 'Member Management', icon: Users },
  { to: '/admin?tab=circulation', label: 'Circulation', icon: ArrowLeftRight },
  { to: '/admin?tab=fines', label: 'Overdue & Fines', icon: AlertCircle },
  { to: '/admin?tab=reports', label: 'Reports & Analytics', icon: BarChart3 },
];

export default function AdminLayout({ pageTitle = 'Admin Dashboard', children }) {
  return (
    <SidebarShell
      navItems={ADMIN_NAV_ITEMS}
      pageTitle={pageTitle}
      roleLabel="Librarian / Admin"
      headerRight={<Badge variant="neutral">Admin</Badge>}
    >
      {children}
    </SidebarShell>
  );
}
