import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { GraduationCap, Info, ShieldCheck, User, UserPlus } from 'lucide-react';
import PublicLayout from '../../layouts/PublicLayout';
import { Button, Card, Input, LoadingSpinner, Tabs } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

const AUTH_MODES = [
  { id: 'student', label: 'Student Login', icon: GraduationCap },
  { id: 'visitor-login', label: 'Visitor Login', icon: User },
  { id: 'visitor-register', label: 'Visitor Register', icon: UserPlus },
  { id: 'admin', label: 'Admin Login', icon: ShieldCheck },
];

const INITIAL_FORM = {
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
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshProfile } = useAuth();
  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : null;

  const modeParam = searchParams.get('mode');
  const initialMode = AUTH_MODES.some((m) => m.id === modeParam) ? modeParam : 'student';

  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  useEffect(() => {
    if (modeParam && AUTH_MODES.some((m) => m.id === modeParam)) {
      setMode(modeParam);
    }
  }, [modeParam]);

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setAuthError('');
    setAuthSuccess('');
    setSearchParams({ mode: nextMode });
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (authError) setAuthError('');
    if (authSuccess) setAuthSuccess('');
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!form.password.trim()) {
      nextErrors.password = 'Password is required.';
    } else if (mode === 'visitor-register' && form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (mode === 'visitor-register') {
      if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
      if (!form.phone.trim()) nextErrors.phone = 'Phone number is required.';
      if (!form.address.trim()) nextErrors.address = 'Address is required.';
      if (!form.confirmPassword.trim()) {
        nextErrors.confirmPassword = 'Please confirm your password.';
      } else if (form.password !== form.confirmPassword) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setAuthError('');
    setAuthSuccess('');

    const email = form.email.trim();
    const password = form.password;

    try {
      if (mode === 'visitor-register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: form.fullName.trim(),
              phone: form.phone.trim(),
              address: form.address.trim(),
              account_type: 'visitor',
            },
          },
        });

        if (error) {
          setAuthError(error.message);
          return;
        }

        if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setAuthError('An account with this email already exists. Please sign in instead.');
          return;
        }

        if (data?.session) {
          await supabase.auth.signOut();
        }

        setForm((prev) => ({
          ...INITIAL_FORM,
          email: prev.email.trim(),
        }));
        setErrors({});
        setMode('visitor-login');
        setSearchParams({ mode: 'visitor-login' });
        setAuthSuccess(
          'Visitor account created successfully! You can now log in with your email and password.'
        );
        return;
      }

      // Sign-in flows: Student, Visitor Login, Admin
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
        return;
      }

      const userId = data.user?.id;
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, account_type')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) {
        await supabase.auth.signOut();
        setAuthError(`Unable to load user profile: ${profileError.message}`);
        return;
      }

      if (!profile) {
        await supabase.auth.signOut();
        setAuthError('User profile not found. Please contact the library administrator.');
        return;
      }

      if (mode === 'student' && profile.account_type !== 'student') {
        await supabase.auth.signOut();
        setAuthError('This account is not registered as a student.');
        return;
      }

      if (mode === 'admin' && profile.role !== 'admin') {
        await supabase.auth.signOut();
        setAuthError('Access denied. This account does not have admin privileges.');
        return;
      }

      await refreshProfile(userId);

      if (profile.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo || '/dashboard', { replace: true });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="auth-page">
        <Card
          title="Access BookNest"
          subtitle="Choose your access type to sign in or register."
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
                    Sign in using your provisioned college email and password. Your SRN is linked to
                    your student profile.
                  </span>
                </div>
                <Input
                  label="College Email"
                  type="email"
                  placeholder="student@college.edu"
                  value={form.email}
                  onChange={handleChange('email')}
                  error={errors.email}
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

            {authError && (
              <div className="alert-banner alert-banner--error" role="alert">
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div className="alert-banner alert-banner--success" role="status" aria-live="polite">
                <span>{authSuccess}</span>
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
              {isSubmitting ? (
                <LoadingSpinner label="Please wait..." />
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
