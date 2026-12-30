import { createContext, useContext } from 'react';
import { Handle, Position } from '@xyflow/react';
import s from './Workflow.module.css';
import { ROLE_LABELS, count } from '../format.js';

// What every step needs to know besides its own data.
export const FlowInfo = createContext({ startId: null, projectCounts: {}, problemIds: new Set(), editable: false });

export default function StageNode({ id, data, selected }) {
  const { startId, projectCounts, problemIds, editable } = useContext(FlowInfo);
  const projects = projectCounts[id] || 0;
  const place = id === startId ? 'Start' : data.isFinal ? 'End' : null;
  const handle = `${s.handle} ${editable ? '' : s.fixed}`;
  return (
    <div className={`${s.stage} ${data.isFinal ? s.final : ''} ${selected ? s.selected : ''} ${problemIds.has(id) ? s.problem : ''}`}>
      <Handle id="forward-in" type="target" position={Position.Left} className={`${handle} ${s.target}`} isConnectable={editable} />
      <span className={s.top}><span className={s.role}>{ROLE_LABELS[data.role]}</span>{place}</span>
      <strong>{data.name || 'Unnamed step'}</strong>
      <span>{data.isFinal ? 'Ready to download' : data.canEdit ? 'Edits the course' : 'Checks the course'}</span>
      <span className={projects ? s.busy : ''}>{projects ? `${count(projects, 'project')} here now` : 'No projects here'}</span>
      {!data.isFinal && <Handle id="forward-out" type="source" position={Position.Right} className={handle} isConnectable={editable} />}
      <Handle id="back-out" type="source" position={Position.Bottom} className={`${handle} ${s.backOut}`} isConnectable={editable} />
      <Handle id="back-in" type="target" position={Position.Bottom} className={`${handle} ${s.target} ${s.backIn}`} isConnectable={editable} />
    </div>
  );
}
