import { Request, Response } from 'express';
import { filterRegistry } from '../filters';

export function getFiltersHandler(_req: Request, res: Response) {
  const filters = [...filterRegistry.values()].map(({ name, description }) => ({ name, description }));
  res.json(filters);
}
