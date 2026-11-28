import { Router } from 'express';
import { getGraphHandler } from '../controllers/graph.controller';

export const graphRouter = Router();

graphRouter.get('/graph', getGraphHandler);
