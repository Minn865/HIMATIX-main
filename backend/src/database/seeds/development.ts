import type { Knex } from 'knex';
import { hashPassword } from '../../utils/password';

const DEMO_PASSWORD = 'Password123!';

const roleSeed = [
  { key: 'customer', name: 'Customer', description: 'Pengunjung yang membeli tiket.' },
  { key: 'organizer_owner', name: 'Organizer Owner', description: 'Pemilik organisasi event.' },
  { key: 'organizer_admin', name: 'Organizer Admin', description: 'Admin operasional organizer.' },
  { key: 'organizer_staff', name: 'Organizer Staff', description: 'Staf operasional organizer.' },
  { key: 'checkin_staff', name: 'Check-in Staff', description: 'Petugas validasi tiket.' },
  { key: 'super_admin', name: 'Super Admin', description: 'Administrator platform HIMATIX.' },
].map((role, index) => ({
  ...role,
  id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
}));

const permissionKeys = [
  'profile:read',
  'profile:write',
  'event:read',
  'event:write',
  'event:publish',
  'order:read',
  'order:manage',
  'ticket:checkin',
  'coupon:manage',
  'report:read',
  'member:manage',
  'finance:read',
  'finance:manage',
  'user:manage',
  'organizer:verify',
  'event:moderate',
  'audit:read',
  'platform:settings',
].map((key, index) => ({
  key,
  id: `00000000-0000-4000-9000-${String(index + 1).padStart(12, '0')}`,
}));

const rolePermissionMap: Record<string, string[]> = {
  customer: ['profile:read', 'profile:write'],
  organizer_owner: [
    'profile:read',
    'profile:write',
    'event:read',
    'event:write',
    'event:publish',
    'order:read',
    'order:manage',
    'ticket:checkin',
    'coupon:manage',
    'report:read',
    'member:manage',
    'finance:read',
  ],
  organizer_admin: [
    'profile:read',
    'profile:write',
    'event:read',
    'event:write',
    'order:read',
    'order:manage',
    'ticket:checkin',
    'coupon:manage',
    'report:read',
  ],
  organizer_staff: [
    'profile:read',
    'profile:write',
    'event:read',
    'order:read',
    'ticket:checkin',
    'report:read',
  ],
  checkin_staff: ['profile:read', 'profile:write', 'event:read', 'ticket:checkin'],
  super_admin: permissionKeys.map((permission) => permission.key),
};

const categorySeed = [
  { name: 'Konser & Musik', slug: 'konser-musik', icon: 'music' },
  { name: 'Seminar', slug: 'seminar', icon: 'mic' },
  { name: 'Workshop', slug: 'workshop', icon: 'tools' },
  { name: 'Festival', slug: 'festival', icon: 'sparkles' },
  { name: 'Olahraga', slug: 'olahraga', icon: 'trophy' },
  { name: 'Komunitas', slug: 'komunitas', icon: 'users' },
  { name: 'Pameran', slug: 'pameran', icon: 'palette' },
  { name: 'Lainnya', slug: 'lainnya', icon: 'dots' },
].map((category, index) => ({
  ...category,
  id: `00000000-0000-4000-a000-${String(index + 1).padStart(12, '0')}`,
  sort_order: index,
}));

const organizerId = '00000000-0000-4000-c000-000000000001';

const userSeed = [
  { name: 'Rani Putri', email: 'customer@himatix.dev', role: 'customer', scoped: false },
  { name: 'Dimas Pratama', email: 'owner@himatix.dev', role: 'organizer_owner', scoped: true },
  { name: 'Sinta Maharani', email: 'admin@himatix.dev', role: 'organizer_admin', scoped: true },
  { name: 'Bagus Nugroho', email: 'staff@himatix.dev', role: 'organizer_staff', scoped: true },
  { name: 'John Doe', email: 'checkin@himatix.dev', role: 'checkin_staff', scoped: true },
  { name: 'Super Admin', email: 'superadmin@himatix.dev', role: 'super_admin', scoped: false },
].map((user, index) => ({
  ...user,
  id: `00000000-0000-4000-b000-${String(index + 1).padStart(12, '0')}`,
  phone: `0812000000${String(index + 1).padStart(2, '0')}`,
}));

