import { graph } from '../graph/loader';
import { GraphEdge, GraphNode } from '../graph/types';

type Route = string[];

const SINK_KINDS = ['rds'];

const getNode = (name: string) => graph.nodes.get(name) as GraphNode;

export const filters: Record<string, (route: Route) => boolean> = {
  publicStart: (route) => getNode(route[0]).publicExposed === true,
  endsInSink: (route) => SINK_KINDS.includes(getNode(route[route.length - 1]).kind),
  hasVulnerability: (route) => route.some((name) => (getNode(name).vulnerabilities?.length ?? 0) > 0),
};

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
  const selectedFilters = filterNames.map((name) => filters[name]);
  const matchesAllFilters = (route: Route) => selectedFilters.every((filter) => filter(route));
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
