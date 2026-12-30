import { MarkerType } from '@xyflow/react';

// Converts between the workflow as the server stores it ({ startId, stages, moves }) and
// the nodes and edges React Flow draws.

// Forward arrows run between the sides of the steps, back arrows loop underneath.
const HANDLES = {
  forward: { sourceHandle: 'forward-out', targetHandle: 'forward-in' },
  back: { sourceHandle: 'back-out', targetHandle: 'back-in' }
};
export const kindOfHandle = (sourceHandle) => (sourceHandle === HANDLES.back.sourceHandle ? 'back' : 'forward');

export const makeNode = ({ id, x, y, ...data }) => ({ id, type: 'stage', position: { x, y }, data });

export const makeEdge = ({ id, from, to, label, kind }) => ({
  id, type: 'move', source: from, target: to, ...HANDLES[kind], data: { label, kind },
  markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18, color: kind === 'back' ? '#f04236' : '#000000' }
});

export const toFlow = (graph) => ({ nodes: graph.stages.map(makeNode), edges: graph.moves.map(makeEdge), startId: graph.startId });

// Steps are kept in reading order, so lists and charts follow the drawing.
export function toGraph({ nodes, edges, startId }) {
  const stages = nodes.map((n) => ({
    id: n.id, name: n.data.name, role: n.data.role, canEdit: n.data.canEdit, isFinal: n.data.isFinal,
    x: Math.round(n.position.x), y: Math.round(n.position.y)
  })).sort((a, b) => a.x - b.x || a.y - b.y);
  const moves = edges.map((e) => ({ id: e.id, from: e.source, to: e.target, label: e.data.label, kind: e.data.kind }));
  return { startId, stages, moves };
}

export const newId = (prefix) => `${prefix}-${crypto.getRandomValues(new Uint32Array(2)).join('')}`;
