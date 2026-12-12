import type { Request, Response } from 'express';
import { getValidated } from '../../middleware/validate';
import { getRequestMeta } from '../../types/auth';
import { sendCreated, sendOk } from '../../utils/http';
import * as ordersService from './orders.service';
import type {
  CreateOrderInput,
  ListOrdersQuery,
  ListTicketsQuery,
  PayOrderInput,
} from './orders.schema';

export async function create(req: Request, res: Response): Promise<void> {
  const input = getValidated<CreateOrderInput>(req);
  const result = await ordersService.createOrder(req.auth!.user.id, input, getRequestMeta(req));
  sendCreated(res, result);
}

export async function listMine(req: Request, res: Response): Promise<void> {
  const query = getValidated<ListOrdersQuery>(req);
  const { items, meta } = await ordersService.listMyOrders(req.auth!.user.id, query);
  sendOk(res, items, meta);
}

export async function detailMine(req: Request, res: Response): Promise<void> {
  const order = await ordersService.getMyOrder(req.auth!.user.id, String(req.params.orderId));
  sendOk(res, order);
}

export async function pay(req: Request, res: Response): Promise<void> {
  const input = getValidated<PayOrderInput>(req);
  const order = await ordersService.payOrder(
    req.auth!.user.id,
    String(req.params.orderId),
    input,
    getRequestMeta(req),
  );
  sendOk(res, order);
}

export async function cancel(req: Request, res: Response): Promise<void> {
  const order = await ordersService.cancelOrder(
    req.auth!.user.id,
    String(req.params.orderId),
    getRequestMeta(req),
  );
  sendOk(res, order);
}

export async function listTickets(req: Request, res: Response): Promise<void> {
  const query = getValidated<ListTicketsQuery>(req);
  const { items, meta } = await ordersService.listMyTickets(req.auth!.user.id, query);
  sendOk(res, items, meta);
}

export async function ticketDetail(req: Request, res: Response): Promise<void> {
  const ticket = await ordersService.getMyTicket(req.auth!.user.id, String(req.params.code));
  sendOk(res, ticket);
}
