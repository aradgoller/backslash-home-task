import { Router } from 'express';
import { getRoutesHandler } from '../controllers/route.controller';
import { validateFilters } from '../middleware/validateFilters';

export const routeRouter = Router();

routeRouter.get('/routes', validateFilters, getRoutesHandler);
