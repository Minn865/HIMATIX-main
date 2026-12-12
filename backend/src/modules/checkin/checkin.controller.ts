import type { Request, Response } from 'express';
import { getValidated } from '../../middleware/validate';
import { getRequestMeta } from '../../types/auth';
import { sendOk } from '../../utils/http';
import * as checkinService from './checkin.service';
import type { checkinRecentQuerySchema, checkinSummaryQuerySchema, checkinValidateSchema } from './checkin.schema';
import type { z } from 'zod';

export async function validate(req: Request, res: Response): Promise<void> {
  const input = getValidated<z.infer<typeof checkinValidateSchema>>(req);
  const ticket = await checkinService.validateTicket(
    req.auth!.organizerIds,
    input.token,
    req.auth!.user.id,
    getRequestMeta(req),
  );
  sendOk(res, ticket);
}

export async function summary(req: Request, res: Response): Promise<void> {
  const query = getValidated<z.infer<typeof checkinSummaryQuerySchema>>(req);
  sendOk(res, await checkinService.getSummary(req.auth!.organizerIds, query.eventId));
}

export async function recent(req: Request, res: Response): Promise<void> {
  const query = getValidated<z.infer<typeof checkinRecentQuerySchema>>(req);
  sendOk(
    res,
    await checkinService.recentCheckins(req.auth!.organizerIds, query.eventId, query.limit),
  );
}

export async function events(req: Request, res: Response): Promise<void> {
  sendOk(res, await checkinService.listCheckinEvents(req.auth!.organizerIds));
}
