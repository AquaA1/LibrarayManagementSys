import UserLayout from '../../layouts/UserLayout';
import { Card } from '../../components/ui';

export default function MyLibraryPage() {
  return (
    <UserLayout pageTitle="My Library">
      <Card title="My Library" subtitle="Requests, Currently Borrowed, History, and Fines">
        <p style={{ color: 'var(--color-muted)' }}>My Library placeholder.</p>
      </Card>
    </UserLayout>
  );
}
