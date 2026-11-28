# Backslash Home Task — Train Ticket Graph

Query engine and UI on top of the Train Ticket microservices graph (`backend/data/train-ticket-be.json`).

## Run

```bash
# backend (http://localhost:3000)
cd backend && npm install
API_KEY=<choose-a-key> npm run dev

# frontend
cd frontend && npm install
API_KEY=<same-key> npm run dev   # Vite proxies /api/* to the backend and adds the key
```

## API

All endpoints except `/health` require an `x-api-key` header matching `API_KEY`.

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Liveness check |
| GET | `/graph` | Full graph as `{ nodes, edges }` |

Example:

```bash
curl -H "x-api-key: $API_KEY" localhost:3000/graph
```

```json
{
  "nodes": [{ "id": "order-service", "name": "order-service", "kind": "service", "publicExposed": false, "vulnerabilities": [] }],
  "edges": [{ "id": "order-service->prod-postgresdb", "source": "order-service", "target": "prod-postgresdb" }]
}
```

## Design

- **Layers:** router (paths) → controller (HTTP) → service (logic).
- **Loading:** the JSON is loaded once at startup into memory (node map + adjacency list). The data is small and static, so no external cache is needed.
- **Response shape:** flat `nodes` / `edges` with edges referencing node ids, which is ready for client graph libraries (React Flow, Cytoscape, D3).

## Assumptions & data notes

- `name` is the unique node id; edges reference nodes by name.
- Edge `to` may be a string or an array; both are supported.
- Edges pointing to unknown nodes (e.g. `assurance-service`) are skipped with a warning.
