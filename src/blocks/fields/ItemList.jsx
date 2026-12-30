import SortableList from '../../components/SortableList.jsx';
import { IconButton } from '../../components/ui/Button.jsx';
import { applyPatch, uid } from '../../state/courseReducer';
import { useItemIds } from '../useItemIds.js';
import Fields from './Fields.jsx';
import s from './Fields.module.css';

// A list of sub-items that can be added to, reordered and shortened.
//   noun     what one is called: 'step', 'card'
//   fields   the fields of each one
//   create   starting values for a new one
//   min, max how many there can be (max may be a function of the block)
//   inline   short fields side by side on one row
export default function ItemList({ field, value, set, block }) {
  const { noun, fields, create = {}, min = 1, inline } = field;
  const items = useItemIds(value || [], set);
  const max = typeof field.max === 'function' ? field.max(block) : field.max || Infinity;
  // Works on the list as it is by then, because an upload in one item can end long after it
  // started. Setting the list from this moment would undo everything typed in the meantime.
  const change = (id, patch) => set((now) => (now || []).map((it) => (it.id === id ? applyPatch(it, patch) : it)));

  return (
    <div>
      <SortableList items={items} onReorder={set}>
        {(item, i) => (
          <div className={inline ? s.inline : s.item}>
            {!inline && <span className={s.itemName}>{noun[0].toUpperCase() + noun.slice(1)} {i + 1}</span>}
            <Fields fields={fields} value={item} block={block} onChange={(patch) => change(item.id, patch)} />
            {items.length > min && (
              <span className={s.bin}><IconButton icon="trash" type="button" label={`Remove ${noun} ${i + 1}`} onClick={() => set(items.filter((it) => it.id !== item.id))} /></span>
            )}
          </div>
        )}
      </SortableList>
      {items.length < max && <button type="button" className={s.add} onClick={() => set([...items, { id: uid('i'), ...structuredClone(create) }])}>Add {noun}</button>}
    </div>
  );
}
