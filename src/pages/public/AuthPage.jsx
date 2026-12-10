import PublicLayout from '../../layouts/PublicLayout';
import { Card } from '../../components/ui';

export default function AuthPage() {
  return (
    <PublicLayout>
      <div style={{ maxWidth: 'var(--auth-card-max)', margin: '0 auto' }}>
        <Card title="Authentication" subtitle="Student, Visitor, and Admin access">
          <p style={{ color: 'var(--color-muted)' }}>Authentication page placeholder.</p>
        </Card>
      </div>
    </PublicLayout>
  );
}
