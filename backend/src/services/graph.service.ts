import { graph } from '../graph/loader';
import { GraphEdge } from '../graph/types';

export function getGraph() {
  const nodes = [...graph.nodes.values()].map((node) => ({ id: node.name, ...node }));
  const edges: GraphEdge[] = [...graph.adjacency].flatMap(([source, targets]) =>
    targets.map((target) => ({ id: `${source}->${target}`, source, target })),
  );
  return { nodes, edges };
}
