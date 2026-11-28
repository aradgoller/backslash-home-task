import { NextFunction, Request, Response } from 'express';
import { filterRegistry } from '../filters';

// ?filter=a&filter=b arrives as an array, ?filter=a as a string, no filter as undefined.
function parseFilterNames(filterQuery: unknown): string[] {
  const values = Array.isArray(filterQuery) ? filterQuery : [filterQuery];
  const names = values.filter((value) => typeof value === 'string');
  const uniqueNames = new Set(names);
  return [...uniqueNames];
}

const validFilters = () => [...filterRegistry.keys()];

export function validateFilters(req: Request, res: Response, next: NextFunction) {
  const names = parseFilterNames(req.query.filter);

  if (names.length === 0) {
    res.status(400).json({ error: 'At least one filter is required', validFilters: validFilters() });
    return;
  }
  const unknown = names.filter((name) => !filterRegistry.has(name));
  if (unknown.length > 0) {
    res.status(400).json({ error: `Unknown filter: ${unknown.join(', ')}`, validFilters: validFilters() });
    return;
  }

  res.locals.filterNames = names;
  next();
}
