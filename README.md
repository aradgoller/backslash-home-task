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

# backend unit tests
cd backend && npm test
```

## API

All endpoints except `/health` require an `x-api-key` header matching `API_KEY`.

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Liveness check |
| GET | `/graph` | Full graph as `{ nodes, edges }` |
| GET | `/filters` | Available filters as `[{ name, description }]` |
| GET | `/routes?filter=a&filter=b` | Routes matching **all** given filters, as `{ nodes, edges, routes }`. At least one filter is required. |

Filters: `publicStart` (first node is `publicExposed`), `endsInSink` (last node is `rds`), `hasVulnerability` (any node has vulnerabilities).

```bash
curl -H "x-api-key: $API_KEY" "localhost:3000/routes?filter=endsInSink&filter=hasVulnerability"
```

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
- **Loading:** the JSON is loaded once at startup into memory (node map + adjacency list). The data is small and static, so no external cache is needed. The graph (and all routes) are built at module top level; Node runs that code only on the first import and caches the module, so every later `import { graph }` reuses the same in-memory object — no disk reads per request.
- **Response shape:** flat `nodes` / `edges` with edges referencing node ids, which is ready for client graph libraries (React Flow, Cytoscape, D3).

## Adding a filter

Filters are pluggable. The endpoint, validation and UI have no filter-specific code.

1. Add a `RouteFilter` to `backend/src/filters/filters.ts`:

   ```ts
   export const myFilter: RouteFilter = {
     name: 'myFilter',
     description: 'Shown as the checkbox label',
     matches: (route) => route.length <= 3,
   };
   ```

2. Add it to the list in `backend/src/filters/index.ts`.

It is then accepted by `/routes?filter=myFilter`, listed by `GET /filters`, and shown as a checkbox in the UI.

## Assumptions & data notes

- `name` is the unique node id; edges reference nodes by name.
- Edge `to` may be a string or an array; both are supported.
- Edges pointing to unknown nodes (e.g. `assurance-service`) are skipped with a warning.
- A **route** is any directed path of 2+ nodes with no repeated node. All routes are computed once at startup; filters narrow them down.
- A **sink** is a node with `kind: "rds"`. `sqs` is a queue, not SQL, so it is not a sink.
- `publicStart` + `endsInSink` returns no routes: `frontend` only reaches `admin-basic-info-service` and its leaf services, and `gateway-service` has no edges.
