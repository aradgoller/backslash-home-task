export interface GraphNode {
  id: string
  name: string
  kind: string
  publicExposed?: boolean
  vulnerabilities?: { file: string; severity: string; message: string }[]
}

export interface GraphEdge {
  id: string
  source: string
  target: string
}

export interface GraphResponse {
  nodes: GraphNode[]
  edges: GraphEdge[]
}

export async function fetchGraph(): Promise<GraphResponse> {
  const res = await fetch('/api/graph')
  if (!res.ok) throw new Error(`Failed to load graph: ${res.status}`)
  return res.json()
}
