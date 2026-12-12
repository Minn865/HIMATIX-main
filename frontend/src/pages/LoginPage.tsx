import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, dashboardPathFor } from '@/features/auth/AuthProvider';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { isApiError, getErrorMessage } from '@/lib/errors';

function extractFieldErrors(error: unknown): Record<string, string> {
  if (!isApiError(error)) {
    return {};
  }
  const result: Record<string, string> = {};
  error.details.forEach((detail) => {
    if (detail.field) {
      result[detail.field] = detail.message;
    }
  });
  return result;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const session = await login({ email: email.trim(), password });
      const redirectTo = (location.state as { from?: string } | null)?.from;
      navigate(redirectTo ?? dashboardPathFor(session), { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
      setFieldErrors(extractFieldErrors(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <Badge variant="brand" icon="user">
        Masuk
      </Badge>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">
        Selamat datang kembali!
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        Masuk untuk melanjutkan ke akun HIMATIX kamu.
      </p>

      {formError ? (
        <Alert variant="error" className="mt-5" title="Gagal masuk">
          {formError}
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          icon="mail"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={fieldErrors.email}
          required
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Masukkan password"
          icon="lock"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldErrors.password}
          required
        />

        <label className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(event) => setShowPassword(event.target.checked)}
            className="h-4 w-4 rounded border-ink/20 text-brand focus:ring-brand/30"
          />
          Tampilkan password
        </label>

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          {submitting ? 'Memproses...' : 'Masuk'}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-soft">
        Belum punya akun?{' '}
        <Link to="/daftar" className="font-bold text-brand hover:underline">
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
