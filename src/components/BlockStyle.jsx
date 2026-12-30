import s from './BlockStyle.module.css';
import ColorSwatches from './ui/ColorSwatches.jsx';
import BlockPreview from './BlockPreview.jsx';
import { Field, Select } from './ui/Field.jsx';
import Fields from '../blocks/fields/Fields.jsx';
import { BACKGROUNDS } from '../colors.js';

// The Style tab of the block editor: each layout the block type supports, previewed
// with the block's own content, then the space around it and what is behind it.
const BACKGROUND_PICTURE = [{ kind: 'image', key: 'bgImage', label: 'Background picture', hint: 'Text is shown in white over a darkened picture unless you choose a colour above.' }];

export default function BlockStyle({ def, block, accent, onChange }) {
  const variants = def.variants || [];
  return (
    <>
      {variants.length > 1 && (
        <Field group label="Layout">
          <div className={s.grid}>
            {variants.map(([id, name]) => {
              const on = (block.variant || '') === id;
              return (
                <button key={id} type="button" className={`${s.option} ${on ? s.on : ''}`} aria-pressed={on} onClick={() => onChange({ variant: id })}>
                  <div className={s.thumb}><BlockPreview block={{ ...block, variant: id }} accent={accent} zoom={0.28} /></div>
                  <span>{name}</span>
                </button>
              );
            })}
          </div>
        </Field>
      )}
      <Field group label="Background">
        <ColorSwatches label="Background" none="None" value={block.bg} colors={BACKGROUNDS} onChange={(bg) => onChange({ bg })} />
      </Field>
      <Fields fields={BACKGROUND_PICTURE} value={block} onChange={onChange} />
      <Field label="Space above and below">
        <Select value={block.pad || ''} onChange={(e) => onChange({ pad: e.target.value })}>
          <option value="small">Small</option>
          <option value="">Medium</option>
          <option value="large">Large</option>
        </Select>
      </Field>
    </>
  );
}
