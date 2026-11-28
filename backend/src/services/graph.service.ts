import { graph } from '../graph/loader';

export function getGraph() {
  const nodes = [...graph.nodes.values()].map((node) => ({ id: node.name, ...node }));
  const edges = [...graph.adjacency].flatMap(([source, targets]) =>
    targets.map((target) => ({ id: `${source}->${target}`, source, target })),
  );
  return { nodes, edges };
}
