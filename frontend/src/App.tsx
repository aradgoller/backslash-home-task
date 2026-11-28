import { useEffect, useState } from 'react'
import { ReactFlow, Background, Controls, type Node, type Edge, MarkerType } from '@xyflow/react'
import dagre from '@dagrejs/dagre'
import '@xyflow/react/dist/style.css'
import { fetchFilters, fetchGraph, fetchRoutes, type FilterInfo, type GraphResponse } from './api'

const NODE_WIDTH = 180
const NODE_HEIGHT = 40

function nodeColor(node: GraphResponse['nodes'][number]) {
  if (node.vulnerabilities?.length) return '#e5484d'
  if (node.kind !== 'service') return '#30a46c'
  if (node.publicExposed) return '#0090ff'
  return '#8b8d98'
}

function toFlow(graph: GraphResponse): { nodes: Node[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph()
  g.setGraph({ rankdir: 'LR', nodesep: 20, ranksep: 80 })
  g.setDefaultEdgeLabel(() => ({}))
  graph.nodes.forEach((n) => g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT }))
  graph.edges.forEach((e) => g.setEdge(e.source, e.target))
  dagre.layout(g)

  const nodes = graph.nodes.map((n) => {
    const { x, y } = g.node(n.id)
    return {
      id: n.id,
      data: { label: n.id },
      position: { x: x - NODE_WIDTH / 2, y: y - NODE_HEIGHT / 2 },
      sourcePosition: 'right',
      targetPosition: 'left',
      style: { width: NODE_WIDTH, border: `2px solid ${nodeColor(n)}` },
    } as Node
  })
  const edges = graph.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    markerEnd: { type: MarkerType.ArrowClosed },
  }))
  return { nodes, edges }
}

function App() {
  const [flow, setFlow] = useState<{ nodes: Node[]; edges: Edge[] }>()
  const [error, setError] = useState<string>()
  const [selectedFilters, setSelectedFilters] = useState<string[]>([])
  const [filters, setFilters] = useState<FilterInfo[]>([])

  useEffect(() => {
    fetchFilters()
      .then(setFilters)
      .catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    const request = selectedFilters.length > 0 ? fetchRoutes(selectedFilters) : fetchGraph()
    request
      .then((graph) => setFlow(toFlow(graph)))
      .catch((err) => setError(err.message))
  }, [selectedFilters])

  const toggleFilter = (name: string) => {
    setSelectedFilters((current) =>
      current.includes(name) ? current.filter((n) => n !== name) : [...current, name],
    )
  }

  if (error) return <p>{error}</p>
  if (!flow) return <p>Loading…</p>

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <div className="filters">
        {filters.map((filter) => (
          <label key={filter.name}>
            <input
              type="checkbox"
              checked={selectedFilters.includes(filter.name)}
              onChange={() => toggleFilter(filter.name)}
            />
            {filter.description}
          </label>
        ))}
        {flow.nodes.length === 0 && <span>No routes match these filters</span>}
      </div>
      <div className="legend">
        <span style={{ color: '#0090ff' }}>■ public</span>
        <span style={{ color: '#30a46c' }}>■ sink / resource</span>
        <span style={{ color: '#e5484d' }}>■ vulnerable</span>
        <span style={{ color: '#8b8d98' }}>■ service</span>
      </div>
      <ReactFlow key={selectedFilters.join(',')} nodes={flow.nodes} edges={flow.edges} fitView>
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  )
}

export default App
