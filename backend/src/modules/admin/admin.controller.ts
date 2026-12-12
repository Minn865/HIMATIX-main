import type { Request, Response } from 'express';
import { getValidated } from '../../middleware/validate';
import { getRequestMeta } from '../../types/auth';
import { sendOk } from '../../utils/http';
import * as adminService from './admin.service';
import type { z } from 'zod';
import type { adminUsersQuerySchema, updateOrganizerStatusSchema, updateUserStatusSchema } from './admin.schema';

export async function overview(_req: Request, res: Response): Promise<void> {
  sendOk(res, await adminService.getOverview());
}

export async function users(req: Request, res: Response): Promise<void> {
  const query = getValidated<z.infer<typeof adminUsersQuerySchema>>(req);
  const { items, meta } = await adminService.listUsers(query);
  sendOk(res, items, meta);
}

export async function updateUserStatus(req: Request, res: Response): Promise<void> {
  const input = getValidated<z.infer<typeof updateUserStatusSchema>>(req);
  const user = await adminService.updateUserStatus(
    req.auth!.user.id,
    String(req.params.userId),
    input.status,
    getRequestMeta(req),
  );
  sendOk(res, user);
}

export async function organizers(_req: Request, res: Response): Promise<void> {
  sendOk(res, await adminService.listOrganizers());
}

export async function updateOrganizerStatus(req: Request, res: Response): Promise<void> {
  const input = getValidated<z.infer<typeof updateOrganizerStatusSchema>>(req);
  const organizer = await adminService.updateOrganizerStatus(
    req.auth!.user.id,
    String(req.params.organizerId),
    input.status,
    getRequestMeta(req),
  );
  sendOk(res, organizer);
}
