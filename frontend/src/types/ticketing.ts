export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'expired' | 'refunded';
export type TicketStatus = 'reserved' | 'valid' | 'checked_in' | 'void';
export type PaymentMethod = 'qris' | 'bank_transfer' | 'ewallet';

export interface OrderEvent {
  id: string;
  slug: string;
  title: string;
  bannerUrl: string | null;
  city: string | null;
  venueName: string | null;
  startsAt: string;
  endsAt: string;
  timezone: string;
}

export interface OrderSummary {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  event: OrderEvent;
  buyer: { name: string; email: string };
  subtotal: number;
  serviceFee: number;
  total: number;
  currency: string;
  itemCount: number;
  paymentMethod: PaymentMethod | null;
  paidAt: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  ticketTypeId: string;
  ticketTypeName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface OrderTicket {
  id: string;
  code: string;
  qrToken?: string;
  attendeeName: string;
  attendeeEmail: string | null;
  status: TicketStatus;
  checkedInAt: string | null;
  ticketTypeName: string;
}

export interface OrderDetail extends OrderSummary {
  paymentReference: string | null;
  items: OrderItem[];
  tickets: OrderTicket[];
}

export interface Ticket extends Omit<OrderTicket, 'qrToken'> {
  qrToken: string;
  orderNumber: string;
  event: OrderEvent;
}

export interface CreateOrderInput {
  eventId: string;
  items: Array<{
    ticketTypeId: string;
    quantity: number;
    attendees?: Array<{ name: string; email?: string }>;
  }>;
  buyer?: { name?: string; email?: string; phone?: string };
}

export interface CreateOrderResult {
  orderId: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  serviceFee: number;
  total: number;
  expiresAt: string;
}

export interface OrganizerTicketType {
  id: string;
  eventId: string;
  name: string;
  description: string | null;
  price: number;
  quota: number;
  soldCount: number;
  remaining: number;
  maxPerOrder: number;
  salesStart: string | null;
  salesEnd: string | null;
  status: string;
  sortOrder: number;
}

export interface OrganizerEvent {
  id: string;
  slug: string;
  organizerId: string;
  organizerName: string;
  category: { id: string; name: string; slug: string };
  title: string;
  summary: string | null;
  description: string | null;
  bannerUrl: string | null;
  venueName: string | null;
  venueAddress: string | null;
  city: string | null;
  startsAt: string;
  endsAt: string;
  timezone: string;
  status: string;
  isFeatured: boolean;
  publishedAt: string | null;
  createdAt: string;
  ticketTypeCount: number;
  quotaTotal: number;
  soldTotal: number;
  paidRevenue: number;
  ticketTypes?: OrganizerTicketType[];
}

export interface OrganizerOverview {
  events: number;
  publishedEvents: number;
  draftEvents: number;
  ticketQuota: number;
  ticketsReserved: number;
  ticketsSold: number;
  paidOrders: number;
  pendingOrders: number;
  revenue: number;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    buyerName: string;
    eventTitle: string;
    total: number;
    status: string;
    createdAt: string;
  }>;
}

export interface CheckinSummary {
  eventId: string | null;
  issued: number;
  checkedIn: number;
  remaining: number;
}

export interface CheckinTicket {
  ticketId: string;
  code: string;
  attendeeName: string;
  attendeeEmail: string | null;
  ticketTypeName: string;
  status: string;
  checkedInAt: string | null;
  orderNumber: string;
  event: {
    id: string;
    slug: string;
    title: string;
    startsAt: string;
    endsAt: string;
    city: string | null;
    venueName: string | null;
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  createdAt: string;
  roles: Array<{ key: string; organizerId: string | null }>;
}

export interface AdminOrganizer {
  id: string;
  name: string;
  slug: string;
  status: string;
  ownerName: string;
  ownerEmail: string;
  eventCount: number;
  verifiedAt: string | null;
  createdAt: string;
}
