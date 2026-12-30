import s from './SettingsPanel.module.css';
import { useCourse } from '../state/CourseContext.jsx';
import { Field, TextInput } from './ui/Field.jsx';
import Toggle from './ui/Toggle.jsx';
import { Drawer } from './ui/Modal.jsx';
import Fields from '../blocks/fields/Fields.jsx';

const HEADER = [{ kind: 'image', key: 'headerImage', label: 'Picture behind the title' }];

// Right-hand drawer for per-lesson settings. Mirrors the course SettingsPanel,
// but writes to one lesson via UPDATE_LESSON.
export default function LessonSettingsPanel({ lesson, onClose }) {
  const { dispatch } = useCourse();
  const set = (patch) => dispatch({ type: 'UPDATE_LESSON', lessonId: lesson.id, patch });

  const questions = lesson.blocks.filter((b) => b.type === 'quiz').length;

  return (
    <Drawer title="Lesson settings" onClose={onClose}>
      <Field label="Subtitle" hint="Shown under the lesson title in the course.">
        <TextInput
          value={lesson.subtitle || ''}
          placeholder="Optional"
          onChange={(e) => set({ subtitle: e.target.value })}
        />
      </Field>
      <Fields fields={HEADER} value={lesson} onChange={set} />

      {lesson.kind === 'quiz' && (
        <>
          <Field label="Questions each learner gets" hint={`This quiz has ${questions}. If you ask fewer, each learner gets a random selection.`}>
            <TextInput type="number" min={1} max={questions || 1} placeholder="All" value={lesson.draw || ''} onChange={(e) => set({ draw: Math.max(0, Math.round(+e.target.value)) })} />
          </Field>
          <div className={s.scoreRow}>
            <div>
              <div className={s.scoreLabel}>Mix up the order</div>
              <div className={s.scoreHint}>Each learner gets the questions in a different order.</div>
            </div>
            <Toggle label="Mix up the order" checked={!!lesson.shuffle} onChange={(on) => set({ shuffle: on })} />
          </div>
        </>
      )}

      <div className={s.scoreRow}>
        <div>
          <div className={s.scoreLabel}>Optional</div>
          <div className={s.scoreHint}>Learners can finish the course without this lesson.</div>
        </div>
        <Toggle label="Optional" checked={!!lesson.optional} onChange={(on) => set({ optional: on })} />
      </div>

      <div className={s.scoreRow}>
        <div>
          <div className={s.scoreLabel}>Draft</div>
          <div className={s.scoreHint}>Learners won’t see this lesson until you turn this off.</div>
        </div>
        <Toggle label="Draft" checked={!!lesson.draft} onChange={(on) => set({ draft: on })} />
      </div>
    </Drawer>
  );
}
