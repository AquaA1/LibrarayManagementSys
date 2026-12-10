import AdminLayout from '../../layouts/AdminLayout';
import { Card } from '../../components/ui';

export default function AdminDashboardPage() {
  return (
    <AdminLayout pageTitle="Admin Dashboard">
      <Card title="Admin Overview" subtitle="Centralized library management workspace">
        <p style={{ color: 'var(--color-muted)' }}>Admin dashboard placeholder.</p>
      </Card>
    </AdminLayout>
  );
}
