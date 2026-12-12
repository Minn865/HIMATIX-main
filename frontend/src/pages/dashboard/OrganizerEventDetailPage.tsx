import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTicketType,
  deleteTicketType,
  fetchOrganizerEvent,
  updateOrganizerEvent,
  updateTicketType,
} from '@/services/organizer.api';
import { Card, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Icon } from '@/components/Icon';
import { formatRupiah } from '@/lib/format';
import { formatDateTime } from '@/lib/ticketing';
import { getErrorMessage } from '@/lib/errors';

const statusLabels: Record<string, string> = {
  draft: 'Draft',
  published: 'Terbit',
  cancelled: 'Dibatalkan',
};

const statusVariants: Record<string, 'neutral' | 'mint' | 'coral'> = {
  draft: 'neutral',
  published: 'mint',
  cancelled: 'coral',
};

export function OrganizerEventDetailPage() {
  const { eventId = '' } = useParams();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const eventQuery = useQuery({
    queryKey: ['organizer', 'event', eventId],
    queryFn: () => fetchOrganizerEvent(eventId),
    enabled: Boolean(eventId),
  });

  const event = eventQuery.data;
  const [form, setForm] = useState({
    title: '',
    summary: '',
    description: '',
    venueName: '',
    venueAddress: '',
    city: '',
    startsAt: '',
    endsAt: '',
  });
  const [ticketForm, setTicketForm] = useState({
    name: '',
    price: '0',
    quota: '100',
    maxPerOrder: '4',
    description: '',
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['organizer'] });
    void queryClient.invalidateQueries({ queryKey: ['event'] });
    setError(null);
  };

  const statusMutation = useMutation({
    mutationFn: (status: 'draft' | 'published' | 'cancelled') =>
      updateOrganizerEvent(eventId, { status }),
    onSuccess: refresh,
    onError: (mutationError) => setError(getErrorMessage(mutationError)),
  });

  const editMutation = useMutation({
    mutationFn: () =>
      updateOrganizerEvent(eventId, {
        title: form.title.trim(),
        summary: form.summary.trim() || null,
        description: form.description.trim() || null,
        venueName: form.venueName.trim() || null,
        venueAddress: form.venueAddress.trim() || null,
        city: form.city.trim() || null,
        startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : undefined,
        endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : undefined,
      }),
    onSuccess: () => {
      refresh();
      setEditing(false);
    },
    onError: (mutationError) => setError(getErrorMessage(mutationError)),
  });

  const ticketMutation = useMutation({
    mutationFn: () =>
      createTicketType(eventId, {
        name: ticketForm.name.trim(),
        description: ticketForm.description.trim() || null,
        price: Number(ticketForm.price),
        quota: Number(ticketForm.quota),
        maxPerOrder: Number(ticketForm.maxPerOrder),
        status: 'active',
      }),
    onSuccess: () => {
      refresh();
      setTicketForm({ name: '', price: '0', quota: '100', maxPerOrder: '4', description: '' });
    },
    onError: (mutationError) => setError(getErrorMessage(mutationError)),
  });

  const typeStatusMutation = useMutation({
    mutationFn: ({ typeId, status }: { typeId: string; status: 'active' | 'inactive' }) =>
      updateTicketType(eventId, typeId, { status }),
    onSuccess: refresh,
    onError: (mutationError) => setError(getErrorMessage(mutationError)),
  });

  const deleteMutation = useMutation({
    mutationFn: (typeId: string) => deleteTicketType(eventId, typeId),
    onSuccess: () => {
      refresh();
      setDeleteTarget(null);
    },
    onError: (mutationError) => setError(getErrorMessage(mutationError)),
  });

  function startEditing() {
    if (!event) {
      return;
    }
    setForm({
      title: event.title,
      summary: event.summary ?? '',
      description: event.description ?? '',
      venueName: event.venueName ?? '',
      venueAddress: event.venueAddress ?? '',
      city: event.city ?? '',
      startsAt: event.startsAt.slice(0, 16),
      endsAt: event.endsAt.slice(0, 16),
    });
    setEditing(true);
  }

  if (eventQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  if (eventQuery.isError || !event) {
    return (
      <Alert variant="error" title="Event tidak ditemukan">
        <p>{getErrorMessage(eventQuery.error)}</p>
        <LinkButton to="/dashboard/organizer/events" size="sm" className="mt-3">
          Kembali ke daftar event
        </LinkButton>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/organizer/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-brand"
      >
        <Icon name="arrow-left" className="h-4 w-4" /> Event saya
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={statusVariants[event.status] ?? 'neutral'}>
              {statusLabels[event.status] ?? event.status}
            </Badge>
            <span className="text-xs font-semibold text-ink-soft">{event.category.name}</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            {event.title}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {formatDateTime(event.startsAt, event.timezone)} ·{' '}
            {event.venueName ?? 'Venue menyusul'} · {event.city ?? 'Indonesia'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={startEditing}>
            <Icon name="tools" className="h-4 w-4" /> Edit detail
          </Button>
          {event.status !== 'published' ? (
            <Button
              size="sm"
              loading={statusMutation.isPending}
              onClick={() => statusMutation.mutate('published')}
            >
              <Icon name="star" className="h-4 w-4" /> Terbitkan
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              loading={statusMutation.isPending}
              onClick={() => statusMutation.mutate('draft')}
            >
              Jadikan draft
            </Button>
          )}
          {event.status === 'published' ? (
            <LinkButton to={`/events/${event.slug}`} size="sm" variant="sunny">
              <Icon name="external" className="h-4 w-4" /> Lihat publik
            </LinkButton>
          ) : null}
        </div>
      </div>

      {error ? (
        <Alert variant="error" title="Aksi gagal">
          <p>{error}</p>
        </Alert>
      ) : null}

      {event.status !== 'published' ? (
        <Alert variant="info" title="Event belum terbit">
          <p>
            Event draft belum tampil di halaman publik. Tambahkan minimal satu tipe tiket aktif
            sebelum menerbitkan.
          </p>
        </Alert>
      ) : null}

      {editing ? (
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-ink">Edit detail event</h2>
          <form
            className="mt-4 space-y-4"
            onSubmit={(submitEvent) => {
              submitEvent.preventDefault();
              editMutation.mutate();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Judul"
                required
                value={form.title}
                onChange={(changeEvent) =>
                  setForm((current) => ({ ...current, title: changeEvent.target.value }))
                }
              />
              <Input
                label="Kota"
                value={form.city}
                onChange={(changeEvent) =>
                  setForm((current) => ({ ...current, city: changeEvent.target.value }))
                }
              />
              <Input
                label="Mulai"
                type="datetime-local"
                value={form.startsAt}
                onChange={(changeEvent) =>
                  setForm((current) => ({ ...current, startsAt: changeEvent.target.value }))
                }
              />
              <Input
                label="Selesai"
                type="datetime-local"
                value={form.endsAt}
                onChange={(changeEvent) =>
                  setForm((current) => ({ ...current, endsAt: changeEvent.target.value }))
                }
              />
              <Input
                label="Venue"
                value={form.venueName}
                onChange={(changeEvent) =>
                  setForm((current) => ({ ...current, venueName: changeEvent.target.value }))
                }
              />
              <Input
                label="Alamat venue"
                value={form.venueAddress}
                onChange={(changeEvent) =>
                  setForm((current) => ({ ...current, venueAddress: changeEvent.target.value }))
                }
              />
            </div>
            <Input
              label="Ringkasan"
              value={form.summary}
              onChange={(changeEvent) =>
                setForm((current) => ({ ...current, summary: changeEvent.target.value }))
              }
            />
            <Textarea
              label="Deskripsi"
              value={form.description}
              onChange={(changeEvent) =>
                setForm((current) => ({ ...current, description: changeEvent.target.value }))
              }
            />
            <div className="flex gap-2">
              <Button type="submit" loading={editMutation.isPending}>
                Simpan perubahan
              </Button>
              <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Kuota</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-ink">
            {event.quotaTotal.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-ink-soft">{event.ticketTypeCount} tipe tiket</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Terjual</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-ink">
            {event.soldTotal.toLocaleString('id-ID')}
          </p>
          <p className="text-xs text-ink-soft">Termasuk kuota terkunci</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Pendapatan</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand">
            {formatRupiah(event.paidRevenue)}
          </p>
          <p className="text-xs text-ink-soft">Dari pesanan lunas</p>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">Tipe tiket</h2>
          <LinkButton
            to={`/dashboard/organizer/orders?eventId=${event.id}`}
            size="sm"
            variant="outline"
          >
            Pesanan event ini
          </LinkButton>
        </div>

        <div className="mt-4 space-y-3">
          {event.ticketTypes?.length === 0 ? (
            <p className="text-sm text-ink-soft">
              Belum ada tipe tiket. Tambahkan di form bawah agar event dapat diterbitkan.
            </p>
          ) : (
            event.ticketTypes?.map((type) => (
              <div
                key={type.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-sm font-bold text-ink">{type.name}</p>
                    <Badge variant={type.status === 'active' ? 'mint' : 'neutral'}>
                      {type.status === 'active' ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {formatRupiah(type.price)} · {type.soldCount} terjual · sisa {type.remaining}{' '}
                    dari {type.quota}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      typeStatusMutation.mutate({
                        typeId: type.id,
                        status: type.status === 'active' ? 'inactive' : 'active',
                      })
                    }
                  >
                    {type.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                  {deleteTarget === type.id ? (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(type.id)}
                      >
                        Hapus
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(null)}>
                        Batal
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(type.id)}>
                      Hapus
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <form
          className="mt-5 space-y-4 border-t border-line pt-5"
          onSubmit={(submitEvent) => {
            submitEvent.preventDefault();
            ticketMutation.mutate();
          }}
        >
          <p className="text-sm font-bold text-ink">Tambah tipe tiket</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Nama tipe"
              required
              value={ticketForm.name}
              onChange={(changeEvent) =>
                setTicketForm((current) => ({ ...current, name: changeEvent.target.value }))
              }
            />
            <Input
              label="Harga (Rp)"
              type="number"
              min={0}
              required
              value={ticketForm.price}
              onChange={(changeEvent) =>
                setTicketForm((current) => ({ ...current, price: changeEvent.target.value }))
              }
            />
            <Input
              label="Kuota"
              type="number"
              min={1}
              required
              value={ticketForm.quota}
              onChange={(changeEvent) =>
                setTicketForm((current) => ({ ...current, quota: changeEvent.target.value }))
              }
            />
            <Select
              label="Maks per pesanan"
              value={ticketForm.maxPerOrder}
              onChange={(changeEvent) =>
                setTicketForm((current) => ({ ...current, maxPerOrder: changeEvent.target.value }))
              }
            >
              {[1, 2, 3, 4, 5, 6, 8, 10].map((value) => (
                <option key={value} value={value}>
                  {value} tiket
                </option>
              ))}
            </Select>
          </div>
          <Input
            label="Deskripsi tipe tiket"
            value={ticketForm.description}
            onChange={(changeEvent) =>
              setTicketForm((current) => ({ ...current, description: changeEvent.target.value }))
            }
          />
          <Button type="submit" loading={ticketMutation.isPending}>
            <Icon name="ticket" className="h-4 w-4" /> Tambah tipe tiket
          </Button>
        </form>
      </Card>
    </div>
  );
}
