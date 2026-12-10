import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingSpinner,
  Modal,
  SearchInput,
  Select,
  Tabs,
} from '../ui';

const PREVIEW_TABS = [
  { id: 'overview', label: 'Controls', icon: Layers },
  { id: 'states', label: 'States', icon: Sparkles },
];

const SELECT_OPTIONS = [
  { value: 'student', label: 'College Student' },
  { value: 'visitor', label: 'Public Visitor' },
];

export default function DesignSystemPreview() {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchValue, setSearchValue] = useState('');
  const [accountType, setAccountType] = useState('student');
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
      <Card
        title="BookNest Design System Preview (Temporary)"
        subtitle="Verifies tokens, typography, UI primitives, and layout shells before page implementation."
        action={
          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <Link to="/dashboard">
              <Button variant="secondary" size="sm">
                Preview User Sidebar
              </Button>
            </Link>
            <Link to="/admin">
              <Button variant="secondary" size="sm">
                Preview Admin Sidebar
              </Button>
            </Link>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div>
            <h1>Heading 1 — Page Title (24px)</h1>
            <h2>Heading 2 — Section Title (18px)</h2>
            <h3>Heading 3 — Card Title (16px)</h3>
            <p style={{ color: 'var(--color-muted)', marginTop: '4px' }}>
              Body text (14px) with muted slate secondary copy and{' '}
              <span className="mono">MONO-ID-2026</span> formatting.
            </p>
          </div>

          <Tabs
            tabs={PREVIEW_TABS}
            activeTab={activeTab}
            onChange={setActiveTab}
            ariaLabel="Design system preview tabs"
          />

          {activeTab === 'overview' ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 'var(--space-md)',
              }}
            >
              <Card title="Buttons & Badges">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 'var(--space-sm)',
                    marginTop: 'var(--space-md)',
                  }}
                >
                  <Badge variant="primary">Primary</Badge>
                  <Badge variant="neutral">Neutral</Badge>
                  <Badge variant="success">Available</Badge>
                  <Badge variant="warning">Pending</Badge>
                  <Badge variant="danger">Overdue</Badge>
                </div>
                <div style={{ marginTop: 'var(--space-md)' }}>
                  <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                    Open Modal Preview
                  </Button>
                </div>
              </Card>

              <Card title="Form Inputs">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                  <SearchInput
                    label="Search"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    onClear={() => setSearchValue('')}
                    placeholder="Search placeholder..."
                  />
                  <Input
                    label="Standard Input"
                    placeholder="Enter value"
                    hint="Helper text appears below the field."
                  />
                  <Select
                    label="Select Input"
                    options={SELECT_OPTIONS}
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                  />
                </div>
              </Card>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <Card title="Loading Indicator">
                <LoadingSpinner label="Loading design system state..." />
              </Card>
              <EmptyState
                icon={BookOpen}
                title="Empty State Component"
                description="Used when a list or table has no records to display."
                action={
                  <Button variant="secondary" size="sm" onClick={() => setActiveTab('overview')}>
                    Back to Controls
                  </Button>
                }
              />
            </div>
          )}
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modal Preview"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Confirm</span>
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--color-muted)' }}>
          Accessible dialog with Escape key support, backdrop click, and responsive footer buttons.
        </p>
      </Modal>
    </div>
  );
}
