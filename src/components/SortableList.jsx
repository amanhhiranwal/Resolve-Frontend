import { Sortable, SortableItem } from './Sortable.jsx';
import Icon from './ui/Icon.jsx';
import s from './SortableList.module.css';

// Higher-level reusable sortable list for a block's sub-items (accordion sections,
// flashcards, hotspots…). Each item must carry a stable `id`. Renders a drag handle
// + a card; `children(item, index)` fills the card body.
export default function SortableList({ items, onReorder, children }) {
  const ids = items.map((it) => it.id);
  const reorder = (newIds) => onReorder(newIds.map((id) => items.find((it) => it.id === id)));

  return (
    <Sortable items={ids} onReorder={reorder}>
      {items.map((item, index) => (
        <SortableItem id={item.id} key={item.id}>
          {({ setNodeRef, style, handleProps }) => (
            <div ref={setNodeRef} style={style} className={s.row}>
              <button type="button" className={s.handle} aria-label="Drag to reorder" {...handleProps}>
                <Icon name="drag" size={16} />
              </button>
              <div className={s.content}>{children(item, index)}</div>
            </div>
          )}
        </SortableItem>
      ))}
    </Sortable>
  );
}
