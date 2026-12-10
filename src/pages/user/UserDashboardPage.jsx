import UserLayout from '../../layouts/UserLayout';
import { Card } from '../../components/ui';

export default function UserDashboardPage() {
  return (
    <UserLayout pageTitle="Dashboard">
      <Card title="Shared User Dashboard" subtitle="Common workspace for Students and Visitors">
        <p style={{ color: 'var(--color-muted)' }}>User dashboard placeholder.</p>
      </Card>
    </UserLayout>
  );
}
