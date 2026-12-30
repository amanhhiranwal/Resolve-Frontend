import s from './SettingsPanel.module.css';
import { useCourse } from '../state/CourseContext.jsx';
import { Field, TextArea, TextInput, Select } from './ui/Field.jsx';
import Toggle from './ui/Toggle.jsx';
import { Drawer } from './ui/Modal.jsx';

// Right-hand drawer for how the course works. How it looks is in ThemePanel. Every field writes to the course
// model via SET_META and flows into the exported package + runtime player.
export default function SettingsPanel({ onClose }) {
  const { course, dispatch } = useCourse();
  const set = (patch) => dispatch({ type: 'SET_META', patch });

  const scoringOn = course.passingScore != null;

  return (
    <Drawer title="Course settings" onClose={onClose}>
      <Field label="Description" hint="Shown on the course cover page.">
        <TextArea
          value={course.description || ''}
          placeholder="What will people learn?"
          onChange={(e) => set({ description: e.target.value })}
        />
      </Field>

      <Field label="Author" hint="Shown on the cover page. Leave it empty to show no name.">
        <TextInput value={course.author || ''} maxLength={100} onChange={(e) => set({ author: e.target.value })} />
      </Field>

      <Field label="Navigation">
        <Select value={course.navigation || 'free'} onChange={(e) => set({ navigation: e.target.value })}>
          <option value="free">Free: learners can open any lesson</option>
          <option value="sequential">In order: lessons unlock one by one</option>
        </Select>
      </Field>

      <div className={s.scoreRow}>
        <div>
          <div className={s.scoreLabel}>Require a passing score</div>
          <div className={s.scoreHint}>Your LMS is told whether the learner passed or failed.</div>
        </div>
        <Toggle label="Require a passing score"
          checked={scoringOn}
          onChange={(on) => set({ passingScore: on ? 80 : null })}
        />
      </div>

      {scoringOn && (
        <Field label={`Passing score: ${course.passingScore}%`}>
          <input
            type="range" min="0" max="100" step="5"
            value={course.passingScore}
            onChange={(e) => set({ passingScore: +e.target.value })}
            style={{ width: '100%', accentColor: 'var(--c-blue)' }}
          />
        </Field>
      )}

      <div className={s.scoreRow}>
        <div>
          <div className={s.scoreLabel}>Lock lessons until quizzes are passed</div>
          <div className={s.scoreHint}>When lessons unlock in order, a quiz must be answered correctly to continue.</div>
        </div>
        <Toggle label="Lock lessons until quizzes are passed" checked={!!course.requireQuiz} onChange={(on) => set({ requireQuiz: on })} />
      </div>

      <div className={s.scoreRow}>
        <div>
          <div className={s.scoreLabel}>Reveal content after questions</div>
          <div className={s.scoreHint}>Blocks below a question stay hidden until it is answered correctly.</div>
        </div>
        <Toggle label="Reveal content after questions" checked={course.gateContent !== false} onChange={(on) => set({ gateContent: on })} />
      </div>
    </Drawer>
  );
}
