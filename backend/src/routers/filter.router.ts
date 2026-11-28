import { Router } from 'express';
import { getFiltersHandler } from '../controllers/filter.controller';

export const filterRouter = Router();

filterRouter.get('/filters', getFiltersHandler);
