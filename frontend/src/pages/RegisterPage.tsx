import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: 'Konfirmasi password tidak sama.' });
      return;
    }

    if (!accepted) {
      setFormError('Kamu perlu menyetujui Syarat & Ketentuan serta Kebijakan Privasi.');
      return;
    }

    setSubmitting(true);
    try {
      const session = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      });
      navigate(dashboardPathFor(session), { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
      setFieldErrors(extractFieldErrors(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <Badge variant="mint" icon="sparkles">
        Buat akun
      </Badge>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">
        Mulai perjalananmu di HIMATIX
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        Daftar gratis untuk menjelajahi event dan mengelola akun kamu.
      </p>

      {formError ? (
        <Alert variant="error" className="mt-5" title="Pendaftaran gagal">
          {formError}
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <Input
          label="Nama lengkap"
          autoComplete="name"
          placeholder="Nama kamu"
          icon="user"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={fieldErrors.name}
          required
        />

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
          label="Nomor telepon"
          type="tel"
          autoComplete="tel"
          placeholder="08123456789 (opsional)"
          icon="phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          error={fieldErrors.phone}
          hint="Opsional, membantu organizer menghubungi kamu terkait event."
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Minimal 8 karakter, huruf dan angka"
          icon="lock"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={fieldErrors.password}
          hint="Gunakan minimal 8 karakter dengan kombinasi huruf dan angka."
          required
        />

        <Input
          label="Konfirmasi password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Ulangi password"
          icon="lock"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={fieldErrors.confirmPassword}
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

        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-soft">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-ink/20 text-brand focus:ring-brand/30"
            required
          />
          <span>
            Saya menyetujui{' '}
            <Link to="/syarat" className="font-bold text-brand hover:underline">
              Syarat &amp; Ketentuan
            </Link>{' '}
            dan{' '}
            <Link to="/privasi" className="font-bold text-brand hover:underline">
              Kebijakan Privasi
            </Link>{' '}
            HIMATIX.
          </span>
        </label>

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          {submitting ? 'Membuat akun...' : 'Daftar'}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-soft">
        Sudah punya akun?{' '}
        <Link to="/masuk" className="font-bold text-brand hover:underline">
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
