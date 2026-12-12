import type { OrderStatus, PaymentMethod, TicketStatus } from '@/types/ticketing';

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: 'Menunggu pembayaran',
  paid: 'Sudah dibayar',
  cancelled: 'Dibatalkan',
  expired: 'Kedaluwarsa',
  refunded: 'Dana dikembalikan',
};

export function orderStatusVariant(
  status: OrderStatus,
): 'sunny' | 'mint' | 'neutral' | 'coral' | 'brand' {
  switch (status) {
    case 'paid':
      return 'mint';
    case 'pending':
      return 'sunny';
    case 'cancelled':
      return 'coral';
    case 'refunded':
      return 'brand';
    default:
      return 'neutral';
  }
}

export const ticketStatusLabels: Record<TicketStatus, string> = {
  reserved: 'Menunggu pembayaran',
  valid: 'Aktif',
  checked_in: 'Sudah check-in',
  void: 'Tidak berlaku',
};

export function ticketStatusVariant(
  status: TicketStatus,
): 'sunny' | 'mint' | 'brand' | 'neutral' | 'coral' {
  switch (status) {
    case 'valid':
      return 'mint';
    case 'reserved':
      return 'sunny';
    case 'checked_in':
      return 'brand';
    default:
      return 'neutral';
  }
}

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  qris: 'QRIS',
  bank_transfer: 'Transfer bank',
  ewallet: 'E-wallet',
};

export function formatCountdown(expiresAt: string, now = Date.now()): string {
  const diff = new Date(expiresAt).getTime() - now;
  if (diff <= 0) {
    return 'Waktu pembayaran habis';
  }
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return `${minutes} menit ${String(seconds).padStart(2, '0')} detik`;
}

export function formatDateTime(isoDate: string, timeZone = 'Asia/Jakarta'): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
    hour12: false,
  }).format(new Date(isoDate));
}
