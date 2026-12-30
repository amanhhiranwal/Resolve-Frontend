import { useEffect, useRef, useState } from 'react';
import s from './Editor.module.css';
import { useCourse } from '../state/CourseContext.jsx';
import Button from '../components/ui/Button.jsx';
import Canvas from '../components/Canvas.jsx';
import LessonRail from '../components/LessonRail.jsx';
import SettingsPanel from '../components/SettingsPanel.jsx';
import ThemePanel from '../components/ThemePanel.jsx';
import LeaveGuard from './LeaveGuard.jsx';
import EditorBar from './EditorBar.jsx';
import StageNote from './StageNote.jsx';

const isTextField = (el) => el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);

// Ctrl/Cmd+Z and Shift+Ctrl/Cmd+Z. Inside a text field the browser's own undo is kept.
function useUndoKeys(dispatch) {
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z' || isTextField(e.target)) return;
      e.preventDefault();
      dispatch({ type: e.shiftKey ? 'REDO' : 'UNDO' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);
}

// Saving has stopped for a reason the author has to know about.
export function SavingStopped({ onReload }) {
  const { saveStatus, reload } = useCourse();
  if (saveStatus === 'changed') {
    return (
      <div className={`rl-error ${s.stopped}`} role="alert">
        Someone changed this course while you had it open, so your latest changes aren’t saved. Copy anything you need, then load the new version.
        <Button onClick={reload}>Load the new version</Button>
      </div>
    );
  }
  if (saveStatus === 'locked') {
    return (
      <div className={`rl-error ${s.stopped}`} role="alert">
        You can’t change this course any more: it has moved to another step, or your role or team has changed. Your latest changes aren’t saved, so copy anything you need first.
        <Button onClick={onReload}>See where it is</Button>
      </div>
    );
  }
  return null;
}

// When the author's role changes, looks again at what they may do, once their work is saved.
export function useRoleChange(role, onReload) {
  const { saveStatus, isUnsaved } = useCourse();
  const known = useRef(role);
  useEffect(() => {
    if (known.current === role || isUnsaved()) return;
    known.current = role;
    onReload();
  }, [role, saveStatus, isUnsaved, onReload]);
}

// The course editor: lessons on the left, the open lesson in the middle.
export default function Editor({ project, role, onExit, onOpenPanel, onReload }) {
  const { course, dispatch, loadError } = useCourse();
  const [activeId, setActiveId] = useState(null);
  const [panel, setPanel] = useState(null); // 'settings' | 'theme'
  useUndoKeys(dispatch);
  useRoleChange(role, onReload);

  // Falls back to the first lesson when the open one is deleted, or before one is chosen.
  const active = course?.lessons.find((l) => l.id === activeId) || course?.lessons[0];

  if (loadError) return <div className="rl-loading"><div>{loadError}</div><Button onClick={onExit}>Go back</Button></div>;
  if (!course) return <div className="rl-loading">Loading…</div>;

  return (
    <div className={s.app}>
      <EditorBar project={project} onBack={onExit} onOpenSettings={() => setPanel('settings')} onOpenTheme={() => setPanel('theme')} onOpenPanel={onOpenPanel} />
      <SavingStopped onReload={onReload} />
      <StageNote project={project} />
      <select className={`rl-field ${s.lessonPicker}`} aria-label="Lesson" value={active?.id} onChange={(e) => setActiveId(e.target.value)}>
        {course.lessons.map((l) => <option key={l.id} value={l.id}>{l.title || 'Untitled'}</option>)}
      </select>
      <div className={s.body}>
        <LessonRail activeId={active?.id} onSelect={setActiveId} />
        <Canvas lessonId={active?.id} />
      </div>
      <LeaveGuard />
      {panel === 'settings' && <SettingsPanel onClose={() => setPanel(null)} />}
      {panel === 'theme' && <ThemePanel onClose={() => setPanel(null)} />}
    </div>
  );
}
