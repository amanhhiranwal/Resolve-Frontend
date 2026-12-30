import s from './blocks.module.css';
import MediaUploader from '../components/MediaUploader.jsx';
import { TextInput, TextArea } from '../components/ui/Field.jsx';
import { IconButton } from '../components/ui/Button.jsx';
import SortableList from '../components/SortableList.jsx';
import { useItemIds } from './useItemIds.js';
import { uid } from '../state/courseReducer';

export default {
  type: 'labeled',
  label: 'Labeled graphic',
  icon: 'hotspot',
  variants: [['', 'Numbers'], ['plus', 'Plus markers'], ['dot', 'Dots']],
  create: () => ({ src: '', alt: '', markers: [] }),
  Editor: function LabeledEditor({ block, onChange }) {
    const markers = useItemIds(block.markers || [], (next) => onChange({ markers: next }));
    const setMarker = (id, patch) => onChange({ markers: markers.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
    const removeMarker = (id) => onChange({ markers: markers.filter((m) => m.id !== id) });

    const addMarker = (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
      const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
      onChange({ markers: [...markers, { id: uid('m'), x, y, title: 'Hotspot ' + (markers.length + 1), body: '' }] });
    };

    return (
      <div>
        {block.src && (
          <div className={s.labeledWrap} onClick={addMarker} title="Click the image to add a hotspot">
            <img src={'/' + block.src} alt={block.alt || ''} />
            {markers.map((m, i) => (
              <span key={m.id} className={s.pin} style={{ left: m.x + '%', top: m.y + '%' }}>{i + 1}</span>
            ))}
          </div>
        )}
        <MediaUploader accept="image/*" label="image" compact={!!block.src} onUpload={(src) => onChange({ src })} />
        {block.src && (
          <TextInput className={`rl-field ${s.cap}`} placeholder="Describe the picture for people who can’t see it" value={block.alt || ''} onChange={(e) => onChange({ alt: e.target.value })} />
        )}
        {!block.src && markers.length > 0 && <div className={s.hintSm}>Upload an image to place these hotspots on it.</div>}
        {block.src && markers.length === 0 && <div className={s.hintSm}>Click the image above to drop a hotspot.</div>}

        <div className={s.stack} style={{ marginTop: 10 }}>
          <SortableList items={markers} onReorder={(next) => onChange({ markers: next })}>
            {(m, i) => (
              <>
                <div className={s.subHead}>
                  <span className={s.pinNum}>{i + 1}</span>
                  <TextInput value={m.title} placeholder="Hotspot title" onChange={(e) => setMarker(m.id, { title: e.target.value })} />
                  <IconButton icon="trash" label="Remove hotspot" onClick={() => removeMarker(m.id)} />
                </div>
                <TextArea value={m.body} placeholder="Hotspot details" onChange={(e) => setMarker(m.id, { body: e.target.value })} />
              </>
            )}
          </SortableList>
        </div>
      </div>
    );
  }
};
