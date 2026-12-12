import type { Request, Response } from 'express';
import { getValidated } from '../../middleware/validate';
import { getRequestMeta } from '../../types/auth';
import { sendCreated, sendNoContent, sendOk } from '../../utils/http';
import * as organizerService from './organizer.service';
import type {
  CreateOrganizerEventInput,
  CreateTicketTypeInput,
  OrganizerEventsQuery,
  OrganizerOrdersQuery,
  UpdateOrganizerEventInput,
  UpdateTicketTypeInput,
} from './organizer.schema';

export async function overview(req: Request, res: Response): Promise<void> {
  sendOk(res, await organizerService.getOverview(req.auth!.organizerIds));
}

export async function listEvents(req: Request, res: Response): Promise<void> {
  const query = getValidated<OrganizerEventsQuery>(req);
  const { items, meta } = await organizerService.listEvents(req.auth!.organizerIds, query);
  sendOk(res, items, meta);
}

export async function detailEvent(req: Request, res: Response): Promise<void> {
  const event = await organizerService.getEvent(
    String(req.params.eventId),
    req.auth!.organizerIds,
  );
  sendOk(res, event);
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  const input = getValidated<CreateOrganizerEventInput>(req);
  const event = await organizerService.createEvent(
    req.auth!.organizerIds,
    input,
    req.auth!.user.id,
    getRequestMeta(req),
  );
  sendCreated(res, event);
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  const input = getValidated<UpdateOrganizerEventInput>(req);
  const event = await organizerService.updateEvent(
    String(req.params.eventId),
    req.auth!.organizerIds,
    input,
    req.auth!.user.id,
    req.auth!.permissions,
    getRequestMeta(req),
  );
  sendOk(res, event);
}

export async function deleteEvent(req: Request, res: Response): Promise<void> {
  await organizerService.deleteEvent(
    String(req.params.eventId),
    req.auth!.organizerIds,
    req.auth!.user.id,
    getRequestMeta(req),
  );
  sendNoContent(res);
}

export async function listTicketTypes(req: Request, res: Response): Promise<void> {
  sendOk(
    res,
    await organizerService.listTicketTypes(
      String(req.params.eventId),
      req.auth!.organizerIds,
    ),
  );
}

export async function createTicketType(req: Request, res: Response): Promise<void> {
  const input = getValidated<CreateTicketTypeInput>(req);
  const ticketType = await organizerService.createTicketType(
    String(req.params.eventId),
    req.auth!.organizerIds,
    input,
    req.auth!.user.id,
    getRequestMeta(req),
  );
  sendCreated(res, ticketType);
}

export async function updateTicketType(req: Request, res: Response): Promise<void> {
  const input = getValidated<UpdateTicketTypeInput>(req);
  const ticketType = await organizerService.updateTicketType(
    String(req.params.eventId),
    String(req.params.ticketTypeId),
    req.auth!.organizerIds,
    input,
    req.auth!.user.id,
    getRequestMeta(req),
  );
  sendOk(res, ticketType);
}

export async function deleteTicketType(req: Request, res: Response): Promise<void> {
  await organizerService.deleteTicketType(
    String(req.params.eventId),
    String(req.params.ticketTypeId),
    req.auth!.organizerIds,
    req.auth!.user.id,
    getRequestMeta(req),
  );
  sendNoContent(res);
}

export async function listOrders(req: Request, res: Response): Promise<void> {
  const query = getValidated<OrganizerOrdersQuery>(req);
  const { items, meta } = await organizerService.listOrders(req.auth!.organizerIds, query);
  sendOk(res, items, meta);
}

export async function detailOrder(req: Request, res: Response): Promise<void> {
  sendOk(
    res,
    await organizerService.getOrder(req.auth!.organizerIds, String(req.params.orderId)),
  );
}
