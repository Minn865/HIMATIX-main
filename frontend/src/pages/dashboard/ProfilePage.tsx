import { useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/Icon';
import { isApiError, getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/format';

const roleLabels: Record<string, string> = {
  customer: 'Customer',
  organizer_owner: 'Organizer Owner',
  organizer_admin: 'Organizer Admin',
  organizer_staff: 'Organizer Staff',
  checkin_staff: 'Check-in Staff',
  super_admin: 'Super Admin',
};

export function ProfilePage() {
  const { user, roles, organizerIds, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(user?.name ?? '');
    setPhone(user?.phone ?? '');
  }, [user?.name, user?.phone]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});
    setSaved(false);

    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim() ? phone.trim() : null,
      });
      setSaved(true);
    } catch (error) {
      setFormError(getErrorMessage(error));
      if (isApiError(error)) {
        const map: Record<string, string> = {};
        error.details.forEach((detail) => {
          if (detail.field) {
            map[detail.field] = detail.message;
          }
        });
        setFieldErrors(map);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Akun</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Profil Saya
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Perbarui data akun yang digunakan pada tiket dan komunikasi event.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-ink">Informasi akun</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Email dan peran akun hanya dapat diubah oleh admin platform.
          </p>

          {formError ? (
            <Alert variant="error" className="mt-4" title="Gagal menyimpan">
              {formError}
            </Alert>
          ) : null}
          {saved ? (
            <Alert variant="success" className="mt-4">
              Profil berhasil diperbarui.
            </Alert>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <Input
              label="Nama lengkap"
              icon="user"
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={fieldErrors.name}
              autoComplete="name"
              required
            />

            <Input
              label="Email"
              icon="mail"
              value={user?.email ?? ''}
              readOnly
              disabled
              hint="Hubungi admin platform jika email perlu diubah."
            />

            <Input
              label="Nomor telepon"
              icon="phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              error={fieldErrors.phone}
              autoComplete="tel"
              placeholder="08123456789"
              hint="Opsional. Digunakan organizer untuk informasi penting event."
            />

            <div className="flex flex-wrap gap-3 pt-1">
              <Button type="submit" loading={submitting}>
                Simpan perubahan
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setName(user?.name ?? '');
                  setPhone(user?.phone ?? '');
                  setFormError(null);
                  setFieldErrors({});
                  setSaved(false);
                }}
              >
                Reset
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <Avatar name={user?.name ?? 'H'} size="lg" />
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-ink">{user?.name}</p>
                <p className="truncate text-xs text-ink-soft">{user?.email}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-soft">Status</dt>
                <dd>
                  <Badge variant="mint">{user?.status ?? '-'}</Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-soft">Bergabung</dt>
                <dd className="font-semibold text-ink">
                  {user ? formatDate(user.createdAt) : '-'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-soft">Organizer</dt>
                <dd className="font-semibold text-ink">{organizerIds.length}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-6">
            <h2 className="flex items-center gap-2 font-display text-sm font-bold text-ink">
              <Icon name="shield" className="h-4 w-4 text-brand" /> Peran akun
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {roles.length === 0 ? (
                <p className="text-sm text-ink-soft">Belum ada peran aktif.</p>
              ) : (
                roles.map((role) => (
                  <span
                    key={`${role.key}:${role.organizerId ?? 'platform'}`}
                    className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand"
                  >
                    {roleLabels[role.key] ?? role.key}
                  </span>
                ))
              )}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              Peran menentukan menu dan izin akses. Perubahan peran dilakukan oleh admin platform.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
