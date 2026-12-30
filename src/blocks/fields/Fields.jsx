import { useCourse } from '../../state/CourseContext.jsx';
import { Field, Select, TextArea, TextInput } from '../../components/ui/Field.jsx';
import Toggle from '../../components/ui/Toggle.jsx';
import RichText from '../../components/RichText.jsx';
import MediaUploader from '../../components/MediaUploader.jsx';
import AudioRecorder from './AudioRecorder.jsx';
import ItemList from './ItemList.jsx';
import s from './Fields.module.css';

// Draws an editing form from a list of fields, so most blocks only describe what they hold:
//
//   { kind: 'text', key: 'title', label: 'Title', hint, placeholder }
//
//   kind    text, area, rich, number, toggle, select, image, audio, file, items
//   key     the property of the block that the field edits
//   options for select: [[value, label], …] or (item, block, course) => […]
//   when    (item, block) => whether to show the field
//   problem (item) => what is wrong with the value, if anything
//   items   a list of sub-items, each with `fields` of its own (see ItemList)
export default function Fields({ fields, value, onChange, block = value }) {
  const { course } = useCourse();
  return fields.filter((f) => !f.when || f.when(value, block)).map((field) => {
    const Control = CONTROLS[field.kind];
    const control = (
      <Control field={field} value={value[field.key]} item={value} block={block} course={course}
        set={(next) => onChange({ [field.key]: next })} change={onChange} />
    );
    const problem = field.problem?.(value);
    const warning = problem && <span className={s.problem} role="alert">{problem}</span>;
    if (field.kind === 'toggle') return <div key={field.key} className={s.toggle}><span>{field.label}</span>{control}</div>;
    if (!field.label) return <div key={field.key} className={s.bare}>{control}{warning}</div>;
    const isGroup = !['text', 'area', 'number', 'select'].includes(field.kind);
    const hint = typeof field.hint === 'function' ? field.hint(value) : field.hint;
    return <Field key={field.key} label={field.label} hint={hint} group={isGroup}>{control}{warning}</Field>;
  });
}

const common = (field) => ({ placeholder: field.placeholder, 'aria-label': field.label || field.placeholder });

const CONTROLS = {
  text: ({ field, value, set }) => <TextInput {...common(field)} value={value || ''} onChange={(e) => set(e.target.value)} />,
  area: ({ field, value, set }) => (
    <TextArea {...common(field)} rows={field.rows || 3} spellCheck={!field.code} style={field.code && { fontFamily: 'ui-monospace, Menlo, monospace', whiteSpace: 'pre' }}
      value={value || ''} onChange={(e) => set(e.target.value)} />
  ),
  number: ({ field, value, set }) => (
    <TextInput {...common(field)} type="number" min={field.min} max={field.max} step="any" value={value ?? ''} onChange={(e) => set(e.target.value === '' ? '' : +e.target.value)} />
  ),
  rich: ({ field, value, set }) => <RichText compact={field.compact} placeholder={field.placeholder} value={value || ''} onChange={({ html }) => set(html)} />,
  toggle: ({ field, value, set }) => <Toggle label={field.label} checked={!!value} onChange={set} />,
  select: ({ field, value, set, item, block, course }) => {
    const options = typeof field.options === 'function' ? field.options(item, block, course) : field.options;
    return (
      <Select aria-label={field.label || field.placeholder} value={value ?? ''} onChange={(e) => set(typeof options[0]?.[0] === 'number' ? +e.target.value : e.target.value)}>
        {!options.some(([id]) => id === (value ?? '')) && <option value={value ?? ''}>Choose</option>}
        {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </Select>
    );
  },
  image: ({ field, value, set, item, change }) => (
    <div className={s.picture}>
      {value && <img src={'/' + value} alt="" />}
      <MediaUploader accept="image/*" label="picture" compact cta={value ? '' : 'Add a picture'} onUpload={(path) => set(path)} />
      {value && <button type="button" className={s.remove} onClick={() => set('')}>Remove</button>}
      {value && field.alt && (
        <TextInput placeholder="Describe the picture for people who can’t see it" aria-label="Picture description" value={item[field.alt] || ''} onChange={(e) => change({ [field.alt]: e.target.value })} />
      )}
    </div>
  ),
  audio: ({ value, set }) => (
    <div className={s.picture}>
      {value && <audio src={'/' + value} controls preload="metadata" />}
      <MediaUploader accept="audio/*" label="sound file" icon="audio" compact cta={value ? '' : 'Upload a sound file'} onUpload={(path) => set(path)} />
      <AudioRecorder hasAudio={!!value} onRecorded={set} />
      {value && <button type="button" className={s.remove} onClick={() => set('')}>Remove</button>}
    </div>
  ),
  file: ({ field, value, set, change }) => (
    <div className={s.picture}>
      {value && <span className={s.fileName}>{value.replace(/^media\//, '').replace(/-[0-9a-f]{16}(?=\.)/, '')}</span>}
      <MediaUploader accept={field.accept} label={field.noun || 'file'} icon="file" compact={!!value || field.key !== 'src'}
        onUpload={(path, details) => (field.details ? change({ [field.key]: path, ...details }) : set(path))} />
      {value && <button type="button" className={s.remove} onClick={() => set('')}>Remove</button>}
    </div>
  ),
  items: ItemList
};
