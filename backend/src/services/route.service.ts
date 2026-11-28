import { getNode, graph } from '../graph/loader';
import { GraphEdge, Route } from '../graph/types';
import { filterRegistry } from '../filters';

// Every simple path (no repeated node) with at least 2 nodes, computed once.
function enumerateRoutes(): Route[] {
  const routes: Route[] = [];
  const walk = (path: Route) => {
    if (path.length > 1) routes.push([...path]);
    const currentNode = path[path.length - 1];
    const neighbors = graph.adjacency.get(currentNode) ?? [];
    for (const next of neighbors) {
      if (!path.includes(next)) walk([...path, next]);
    }
  };
  for (const start of graph.nodes.keys()) walk([start]);
  return routes;
}

const allRoutes = enumerateRoutes();

export function getRoutes(filterNames: string[]) {
  const selectedFilters = filterNames.map((name) => filterRegistry.get(name)!);
  const matchesAllFilters = (route: Route) => selectedFilters.every((filter) => filter.matches(route));
  const routes = allRoutes.filter(matchesAllFilters);

  const nodeNames = new Set(routes.flat());
  const edges = new Map<string, GraphEdge>();
  for (const route of routes) {
    for (let i = 0; i < route.length - 1; i++) {
      const id = `${route[i]}->${route[i + 1]}`;
      edges.set(id, { id, source: route[i], target: route[i + 1] });
    }
  }

  return {
    nodes: [...nodeNames].map((name) => ({ id: name, ...getNode(name) })),
    edges: [...edges.values()],
    routes,
  };
}
