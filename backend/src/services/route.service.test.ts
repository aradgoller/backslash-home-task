import { describe, expect, it } from 'vitest';
import { getRoutes } from './route.service';
import { getNode } from '../graph/loader';

describe('getRoutes', () => {
  it('publicStart: every route starts in a public service', () => {
    const { routes } = getRoutes(['publicStart']);
    expect(routes.length).toBeGreaterThan(0);
    for (const route of routes) {
      expect(getNode(route[0]).publicExposed).toBe(true);
    }
  });

  it('endsInSink: every route ends in an rds node', () => {
    const { routes } = getRoutes(['endsInSink']);
    expect(routes).toContainEqual(['order-service', 'prod-postgresdb']);
    for (const route of routes) {
      expect(getNode(route[route.length - 1]).kind).toBe('rds');
    }
  });

  it('hasVulnerability: every route has a vulnerable node', () => {
    const { routes } = getRoutes(['hasVulnerability']);
    expect(routes.length).toBeGreaterThan(0);
    for (const route of routes) {
      const hasVulnerableNode = route.some((name) => (getNode(name).vulnerabilities?.length ?? 0) > 0);
      expect(hasVulnerableNode).toBe(true);
    }
  });

  it('combines filters with AND', () => {
    const { routes } = getRoutes(['publicStart', 'endsInSink']);
    expect(routes).toEqual([]);
  });

  it('returns only the nodes and edges used by the matching routes', () => {
    const { nodes, edges, routes } = getRoutes(['endsInSink']);
    const routeNodes = new Set(routes.flat());
    expect(nodes.map((node) => node.id).sort()).toEqual([...routeNodes].sort());
    expect(edges).toContainEqual({ id: 'auth-service->prod-postgresdb', source: 'auth-service', target: 'prod-postgresdb' });
  });
});
