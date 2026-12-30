import { useContext } from 'react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath } from '@xyflow/react';
import s from './Workflow.module.css';
import { FlowInfo } from './StageNode.jsx';

// An arrow labelled with the button people press to follow it.
export default function MoveEdge({ id, sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, data, markerEnd, selected }) {
  const { problemIds } = useContext(FlowInfo);
  const isBack = data.kind === 'back';

  let path;
  let labelX;
  let labelY;
  if (isBack) {
    // Loops under the steps, deeper the further it goes.
    const depth = 50 + Math.abs(targetX - sourceX) * 0.2;
    path = `M${sourceX},${sourceY} C${sourceX},${sourceY + depth} ${targetX},${targetY + depth} ${targetX},${targetY}`;
    labelX = (sourceX + targetX) / 2;
    labelY = (sourceY + targetY) / 2 + depth * 0.75;
  } else {
    [path, labelX, labelY] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition });
  }

  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} interactionWidth={28}
        className={`${s.edge} ${isBack ? s.backEdge : ''} ${selected ? s.edgeSelected : ''}`} />
      <EdgeLabelRenderer>
        <span className={`${s.label} ${selected ? s.labelSelected : ''} ${problemIds.has(id) ? s.problem : ''}`}
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}>
          {data.label || 'No text yet'}
        </span>
      </EdgeLabelRenderer>
    </>
  );
}
