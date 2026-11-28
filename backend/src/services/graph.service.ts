import { graph } from '../graph/loader';
import { GraphEdge } from '../graph/types';

export function getGraph() {
  const nodes = [...graph.nodes.values()].map((node) => ({ id: node.name, ...node }));
  const edges: GraphEdge[] = [];
  for (const [source, targets] of graph.adjacency) {
    for (const target of targets) {
      edges.push({ id: `${source}->${target}`, source, target });
    }
  }
  return { nodes, edges };
}
