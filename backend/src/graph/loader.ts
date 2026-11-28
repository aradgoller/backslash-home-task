import fs from 'fs';
import path from 'path';
import { Graph, GraphNode } from './types';

interface RawGraph {
  nodes: GraphNode[];
  edges: { from: string; to: string | string[] }[];
}

export function loadGraph(filePath: string): Graph {
  const raw: RawGraph = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

  const nodes = new Map<string, GraphNode>();
  const adjacency = new Map<string, string[]>();
  for (const node of raw.nodes) {
    nodes.set(node.name, node);
    adjacency.set(node.name, []);
  }

  for (const edge of raw.edges) {
    const targets = Array.isArray(edge.to) ? edge.to : [edge.to];
    for (const target of targets) {
      if (!nodes.has(target)) {
        console.warn(`Skipping edge ${edge.from} -> ${target}: unknown node`);
        continue;
      }
      adjacency.get(edge.from)?.push(target);
    }
  }

  return { nodes, adjacency };
}

const GRAPH_FILE = process.env.GRAPH_FILE || path.resolve(__dirname, '../../data/train-ticket-be.json');

export const graph = loadGraph(GRAPH_FILE);

export const getNode = (name: string) => graph.nodes.get(name) as GraphNode;
