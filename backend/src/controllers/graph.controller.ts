import { Request, Response } from 'express';
import { getGraph } from '../services/graph.service';

export function getGraphHandler(_req: Request, res: Response) {
  res.json(getGraph());
}
