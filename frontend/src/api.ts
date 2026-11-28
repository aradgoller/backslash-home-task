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

export interface RoutesResponse extends GraphResponse {
  routes: string[][]
}

export async function fetchRoutes(filters: string[]): Promise<RoutesResponse> {
  const params = new URLSearchParams(filters.map((name) => ['filter', name]))
  const res = await fetch(`/api/routes?${params}`)
  if (!res.ok) throw new Error(`Failed to load routes: ${res.status}`)
  return res.json()
}

export interface FilterInfo {
  name: string
  description: string
}

export async function fetchFilters(): Promise<FilterInfo[]> {
  const res = await fetch('/api/filters')
  if (!res.ok) throw new Error(`Failed to load filters: ${res.status}`)
  return res.json()
}

export async function fetchGraph(): Promise<GraphResponse> {
  const res = await fetch('/api/graph')
  if (!res.ok) throw new Error(`Failed to load graph: ${res.status}`)
  return res.json()
}