function addDays(base: Date, days: number): Date {
  const next = new Date(base);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function withHour(base: Date, hourUtc: number): Date {
  const next = new Date(base);
  next.setUTCHours(hourUtc, 0, 0, 0);
  return next;
}

const eventSeed = [
  {
    id: '00000000-0000-4000-d000-000000000001',
    title: 'Summer Fest Music Festival',
    slug: 'summer-fest-music-festival',
    summary: 'Festival musik terbesar tahun ini dengan penampilan spesial dari berbagai musisi ternama.',
    categorySlug: 'konser-musik',
    city: 'Jakarta',
    venueName: 'GBK Senayan',
    venueAddress: 'Gelora Bung Karno, Senayan, Jakarta Pusat',
    offsetDays: 21,
    startHour: 10,
    durationHours: 8,
    featured: true,
  },
  {
    id: '00000000-0000-4000-d000-000000000002',
    title: 'Tech Summit Indonesia',
    slug: 'tech-summit-indonesia',
    summary: 'Bertemu praktisi teknologi, startup founder, dan talenta digital dalam satu panggung.',
    categorySlug: 'seminar',
    city: 'Jakarta',
    venueName: 'Jakarta Convention Center',
    venueAddress: 'Jl. Gatot Subroto, Jakarta Pusat',
    offsetDays: 45,
    startHour: 9,
    durationHours: 7,
    featured: true,
  },
  {
    id: '00000000-0000-4000-d000-000000000003',
    title: 'Creative Workshop Design Thinking',
    slug: 'creative-workshop-design-thinking',
    summary: 'Workshop intensif design thinking untuk tim produk, desainer, dan founder.',
    categorySlug: 'workshop',
    city: 'Bandung',
    venueName: 'Gedung Creative Hub',
    venueAddress: 'Jl. Braga No. 12, Bandung',
    offsetDays: 12,
    startHour: 9,
    durationHours: 4,
    featured: true,
  },
  {
    id: '00000000-0000-4000-d000-000000000004',
    title: 'Indie Music Night Vol. 2',
    slug: 'indie-music-night-vol-2',
    summary: 'Malam penuh energi bersama band indie pilihan dari berbagai kota.',
    categorySlug: 'konser-musik',
    city: 'Yogyakarta',
    venueName: 'Jogja Expo Center',
    venueAddress: 'Jl. Raya Janti, Yogyakarta',
    offsetDays: 30,
    startHour: 19,
    durationHours: 4,
    featured: true,
  },
  {
    id: '00000000-0000-4000-d000-000000000005',
    title: 'Startup Weekend Jakarta',
    slug: 'startup-weekend-jakarta',
    summary: 'Bangun ide startup dalam 54 jam bersama mentor dan komunitas.',
    categorySlug: 'festival',
    city: 'Jakarta',
    venueName: 'Kuningan City Hall',
    venueAddress: 'Jl. Prof. Dr. Satrio, Jakarta Selatan',
    offsetDays: 60,
    startHour: 8,
    durationHours: 10,
    featured: false,
  },
  {
    id: '00000000-0000-4000-d000-000000000006',
    title: 'Campus Creative Expo',
    slug: 'campus-creative-expo',
    summary: 'Pameran karya kreatif mahasiswa: desain, film, fotografi, dan media interaktif.',
    categorySlug: 'pameran',
    city: 'Surabaya',
    venueName: 'Grand City Convention Hall',
    venueAddress: 'Jl. Walikota Mustajab, Surabaya',
    offsetDays: 75,
    startHour: 10,
    durationHours: 9,
    featured: false,
  },
];

export async function runDevelopmentSeed(db: Knex): Promise<void> {
  const now = new Date();
  const demoPasswordHash = await hashPassword(DEMO_PASSWORD);
  await db('roles')
    .insert(
      roleSeed.map((role) => ({
        ...role,
        is_system: true,
        created_at: now,
        updated_at: now,
      })),
    )
    .onConflict('id')
    .merge(['key', 'name', 'description', 'updated_at']);

  await db('permissions')
    .insert(
      permissionKeys.map((permission) => ({
        ...permission,
        description: null,
        created_at: now,
        updated_at: now,
      })),
    )
    .onConflict('id')
    .merge(['key', 'updated_at']);

  const roleIds = new Map(roleSeed.map((role) => [role.key, role.id]));
  const permissionIds = new Map(permissionKeys.map((permission) => [permission.key, permission.id]));

  const rolePermissionRows = Object.entries(rolePermissionMap).flatMap(([roleKey, permissions]) => {
    const roleId = roleIds.get(roleKey);
    if (!roleId) {
      return [];
    }
    return permissions.map((permissionKey) => ({
      role_id: roleId,
      permission_id: permissionIds.get(permissionKey) as string,
    }));
  });

  await db('role_permissions').insert(rolePermissionRows).onConflict().ignore();

  await db('event_categories')
    .insert(
      categorySeed.map((category) => ({
        ...category,
        created_at: now,
        updated_at: now,
      })),
    )
    .onConflict('id')
    .merge(['name', 'slug', 'icon', 'sort_order', 'updated_at']);

  await db('users')
    .insert(
      userSeed.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        password_hash: demoPasswordHash,
        phone: user.phone,
        status: 'active',
        created_at: now,
        updated_at: now,
      })),
    )
    .onConflict('id')
    .merge(['name', 'email', 'password_hash', 'phone', 'status', 'updated_at']);

  const ownerId = userSeed.find((user) => user.role === 'organizer_owner')?.id as string;

  await db('organizers')
    .insert({
      id: organizerId,
      owner_user_id: ownerId,
      name: 'Soundwave Organizer',
      slug: 'soundwave-organizer',
      description:
        'Penyelenggara event musik, komunitas, dan pengalaman kreatif di seluruh Indonesia.',
      logo_url: null,
      status: 'verified',
      verified_at: now,
      created_at: now,
      updated_at: now,
    })
    .onConflict('id')
    .merge(['name', 'description', 'status', 'verified_at', 'updated_at']);

  const memberTitles: Record<string, string> = {
    organizer_owner: 'Founder',
    organizer_admin: 'Operations Lead',
    organizer_staff: 'Event Crew',
    checkin_staff: 'Gate Crew',
  };

  await db('organizer_members')
    .insert(
      userSeed
        .filter((user) => user.scoped)
        .map((user) => ({
          organizer_id: organizerId,
          user_id: user.id,
          title: memberTitles[user.role] ?? null,
          created_at: now,
        })),
    )
    .onConflict()
    .ignore();

  const platformUsers = userSeed.filter((user) => !user.scoped);
  const organizerUsers = userSeed.filter((user) => user.scoped);

  await db('user_roles')
    .insert(
      platformUsers.map((user) => ({
        user_id: user.id,
        role_id: roleIds.get(user.role) as string,
        created_at: now,
      })),
    )
    .onConflict()
    .ignore();

  await db('organizer_member_roles')
    .insert(
      organizerUsers.map((user) => ({
        organizer_id: organizerId,
        user_id: user.id,
        role_id: roleIds.get(user.role) as string,
        created_at: now,
      })),
    )
    .onConflict()
    .ignore();

  const categoryIds = new Map(categorySeed.map((category) => [category.slug, category.id]));

  await db('events')
    .insert(
      eventSeed.map((event) => {
        const start = withHour(addDays(now, event.offsetDays), event.startHour);
        const end = new Date(start.getTime() + event.durationHours * 60 * 60 * 1000);
        return {
          id: event.id,
          organizer_id: organizerId,
          category_id: categoryIds.get(event.categorySlug) as string,
          title: event.title,
          slug: event.slug,
          summary: event.summary,
          description: `${event.summary}\n\nAcara ini diselenggarakan oleh Soundwave Organizer. Pilih tipe tiket yang tersedia, selesaikan pemesanan, dan tunjukkan tiket elektronik ber-QR saat check-in di lokasi.`,
          banner_url: null,
          venue_name: event.venueName,
          venue_address: event.venueAddress,
          city: event.city,
          starts_at: start,
          ends_at: end,
          timezone: 'Asia/Jakarta',
          status: 'published',
          is_featured: event.featured,
          published_at: now,
          created_at: now,
          updated_at: now,
        };
      }),
    )
    .onConflict('id')
    .merge([
      'category_id',
      'title',
      'summary',
      'description',
      'venue_name',
      'venue_address',
      'city',
      'starts_at',
      'ends_at',
      'status',
      'is_featured',
      'updated_at',
    ]);

  const eventStarts = new Map(
    eventSeed.map((event) => [
      event.id,
      withHour(addDays(now, event.offsetDays), event.startHour),
    ]),
  );

  const ticketSeed = [
    {
      id: '00000000-0000-4000-e000-000000000001',
      eventId: '00000000-0000-4000-d000-000000000001',
      name: 'Festival Pass',
      description: 'Akses seluruh area festival untuk satu hari.',
      price: 350000,
      quota: 500,
      maxPerOrder: 6,
    },
    {
      id: '00000000-0000-4000-e000-000000000002',
      eventId: '00000000-0000-4000-d000-000000000001',
      name: 'VIP Pass',
      description: 'Akses festival plus area VIP dan fast lane masuk.',
      price: 750000,
      quota: 100,
      maxPerOrder: 4,
    },
    {
      id: '00000000-0000-4000-e000-000000000003',
      eventId: '00000000-0000-4000-d000-000000000002',
      name: 'Regular',
      description: 'Akses seluruh sesi seminar dan pameran teknologi.',
      price: 250000,
      quota: 200,
      maxPerOrder: 4,
    },
    {
      id: '00000000-0000-4000-e000-000000000004',
      eventId: '00000000-0000-4000-d000-000000000002',
      name: 'Pro Pass',
      description: 'Akses seminar, workshop terbatas, dan networking lounge.',
      price: 450000,
      quota: 80,
      maxPerOrder: 2,
    },
    {
      id: '00000000-0000-4000-e000-000000000005',
      eventId: '00000000-0000-4000-d000-000000000003',
      name: 'Early Bird',
      description: 'Harga khusus untuk 30 peserta pertama.',
      price: 150000,
      quota: 30,
      maxPerOrder: 2,
    },
    {
      id: '00000000-0000-4000-e000-000000000006',
      eventId: '00000000-0000-4000-d000-000000000003',
      name: 'Regular',
      description: 'Kursi workshop reguler termasuk materi dan sertifikat.',
      price: 200000,
      quota: 40,
      maxPerOrder: 2,
    },
    {
      id: '00000000-0000-4000-e000-000000000007',
      eventId: '00000000-0000-4000-d000-000000000004',
      name: 'Presale',
      description: 'Tiket presale dengan harga lebih hemat.',
      price: 120000,
      quota: 150,
      maxPerOrder: 4,
    },
    {
      id: '00000000-0000-4000-e000-000000000008',
      eventId: '00000000-0000-4000-d000-000000000004',
      name: 'Regular',
      description: 'Tiket masuk reguler Indie Music Night Vol. 2.',
      price: 175000,
      quota: 200,
      maxPerOrder: 4,
    },
    {
      id: '00000000-0000-4000-e000-000000000009',
      eventId: '00000000-0000-4000-d000-000000000005',
      name: 'Participant',
      description: 'Akses penuh 54 jam termasuk makan dan mentor.',
      price: 100000,
      quota: 100,
      maxPerOrder: 1,
    },
    {
      id: '00000000-0000-4000-e000-000000000010',
      eventId: '00000000-0000-4000-d000-000000000006',
      name: 'Daily Pass',
      description: 'Tiket masuk pameran untuk satu hari.',
      price: 25000,
      quota: 500,
      maxPerOrder: 6,
    },
  ];

  await db('ticket_types')
    .insert(
      ticketSeed.map((ticket, index) => ({
        id: ticket.id,
        event_id: ticket.eventId,
        name: ticket.name,
        description: ticket.description,
        price: ticket.price,
        quota: ticket.quota,
        sold_count: 0,
        max_per_order: ticket.maxPerOrder,
        sales_start: null,
        sales_end: eventStarts.get(ticket.eventId) ?? null,
        status: 'active',
        sort_order: index,
        created_at: now,
        updated_at: now,
      })),
    )
    .onConflict('id')
    .merge([
      'event_id',
      'name',
      'description',
      'price',
      'quota',
      'max_per_order',
      'sales_end',
      'status',
      'sort_order',
      'updated_at',
    ]);
}
