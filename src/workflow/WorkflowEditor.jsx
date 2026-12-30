import { useCallback, useEffect, useMemo, useState } from 'react';
import { Background, Controls, ReactFlow, useEdgesState, useNodesState, useReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/base.css';
import s from './Workflow.module.css';
import { saveWorkflow } from '../api.js';
import Button from '../components/ui/Button.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { ROLE_LABELS } from '../format.js';
import { kindOfHandle, makeEdge, makeNode, newId, toFlow, toGraph } from './graph.js';
import MoveEdge from './MoveEdge.jsx';
import RelocateModal from './RelocateModal.jsx';
import StageNode, { FlowInfo } from './StageNode.jsx';
import StagePanel from './StagePanel.jsx';

const nodeTypes = { stage: StageNode };
const edgeTypes = { move: MoveEdge };
const FIT = { padding: '36px', maxZoom: 1 };

// Unsaved changes are kept here while the person visits another page of the app.
let keptDraft = null; // { version, flow }

// The workflow as a drawing. `editable` people can change it; nothing takes effect until Save.
export default function WorkflowEditor({ workflow, editable, onSaved }) {
  const toast = useToast();
  const { fitView, screenToFlowPosition, getViewport, setViewport } = useReactFlow();
  const [initial] = useState(() => (editable && keptDraft?.version === workflow.version ? keptDraft.flow : toFlow(workflow.graph)));
  const [nodes, setNodes, onNodesChange] = useNodesState(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges);
  const [startId, setStartId] = useState(initial.startId);
  const [problems, setProblems] = useState([]);
  const [homeless, setHomeless] = useState(null); // deleted steps that still hold projects
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const graph = useMemo(() => toGraph({ nodes, edges, startId }), [nodes, edges, startId]);
  const savedGraph = useMemo(() => JSON.stringify(toGraph(toFlow(workflow.graph))), [workflow]);
  const dirty = JSON.stringify(graph) !== savedGraph;

  useEffect(() => {
    keptDraft = dirty ? { version: workflow.version, flow: toFlow(graph) } : null;
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, graph, workflow.version]);

  // --- selection -------------------------------------------------------------
  // Selecting an arrow opens the step it leaves from, with that arrow highlighted.
  const selectedEdge = edges.find((e) => e.selected);
  const selectedNode = nodes.find((n) => (selectedEdge ? n.id === selectedEdge.source : n.selected));
  const select = useCallback((id) => {
    setNodes((all) => all.map((n) => ({ ...n, selected: n.id === id })));
    setEdges((all) => all.map((e) => ({ ...e, selected: e.id === id })));
  }, [setNodes, setEdges]);

  // The side panel takes space from the drawing: slide the drawing so the step stays in sight.
  const selectedNodeId = selectedNode?.id;
  useEffect(() => {
    if (!selectedNodeId || !editable) return;
    const canvas = document.querySelector('[data-workflow-canvas]').getBoundingClientRect();
    const step = document.querySelector(`.react-flow__node[data-id="${selectedNodeId}"]`)?.getBoundingClientRect();
    const hidden = step ? step.right + 32 - canvas.right : 0;
    if (hidden > 0) setViewport({ ...getViewport(), x: getViewport().x - hidden }, { duration: 200 });
  }, [selectedNodeId, editable, getViewport, setViewport]);

  // --- changes ---------------------------------------------------------------
  const changeNode = (id, changes) => setNodes((all) => all.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...changes } } : n)));
  const changeEdge = (id, changes) => setEdges((all) => all.map((e) => (e.id === id
    ? { ...makeEdge({ id, from: e.source, to: e.target, ...e.data, ...changes }), selected: e.selected } : e)));
  const deleteEdge = (id) => setEdges((all) => all.filter((e) => e.id !== id));
  const deleteNode = (id) => {
    setNodes((all) => all.filter((n) => n.id !== id));
    setEdges((all) => all.filter((e) => e.source !== id && e.target !== id));
  };
  const connect = (from, to, kind) => {
    if (from === to || edges.some((e) => e.source === from && e.target === to)) return;
    const target = nodes.find((n) => n.id === to).data;
    const label = kind === 'back' ? 'Request changes' : target.isFinal ? 'Approve' : `Send to ${ROLE_LABELS[target.role]}`;
    const edge = makeEdge({ id: newId('move'), from, to, label, kind });
    setNodes((all) => all.map((n) => ({ ...n, selected: false })));
    setEdges((all) => [...all.map((e) => ({ ...e, selected: false })), { ...edge, selected: true }]);
  };
  const addStage = () => {
    const box = document.querySelector('[data-workflow-canvas]').getBoundingClientRect();
    const { x, y } = screenToFlowPosition({ x: box.left + box.width / 2, y: box.top + box.height * 0.15 });
    const node = makeNode({ id: newId('step'), name: 'New step', role: 'QA', canEdit: false, isFinal: false, x: Math.round(x - 95), y: Math.round(y) });
    setNodes((all) => [...all.map((n) => ({ ...n, selected: false })), { ...node, selected: true }]);
    setEdges((all) => all.map((e) => ({ ...e, selected: false })));
  };
  const replaceWith = (newGraph) => {
    const flow = toFlow(newGraph);
    setNodes(flow.nodes);
    setEdges(flow.edges);
    setStartId(flow.startId);
    setProblems([]);
    setError('');
    setTimeout(() => fitView(FIT), 50); // once the steps are drawn
  };

  const save = async (relocate) => {
    setBusy(true);
    setError('');
    setProblems([]);
    setHomeless(null);
    try {
      const saved = await saveWorkflow(graph, workflow.version, relocate);
      keptDraft = null;
      toast('Workflow saved. Every project now follows it.');
      onSaved(saved);
    } catch (err) {
      if (err.code === 'relocate') setHomeless(err.stages);
      else if (err.problems) setProblems(err.problems);
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const info = useMemo(() => ({
    startId, projectCounts: workflow.projectCounts, editable,
    problemIds: new Set(problems.map((p) => p.stageId || p.moveId))
  }), [startId, workflow, editable, problems]);

  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Workflow</h1>
          <p>
            {editable ? 'Click a step or an arrow to change it. Drag from a black dot to send work forward, or a red one to send it back.'
              : 'Every project moves through these steps. Only a Super Admin can change them.'}
          </p>
        </div>
        {editable && (
          <div className={s.tools}>
            <Button icon="plus" onClick={addStage}>Add step</Button>
            {dirty
              ? <Button variant="ghost" disabled={busy} onClick={() => replaceWith(workflow.graph)}>Discard changes</Button>
              : <Button variant="ghost" onClick={() => replaceWith(workflow.standard)}>Use the standard workflow</Button>}
            <Button variant="primary" disabled={!dirty || busy} onClick={() => save()}>{busy ? 'Saving…' : 'Save workflow'}</Button>
          </div>
        )}
      </div>

      {(error || problems.length > 0) && (
        <div className={s.messages} role="alert">
          {error && <div className="rl-error">{error}</div>}
          {problems.length > 0 && (
            <div className="rl-error">
              <strong>Not saved yet. Fix {problems.length === 1 ? 'this' : 'these'} first:</strong>
              <ul className={s.problems}>
                {problems.map((p) => (
                  <li key={p.message}>
                    {p.stageId || p.moveId ? <button type="button" onClick={() => select(p.stageId || p.moveId)}>{p.message}</button> : p.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className={s.layout}>
        <div className={s.canvas} data-workflow-canvas>
          <FlowInfo.Provider value={info}>
            <ReactFlow
              nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
              onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
              onConnect={(c) => connect(c.source, c.target, kindOfHandle(c.sourceHandle))} connectionRadius={70}
              nodesDraggable={editable} nodesConnectable={editable} elementsSelectable={editable}
              nodesFocusable={editable} edgesFocusable={editable} deleteKeyCode={editable ? ['Backspace', 'Delete'] : null}
              fitView fitViewOptions={FIT} minZoom={0.15} maxZoom={1.5} zoomOnScroll={false} preventScrolling={false}
            >
              <Background color="rgb(0 0 0 / .22)" gap={24} size={1.5} />
              <Controls showInteractive={false} />
            </ReactFlow>
          </FlowInfo.Provider>
        </div>
        {editable && selectedNode && (
          <aside className={s.panel} aria-label="Step settings">
            <StagePanel node={selectedNode} nodes={nodes} edges={edges} isStart={selectedNode.id === startId} selectedEdgeId={selectedEdge?.id}
              onChange={(changes) => changeNode(selectedNode.id, changes)} onMakeStart={() => setStartId(selectedNode.id)}
              onDelete={() => deleteNode(selectedNode.id)} onChangeEdge={changeEdge} onDeleteEdge={deleteEdge}
              onConnect={connect} onClose={() => select(null)} />
          </aside>
        )}
      </div>
      {homeless && <RelocateModal deleted={homeless} stages={graph.stages} onSave={save} onClose={() => setHomeless(null)} />}
    </>
  );
}
