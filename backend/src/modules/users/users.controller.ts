import type { Request, Response } from 'express';
import { UnauthorizedError } from '../../utils/errors';
import { sendOk } from '../../utils/http';
import { getValidated } from '../../middleware/validate';
import type { UpdateProfileInput } from './users.schema';
import * as usersService from './users.service';

export async function updateMe(req: Request, res: Response): Promise<void> {
  if (!req.auth) {
    throw new UnauthorizedError();
  }

  const input = getValidated<UpdateProfileInput>(req);
  const updated = await usersService.updateProfile(req.auth.user.id, input);
  sendOk(res, updated);
}
