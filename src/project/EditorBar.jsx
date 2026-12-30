import s from './EditorBar.module.css';
import { useCourse } from '../state/CourseContext.jsx';
import Button, { IconButton } from '../components/ui/Button.jsx';
import SaveIndicator from '../components/SaveIndicator.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import DownloadMenu from './DownloadMenu.jsx';
import MoveButtons from './MoveButtons.jsx';

// The editor's top bar. The last button is always the next thing to do: hand the course on.
export default function EditorBar({ project, onBack, onOpenSettings, onOpenTheme, onOpenPanel }) {
  const { course, dispatch, saveNow, canUndo, canRedo } = useCourse();
  const toast = useToast();

  const preview = async () => {
    const tab = window.open('about:blank', '_blank'); // opened right away, or the browser blocks it
    try {
      await saveNow();
      tab.location.replace('/preview/' + project.id);
    } catch (err) {
      tab?.close();
      toast(`Couldn’t open the preview. ${err.message}`, { error: true });
    }
  };

  return (
    <header className={s.bar}>
      <IconButton icon="back" label="Back" onClick={onBack} />
      <input
        className={s.title}
        value={course.title || ''}
        aria-label="Course title"
        placeholder="Untitled course"
        maxLength={200}
        onChange={(e) => dispatch({ type: 'SET_META', patch: { title: e.target.value } })}
      />
      <SaveIndicator />
      <div className={s.spacer} />
      <IconButton icon="undo" label="Undo" disabled={!canUndo} onClick={() => dispatch({ type: 'UNDO' })} />
      <IconButton icon="redo" label="Redo" disabled={!canRedo} onClick={() => dispatch({ type: 'REDO' })} />
      <Button variant="ghost" onClick={onOpenTheme}>Theme</Button>
      <Button variant="ghost" onClick={onOpenSettings}>Settings</Button>
      <Button variant="ghost" onClick={onOpenPanel}>Team and history</Button>
      <Button variant="ghost" onClick={preview}>Preview</Button>
      {project.can.export && <DownloadMenu project={project} before={saveNow} />}
      <MoveButtons project={project} before={saveNow} />
    </header>
  );
}
