import { describe, expect, it } from 'vitest';
import { getGraph } from './graph.service';

describe('getGraph', () => {
  const { nodes, edges } = getGraph();

  it('returns every node from the JSON', () => {
    expect(nodes).toHaveLength(46);
  });

  it('returns edges with source, target and an id', () => {
    expect(edges).toContainEqual({
      id: 'order-service->prod-postgresdb',
      source: 'order-service',
      target: 'prod-postgresdb',
    });
  });

  it('skips edges to unknown nodes', () => {
    expect(edges.some((edge) => edge.target === 'assurance-service')).toBe(false);
  });
});
