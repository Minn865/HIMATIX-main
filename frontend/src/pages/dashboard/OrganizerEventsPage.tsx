import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  createOrganizerEvent,
  fetchOrganizerEvents,
  type OrganizerEventInput,
} from '@/services/organizer.api';
import { fetchCategories } from '@/services/events.api';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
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

export function OrganizerEventsPage() {
  const { organizerIds } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const eventsQuery = useQuery({
    queryKey: ['organizer', 'events', status, search],
    queryFn: () => fetchOrganizerEvents({ status: status || undefined, q: search || undefined }),
  });

  const categoriesQuery = useQuery({
    queryKey: ['event-categories'],
    queryFn: fetchCategories,
  });

  const [form, setForm] = useState({
    title: '',
    categoryId: '',
    city: '',
    venueName: '',
    venueAddress: '',
    startsAt: '',
    endsAt: '',
    summary: '',
    description: '',
    bannerUrl: '',
  });

  const createMutation = useMutation({
    mutationFn: (input: OrganizerEventInput) => createOrganizerEvent(input),
    onSuccess: (event) => {
      void queryClient.invalidateQueries({ queryKey: ['organizer'] });
      navigate(`/dashboard/organizer/events/${event.id}`);
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  });

  async function handleCreate(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    setFormError(null);

    const organizerId = organizerIds[0];
    if (!organizerId) {
      setFormError('Akun belum terhubung ke organizer.');
      return;
    }
    if (!form.categoryId) {
      setFormError('Pilih kategori event.');
      return;
    }
    if (!form.startsAt || !form.endsAt) {
      setFormError('Isi waktu mulai dan waktu selesai event.');
      return;
    }

    try {
      await createMutation.mutateAsync({
        organizerId,
        categoryId: form.categoryId,
        title: form.title.trim(),
        city: form.city.trim() || null,
        venueName: form.venueName.trim() || null,
        venueAddress: form.venueAddress.trim() || null,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
        summary: form.summary.trim() || null,
        description: form.description.trim() || null,
        bannerUrl: form.bannerUrl.trim() || null,
        timezone: 'Asia/Jakarta',
      });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Organizer</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Event Saya
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Kelola event, tipe tiket, publikasi, dan penjualan.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/dashboard/organizer"
            className="inline-flex h-9 items-center rounded-xl border-2 border-brand bg-white px-4 text-sm font-semibold text-brand"
          >
            Ringkasan
          </Link>
          <Button size="sm" onClick={() => setShowForm((value) => !value)}>
            <Icon name={showForm ? 'close' : 'calendar'} className="h-4 w-4" />
            {showForm ? 'Tutup form' : 'Buat event'}
          </Button>
        </div>
      </div>

      {organizerIds.length === 0 ? (
        <Alert variant="warning" title="Akun belum terhubung ke organizer">
          <p>Hubungi admin platform untuk menautkan akunmu ke organisasi.</p>
        </Alert>
      ) : null}

      {showForm ? (
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-ink">Event baru</h2>
          <p className="mt-1 text-xs text-ink-soft">
            Event baru disimpan sebagai draft. Tambahkan tipe tiket lalu terbitkan.
          </p>
          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Judul event"
                required
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({ ...current, title: event.target.value }))
                }
              />
              <Select
                label="Kategori"
                required
                value={form.categoryId}
                onChange={(event) =>
                  setForm((current) => ({ ...current, categoryId: event.target.value }))
                }
              >
                <option value="">Pilih kategori</option>
                {categoriesQuery.data?.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
              <Input
                label="Mulai"
                type="datetime-local"
                required
                value={form.startsAt}
                onChange={(event) =>
                  setForm((current) => ({ ...current, startsAt: event.target.value }))
                }
              />
              <Input
                label="Selesai"
                type="datetime-local"
                required
                value={form.endsAt}
                onChange={(event) =>
                  setForm((current) => ({ ...current, endsAt: event.target.value }))
                }
              />
              <Input
                label="Nama venue"
                value={form.venueName}
                onChange={(event) =>
                  setForm((current) => ({ ...current, venueName: event.target.value }))
                }
              />
              <Input
                label="Kota"
                value={form.city}
                onChange={(event) =>
                  setForm((current) => ({ ...current, city: event.target.value }))
                }
              />
            </div>
            <Input
              label="Alamat venue"
              value={form.venueAddress}
              onChange={(event) =>
                setForm((current) => ({ ...current, venueAddress: event.target.value }))
              }
            />
            <Input
              label="URL banner"
              hint="Opsional. Harus berupa URL gambar publik."
              value={form.bannerUrl}
              onChange={(event) =>
                setForm((current) => ({ ...current, bannerUrl: event.target.value }))
              }
            />
            <Input
              label="Ringkasan"
              hint="Maksimal 300 karakter."
              value={form.summary}
              onChange={(event) =>
                setForm((current) => ({ ...current, summary: event.target.value }))
              }
            />
            <Textarea
              label="Deskripsi"
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
            />
            {formError ? (
              <p className="rounded-xl bg-coral-soft px-3 py-2 text-xs font-semibold text-[#d94848]">
                {formError}
              </p>
            ) : null}
            <Button type="submit" loading={createMutation.isPending}>
              Simpan sebagai draft
            </Button>
          </form>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {[
          { value: '', label: 'Semua' },
          { value: 'draft', label: 'Draft' },
          { value: 'published', label: 'Terbit' },
          { value: 'cancelled', label: 'Dibatalkan' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setStatus(item.value)}
            className={
              status === item.value
                ? 'rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white'
                : 'rounded-full border border-ink/10 bg-white px-4 py-1.5 text-xs font-semibold text-ink-soft hover:border-brand/40'
            }
          >
            {item.label}
          </button>
        ))}
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari judul event"
          className="ml-auto h-9 rounded-xl border border-ink/10 bg-white px-3 text-sm focus:border-brand focus:outline-none"
        />
      </div>

      {eventsQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-3xl" />
          ))}
        </div>
      ) : eventsQuery.isError ? (
        <Alert variant="error" title="Gagal memuat event">
          <p>{getErrorMessage(eventsQuery.error)}</p>
        </Alert>
      ) : eventsQuery.data?.items.length === 0 ? (
        <EmptyState
          icon="calendar"
          title="Belum ada event"
          description="Buat event pertama untuk mulai menjual tiket di HIMATIX."
        />
      ) : (
        <div className="space-y-3">
          {eventsQuery.data?.items.map((event) => (
            <Card key={event.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusVariants[event.status] ?? 'neutral'}>
                      {statusLabels[event.status] ?? event.status}
                    </Badge>
                    <span className="text-xs text-ink-soft">{event.category.name}</span>
                  </div>
                  <Link
                    to={`/dashboard/organizer/events/${event.id}`}
                    className="mt-1.5 block font-display text-lg font-bold text-ink hover:text-brand"
                  >
                    {event.title}
                  </Link>
                  <p className="text-xs text-ink-soft">
                    {formatDateTime(event.startsAt, event.timezone)} ·{' '}
                    {event.venueName ?? 'Venue menyusul'} · {event.city ?? 'Indonesia'}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-right text-xs">
                  <div>
                    <p className="text-ink-soft">Tipe tiket</p>
                    <p className="font-bold text-ink">{event.ticketTypeCount}</p>
                  </div>
                  <div>
                    <p className="text-ink-soft">Terjual</p>
                    <p className="font-bold text-ink">{event.soldTotal}</p>
                  </div>
                  <div>
                    <p className="text-ink-soft">Pendapatan</p>
                    <p className="font-bold text-brand">{formatRupiah(event.paidRevenue)}</p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
