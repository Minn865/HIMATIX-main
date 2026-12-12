import type { Request, Response } from 'express';
import { NotFoundError } from '../../utils/errors';
import { sendOk } from '../../utils/http';
import { getValidated } from '../../middleware/validate';
import type { ListEventsQuery } from './events.schema';
import * as eventsService from './events.service';

export async function list(req: Request, res: Response): Promise<void> {
  const query = getValidated<ListEventsQuery>(req);
  const { items, meta } = await eventsService.listEvents(query);
  sendOk(res, items, meta);
}

export async function detail(req: Request, res: Response): Promise<void> {
  const slug = String(req.params.slug ?? '');
  const event = await eventsService.getEventBySlug(slug);

  if (!event) {
    throw new NotFoundError('Event tidak ditemukan atau belum dipublikasikan.');
  }

  sendOk(res, event);
}

export async function categories(_req: Request, res: Response): Promise<void> {
  sendOk(res, await eventsService.listCategories());
}
