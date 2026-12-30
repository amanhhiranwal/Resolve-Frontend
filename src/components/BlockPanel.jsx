import { useEffect, useRef } from 'react';
import s from './BlockPanel.module.css';
import { IconButton } from './ui/Button.jsx';
import BlockStyle from './BlockStyle.jsx';
import Fields from '../blocks/fields/Fields.jsx';

// The editing panel beside the canvas: the selected block's content and style.
// The canvas shows every change live, exactly as the learner will see it.
export default function BlockPanel({ block, def, accent, tab, onTab, onChange, onClose }) {
  const body = useRef(null);
  // Newly selected block: put the cursor in its first text field.
  useEffect(() => {
    if (tab !== 'content') return;
    body.current?.querySelector('input:not([type=file]):not([type=radio]):not([type=checkbox]), textarea, [contenteditable]')?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id]);

  return (
    <aside className={s.panel} data-block-panel aria-label={`Edit ${def.label}`}>
      <header className={s.head}>
        <h2 className={s.title}>{def.label}</h2>
        <IconButton icon="close" label="Close editing panel" onClick={onClose} />
      </header>
      <div className={s.tabs} role="tablist">
        {[['content', 'Content'], ['style', 'Style']].map(([id, name]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? s.on : ''} onClick={() => onTab(id)}>{name}</button>
        ))}
      </div>
      <div className={s.body} ref={body} role="tabpanel">
        {tab === 'content'
          ? <BlockForm key={block.id} def={def} block={block} onChange={onChange} />
          : <BlockStyle def={def} block={block} accent={accent} onChange={onChange} />}
      </div>
    </aside>
  );
}

// Most block types only list their fields. A few have an editor of their own.
function BlockForm({ def, block, onChange }) {
  if (def.Editor) return <def.Editor block={block} onChange={onChange} />;
  const hasFields = def.fields.some((field) => !field.when || field.when(block, block));
  return hasFields ? <Fields fields={def.fields} value={block} onChange={onChange} /> : <p>{def.emptyForm}</p>;
}
