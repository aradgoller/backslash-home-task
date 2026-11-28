import { Request, Response } from 'express';
import { getRoutes } from '../services/route.service';

export function getRoutesHandler(_req: Request, res: Response) {
  res.json(getRoutes(res.locals.filterNames));
}
