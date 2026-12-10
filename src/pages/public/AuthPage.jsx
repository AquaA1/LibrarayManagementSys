import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GraduationCap, Info, ShieldCheck, User, UserPlus } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { Badge, Button, Card, Input, LoadingSpinner, Tabs } from '../../components/ui';

const AUTH_MODES = [
  { id: 'student', label: 'Student Login', icon: GraduationCap },
  { id: 'visitor-login', label: 'Visitor Login', icon: User },
  { id: 'visitor-register', label: 'Visitor Register', icon: UserPlus },
  { id: 'admin', label: 'Admin Login', icon: ShieldCheck },
];

const INITIAL_FORM = {
  srn: '',
  fullName: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  confirmPassword: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');
  const initialMode = AUTH_MODES.some((m) => m.id === modeParam) ? modeParam : 'student';

  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demoMessage, setDemoMessage] = useState('');

  useEffect(() => {
    if (modeParam && AUTH_MODES.some((m) => m.id === modeParam)) {
      setMode(modeParam);
    }
  }, [modeParam]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setDemoMessage('');
    setSearchParams({ mode: nextMode });
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (demoMessage) {
      setDemoMessage('');
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (mode === 'student') {
      if (!form.srn.trim()) nextErrors.srn = 'SRN is required.';
      if (!form.password.trim()) nextErrors.password = 'Password is required.';
    }

    if (mode === 'visitor-login' || mode === 'admin') {
      if (!form.email.trim()) {
        nextErrors.email = 'Email is required.';
      } else if (!EMAIL_REGEX.test(form.email.trim())) {
        nextErrors.email = 'Enter a valid email address.';
      }
      if (!form.password.trim()) nextErrors.password = 'Password is required.';
    }

    if (mode === 'visitor-register') {
      if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
      if (!form.email.trim()) {
        nextErrors.email = 'Email is required.';
      } else if (!EMAIL_REGEX.test(form.email.trim())) {
        nextErrors.email = 'Enter a valid email address.';
      }
      if (!form.phone.trim()) nextErrors.phone = 'Phone number is required.';
      if (!form.address.trim()) nextErrors.address = 'Address is required.';
      if (!form.password.trim()) {
        nextErrors.password = 'Password is required.';
      } else if (form.password.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters.';
      }
      if (!form.confirmPassword.trim()) {
        nextErrors.confirmPassword = 'Please confirm your password.';
      } else if (form.password !== form.confirmPassword) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setDemoMessage('');

    setTimeout(() => {
      setIsSubmitting(false);
      const modeLabel = AUTH_MODES.find((m) => m.id === mode)?.label || 'Authentication';
      setDemoMessage(
        `${modeLabel} is in frontend demo mode. No backend authentication was performed.`
      );
    }, 450);
  };

  return (
    <PublicLayout>
      <div className="auth-page">
        <Card
          title="Access BookNest"
          subtitle="Choose your access type to sign in or register."
          action={<Badge variant="neutral">Frontend Demo</Badge>}
        >
          <Tabs
            tabs={AUTH_MODES}
            activeTab={mode}
            onChange={handleModeChange}
            ariaLabel="Authentication modes"
          />

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode === 'student' && (
              <>
                <div className="auth-notice auth-notice--info" role="note">
                  <Info size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>
                    Student authentication is currently a demo flow and will be connected to the
                    agreed authentication approach later.
                  </span>
                </div>
                <Input
                  label="SRN (Student Registration Number)"
                  placeholder="e.g., PES1UG23CS001"
                  value={form.srn}
                  onChange={handleChange('srn')}
                  error={errors.srn}
                  disabled={isSubmitting}
                  required
                />
                <Input
                  label="College Password"
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange('password')}
                  error={errors.password}
                  disabled={isSubmitting}
                  required
                />
              </>
            )}

            {mode === 'visitor-login' && (
              <>
                <Input
                  label="Email"
                  type="email"
                  placeholder="visitor@example.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  error={errors.email}
                  disabled={isSubmitting}
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange('password')}
                  error={errors.password}
                  disabled={isSubmitting}
                  required
                />
              </>
            )}

            {mode === 'visitor-register' && (
              <>
                <Input
                  label="Full Name"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={handleChange('fullName')}
                  error={errors.fullName}
                  disabled={isSubmitting}
                  required
                />
                <div className="auth-form__row">
                  <Input
                    label="Email"
                    type="email"
                    placeholder="visitor@example.com"
                    value={form.email}
                    onChange={handleChange('email')}
                    error={errors.email}
                    disabled={isSubmitting}
                    required
                  />
                  <Input
                    label="Phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    error={errors.phone}
                    disabled={isSubmitting}
                    required
                  />
                </div>
                <Input
                  label="Address"
                  placeholder="Street, City, Postal Code"
                  value={form.address}
                  onChange={handleChange('address')}
                  error={errors.address}
                  disabled={isSubmitting}
                  required
                />
                <div className="auth-form__row">
                  <Input
                    label="Password"
                    type="password"
                    placeholder="At least 6 characters"
                    value={form.password}
                    onChange={handleChange('password')}
                    error={errors.password}
                    disabled={isSubmitting}
                    required
                  />
                  <Input
                    label="Confirm Password"
                    type="password"
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    error={errors.confirmPassword}
                    disabled={isSubmitting}
                    required
                  />
                </div>
              </>
            )}

            {mode === 'admin' && (
              <>
                <Input
                  label="Admin Email"
                  type="email"
                  placeholder="librarian@booknest.local"
                  value={form.email}
                  onChange={handleChange('email')}
                  error={errors.email}
                  disabled={isSubmitting}
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Enter admin password"
                  value={form.password}
                  onChange={handleChange('password')}
                  error={errors.password}
                  disabled={isSubmitting}
                  required
                />
              </>
            )}

            {demoMessage && (
              <div className="auth-notice auth-notice--demo" role="status" aria-live="polite">
                <Info size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{demoMessage}</span>
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
              {isSubmitting ? (
                <LoadingSpinner label="Validating..." />
              ) : mode === 'visitor-register' ? (
                'Create Visitor Account'
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
        </Card>

        <div style={{ textAlign: 'center', fontSize: 'var(--text-label)', color: 'var(--color-muted)' }}>
          <Link to="/" style={{ textDecoration: 'underline' }}>
            Back to Landing Page
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
