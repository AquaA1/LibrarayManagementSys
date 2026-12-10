import UserLayout from '../../layouts/UserLayout';
import { Card } from '../../components/ui';

export default function BookCatalogPage() {
  return (
    <UserLayout pageTitle="Book Catalog">
      <Card title="Book Catalog" subtitle="Browse and request library books">
        <p style={{ color: 'var(--color-muted)' }}>Book catalog placeholder.</p>
      </Card>
    </UserLayout>
  );
}
