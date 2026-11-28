import express from 'express';
import { graphRouter } from './routers/graph.router';
import { routeRouter } from './routers/route.router';
import { filterRouter } from './routers/filter.router';
import { apiKeyAuth } from './middleware/auth';

const PORT = Number(process.env.PORT) || 3000;

if (!process.env.API_KEY) {
  console.error('Missing required API key configuration (see README)');
  process.exit(1);
}

const app = express();

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use(apiKeyAuth);
app.use(graphRouter);
app.use(routeRouter);
app.use(filterRouter);

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
