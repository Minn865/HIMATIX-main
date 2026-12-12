import { api } from '@/lib/api';
import type { ApiSuccess } from '@/types/api';
import type {
  CreateOrderInput,
  CreateOrderResult,
  OrderDetail,
  OrderStatus,
  OrderSummary,
  PaymentMethod,
  Ticket,
  TicketStatus,
} from '@/types/ticketing';

export function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  return api.post<CreateOrderResult>('/orders', input);
}

export function fetchMyOrders(params: {
  page?: number;
  status?: OrderStatus;
}): Promise<{ items: OrderSummary[]; meta: ApiSuccess<OrderSummary[]>['meta'] }> {
  return api
    .getWithMeta<OrderSummary[]>('/orders', { page: params.page, perPage: 10, status: params.status })
    .then((response) => ({ items: response.data, meta: response.meta }));
}

export function fetchOrderDetail(orderId: string): Promise<OrderDetail> {
  return api.get<OrderDetail>(`/orders/${encodeURIComponent(orderId)}`);
}

export function payOrder(orderId: string, method: PaymentMethod): Promise<OrderDetail> {
  return api.post<OrderDetail>(`/orders/${encodeURIComponent(orderId)}/pay`, { method });
}

export function cancelOrder(orderId: string): Promise<OrderDetail> {
  return api.post<OrderDetail>(`/orders/${encodeURIComponent(orderId)}/cancel`);
}

export function fetchMyTickets(params: {
  status?: TicketStatus;
}): Promise<Ticket[]> {
  return api.get<Ticket[]>('/tickets', { perPage: 50, status: params.status });
}

export function fetchTicketByCode(code: string): Promise<Ticket> {
  return api.get<Ticket>(`/tickets/${encodeURIComponent(code)}`);
}
