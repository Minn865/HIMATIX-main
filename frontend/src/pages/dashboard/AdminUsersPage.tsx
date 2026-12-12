import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAdminUsers, updateUserStatus } from '@/services/admin.api';
import { Card, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { formatDate } from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';

const roleLabels: Record<string, string> = {
  customer: 'Customer',
  organizer_owner: 'Organizer Owner',
  organizer_admin: 'Organizer Admin',
  organizer_staff: 'Organizer Staff',
  checkin_staff: 'Check-in Staff',
  super_admin: 'Super Admin',
};

export function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: ['admin', 'users', search, status, page],
    queryFn: () =>
      fetchAdminUsers({ page, q: search || undefined, status: status || undefined }),
  });

  async function toggleStatus(userId: string, nextStatus: 'active' | 'disabled') {
    setError(null);
    setPendingUserId(userId);
    try {
      await updateUserStatus(userId, nextStatus);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    } catch (mutationError) {
      setError(getErrorMessage(mutationError));
    } finally {
      setPendingUserId(null);
    }
  }

  const meta = usersQuery.data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Admin</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Pengguna
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Daftar akun platform beserta peran aktif. Nonaktifkan akun untuk mencabut akses login.
        </p>
      </div>

      {error ? (
        <Alert variant="error" title="Aksi gagal">
          <p>{error}</p>
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full max-w-xs">
          <Input
            label="Cari pengguna"
            type="search"
            placeholder="Nama atau email"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <div>
          <p className="mb-1.5 text-sm font-semibold text-ink">Status</p>
          <div className="flex gap-2">
            {[
              { value: '', label: 'Semua' },
              { value: 'active', label: 'Aktif' },
              { value: 'disabled', label: 'Nonaktif' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setStatus(item.value);
                  setPage(1);
                }}
                className={
                  status === item.value
                    ? 'rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white'
                    : 'rounded-full border border-ink/10 bg-white px-4 py-1.5 text-xs font-semibold text-ink-soft hover:border-brand/40'
                }
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {usersQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-20 rounded-3xl" />
          ))}
        </div>
      ) : usersQuery.isError ? (
        <Alert variant="error" title="Gagal memuat pengguna">
          <p>{getErrorMessage(usersQuery.error)}</p>
        </Alert>
      ) : (
        <div className="space-y-3">
          {usersQuery.data?.items.map((user) => (
            <Card key={user.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={user.name} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-ink-soft">
                      {user.email}
                      {user.phone ? ` · ${user.phone}` : ''}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {user.roles.length === 0 ? (
                        <Badge variant="neutral">Tanpa peran</Badge>
                      ) : (
                        user.roles.map((role) => (
                          <Badge
                            key={`${role.key}:${role.organizerId ?? ''}`}
                            variant="brand"
                          >
                            {roleLabels[role.key] ?? role.key}
                          </Badge>
                        ))
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-soft">{formatDate(user.createdAt)}</span>
                  <Badge variant={user.status === 'active' ? 'mint' : 'coral'}>
                    {user.status === 'active' ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                  <Button
                    size="sm"
                    variant={user.status === 'active' ? 'outline' : 'primary'}
                    loading={pendingUserId === user.id}
                    onClick={() =>
                      void toggleStatus(user.id, user.status === 'active' ? 'disabled' : 'active')
                    }
                  >
                    {user.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Sebelumnya
          </Button>
          <span className="text-xs font-semibold text-ink-soft">
            Halaman {meta.page} dari {meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Berikutnya
          </Button>
        </div>
      ) : null}
    </div>
  );
}
