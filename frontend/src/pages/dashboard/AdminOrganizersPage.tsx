import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAdminOrganizers, updateOrganizerStatus } from '@/services/admin.api';
import { Card, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';

const statusVariants: Record<string, 'mint' | 'sunny' | 'coral'> = {
  verified: 'mint',
  pending: 'sunny',
  rejected: 'coral',
};

const statusLabels: Record<string, string> = {
  verified: 'Terverifikasi',
  pending: 'Menunggu',
  rejected: 'Ditolak',
};

export function AdminOrganizersPage() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const organizersQuery = useQuery({
    queryKey: ['admin', 'organizers'],
    queryFn: fetchAdminOrganizers,
  });

  async function setStatus(organizerId: string, status: 'pending' | 'verified' | 'rejected') {
    setError(null);
    setPendingId(organizerId);
    try {
      await updateOrganizerStatus(organizerId, status);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'organizers'] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    } catch (mutationError) {
      setError(getErrorMessage(mutationError));
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Admin</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Organizer
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Verifikasi organizer sebelum mereka mengelola event di platform.
        </p>
      </div>

      {error ? (
        <Alert variant="error" title="Aksi gagal">
          <p>{error}</p>
        </Alert>
      ) : null}

      {organizersQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-3xl" />
          ))}
        </div>
      ) : organizersQuery.isError ? (
        <Alert variant="error" title="Gagal memuat organizer">
          <p>{getErrorMessage(organizersQuery.error)}</p>
        </Alert>
      ) : organizersQuery.data?.length === 0 ? (
        <Card className="p-6">
          <p className="text-sm text-ink-soft">Belum ada organizer terdaftar.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {organizersQuery.data?.map((organizer) => (
            <Card key={organizer.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-base font-bold text-ink">{organizer.name}</p>
                    <Badge variant={statusVariants[organizer.status] ?? 'sunny'}>
                      {statusLabels[organizer.status] ?? organizer.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">
                    Owner: {organizer.ownerName} · {organizer.ownerEmail}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {organizer.eventCount} event · terdaftar {formatDate(organizer.createdAt)}
                    {organizer.verifiedAt
                      ? ` · diverifikasi ${formatDate(organizer.verifiedAt)}`
                      : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {organizer.status !== 'verified' ? (
                    <Button
                      size="sm"
                      loading={pendingId === organizer.id}
                      onClick={() => void setStatus(organizer.id, 'verified')}
                    >
                      Verifikasi
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={pendingId === organizer.id}
                      onClick={() => void setStatus(organizer.id, 'pending')}
                    >
                      Kembalikan ke pending
                    </Button>
                  )}
                  {organizer.status !== 'rejected' ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      loading={pendingId === organizer.id}
                      onClick={() => void setStatus(organizer.id, 'rejected')}
                    >
                      Tolak
                    </Button>
                  ) : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
