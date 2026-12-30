import { forwardRef } from 'react';
import s from './BlockShell.module.css';
import { IconButton } from './ui/Button.jsx';
import Icon from './ui/Icon.jsx';
import BlockPreview from './BlockPreview.jsx';

// One block on the canvas: rendered as the learner will see it, selected by clicking,
// with a small toolbar on hover, focus or selection. Block-type-agnostic.
const BlockShell = forwardRef(function BlockShell(
  { block, def, accent, surface, selected, style, handleProps, onEdit, onMove, onDuplicate, onSave, onDelete },
  ref
) {
  const label = def?.label || block.type;
  return (
    <div className={`${s.shell} ${selected ? s.selected : ''}`} ref={ref} style={style} data-block={block.id}>
      <button type="button" className={s.hit} onClick={() => onEdit('content')} aria-label={`Edit ${label}`} />
      <BlockPreview block={block} accent={accent} surface={surface} zoom={1} samples={false}
        empty={<div className={s.empty}><Icon name={def?.icon} size={28} />Add your {label.toLowerCase()}</div>} />
      <div className={s.toolbar}>
        <button type="button" className={s.handle} {...handleProps} aria-label={`Drag ${label} to reorder`} title="Drag to reorder"><Icon name="drag" size={18} /></button>
        <IconButton icon="pencil" label="Edit" onClick={() => onEdit('content')} />
        <IconButton icon="palette" label="Style" onClick={() => onEdit('style')} />
        <IconButton icon="up" label="Move up" disabled={!onMove.up} onClick={onMove.up} />
        <IconButton icon="down" label="Move down" disabled={!onMove.down} onClick={onMove.down} />
        <IconButton icon="copy" label="Duplicate" onClick={onDuplicate} />
        <IconButton icon="bookmark" label="Save for reuse" onClick={onSave} />
        <IconButton icon="trash" label="Delete" variant="danger" onClick={onDelete} />
      </div>
    </div>
  );
});

export default BlockShell;
