import s from './ThemePanel.module.css';
import { useCourse } from '../state/CourseContext.jsx';
import { Field } from './ui/Field.jsx';
import { Drawer } from './ui/Modal.jsx';
import ColorSwatches from './ui/ColorSwatches.jsx';
import Fields from '../blocks/fields/Fields.jsx';
import { ACCENTS, BACKGROUNDS, DEFAULT_ACCENT } from '../colors.js';

const COVERS = [['', 'Side by side', 'side'], ['full', 'Picture behind', 'full'], ['top', 'Picture on top', 'top']];

const PICTURES = [
  { kind: 'image', key: 'coverImage', label: 'Cover picture', hint: 'Without one, a drawing in the course colour is used.' },
  { kind: 'image', key: 'canvasBgImage', label: 'Picture behind the lessons' }
];
const DETAILS = [
  { kind: 'select', key: 'headFont', label: 'Headings', options: [['', 'Montserrat'], ['text', 'Same as the text']] },
  { kind: 'select', key: 'lessonHeader', label: 'Lesson titles', options: [['', 'Plain'], ['filled', 'On the course colour']] },
  { kind: 'select', key: 'sidebar', label: 'Course outline', options: [['', 'Open beside the lesson'], ['closed', 'Closed until it’s opened']] }
];

// Right-hand drawer for how the course looks. Every field writes to the course and is read by
// the player, so the preview and every export follow it.
export default function ThemePanel({ onClose }) {
  const { course, dispatch, moduleColor, accent } = useCourse();
  const set = (patch) => dispatch({ type: 'SET_META', patch });

  return (
    <Drawer title="Theme" onClose={onClose}>
      <Field group label="Course colour" hint="Used for the cover, the outline and buttons.">
        <ColorSwatches label="Course colour" value={course.accent} colors={ACCENTS} onChange={(color) => set({ accent: color })}
          none={moduleColor ? 'Module colour' : 'Default'} noneColor={moduleColor || DEFAULT_ACCENT} />
      </Field>
      <Field group label="Background" hint="Behind the lessons.">
        <ColorSwatches label="Background" value={course.canvasBg || '#ffffff'} colors={BACKGROUNDS} onChange={(color) => set({ canvasBg: color })} />
      </Field>
      <Field group label="Cover">
        <div className={s.covers}>
          {COVERS.map(([id, name, look]) => (
            <button key={id} type="button" className={s.cover} aria-pressed={(course.coverLayout || '') === id} onClick={() => set({ coverLayout: id })}>
              <span className={`${s.sketch} ${s[look]}`} aria-hidden="true"><i style={{ background: accent }} /><b /></span>{name}
            </button>
          ))}
        </div>
      </Field>
      <Fields fields={PICTURES} value={course} onChange={set} />
      <Fields fields={DETAILS} value={course} onChange={set} />
    </Drawer>
  );
}
