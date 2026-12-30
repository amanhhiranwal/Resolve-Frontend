import s from './Workflow.module.css';
import Button, { IconButton } from '../components/ui/Button.jsx';
import Toggle from '../components/ui/Toggle.jsx';
import { ROLES, ROLE_LABELS } from '../format.js';

// One arrow out of a step: the button's text, and whether it sends work on or back.
function MoveFields({ edge, target, onChange, onDelete, highlighted }) {
  return (
    <li className={highlighted ? s.highlighted : ''}>
      <div className={s.moveHead}><span>To <strong>{target?.data.name}</strong></span><IconButton icon="trash" variant="danger" label={`Delete the arrow to ${target?.data.name}`} onClick={onDelete} /></div>
      <input className="rl-field" aria-label="Button text" maxLength={40} value={edge.data.label} onChange={(e) => onChange({ label: e.target.value })} />
      <select className="rl-field" aria-label="Direction" value={edge.data.kind} onChange={(e) => onChange({ kind: e.target.value })}>
        <option value="forward">Moves work forward</option>
        <option value="back">Sends work back for changes</option>
      </select>
    </li>
  );
}

// Everything about the selected step, including its arrows. All of it can be done here with
// the keyboard; dragging on the drawing is a shortcut.
export default function StagePanel({ node, nodes, edges, isStart, selectedEdgeId, onChange, onMakeStart, onDelete, onChangeEdge, onDeleteEdge, onConnect, onClose }) {
  const { data } = node;
  const outgoing = edges.filter((e) => e.source === node.id);
  const free = nodes.filter((n) => n.id !== node.id && !outgoing.some((e) => e.target === n.id));
  return (
    <>
      <div className={s.panelHead}><h2>Step</h2><IconButton icon="close" label="Close" onClick={onClose} /></div>
      <label className={s.field}><span>Name</span><input className="rl-field" maxLength={40} value={data.name} onChange={(e) => onChange({ name: e.target.value })} /></label>
      <label className={s.field}>
        <span>{data.isFinal ? 'Who can reopen it' : 'Who does this step'}</span>
        <select className="rl-field" value={data.role} onChange={(e) => onChange({ role: e.target.value })}>
          {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
        </select>
      </label>
      {!data.isFinal && <div className={s.toggle}><span>They can edit the course</span><Toggle label="They can edit the course" checked={data.canEdit} onChange={(canEdit) => onChange({ canEdit })} /></div>}
      {!isStart && <div className={s.toggle}><span>This is the end: the course is finished and can be downloaded</span><Toggle label="This is the end" checked={data.isFinal} onChange={(isFinal) => onChange({ isFinal, canEdit: data.canEdit && !isFinal })} /></div>}

      <h3>Buttons they can press</h3>
      {outgoing.length > 0 && (
        <ul className={s.moves}>
          {outgoing.map((e) => (
            <MoveFields key={e.id} edge={e} target={nodes.find((n) => n.id === e.target)} highlighted={e.id === selectedEdgeId}
              onChange={(changes) => onChangeEdge(e.id, changes)} onDelete={() => onDeleteEdge(e.id)} />
          ))}
        </ul>
      )}
      {free.length > 0 && (
        <select className="rl-field" aria-label="Add a button that leads to" value="" onChange={(e) => onConnect(node.id, e.target.value, data.isFinal ? 'back' : 'forward')}>
          <option value="">Add a button that leads to…</option>
          {free.map((n) => <option key={n.id} value={n.id}>{n.data.name}</option>)}
        </select>
      )}

      <div className={s.panelFoot}>
        {!isStart && !data.isFinal && <Button onClick={onMakeStart}>Start projects here</Button>}
        <Button variant="danger" icon="trash" onClick={onDelete}>Delete step</Button>
      </div>
    </>
  );
}
