import { useEffect, useState } from 'react';
import { useCourse } from '../state/CourseContext.jsx';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import { guardLeaving } from '../navigation.js';
import fs from '../dialogs/FormBits.module.css';

const PATIENCE_MS = 500; // an ordinary save is done by then, and nothing needs to be shown

function reason(status, isAdding) {
  if (status === 'changed') return 'Someone else changed this course, so your latest changes can’t be saved. If you leave now they are lost. Stay to copy anything you need.';
  if (status === 'locked') return 'You can’t change this course any more, so your latest changes can’t be saved. If you leave now they are lost. Stay to copy anything you need.';
  if (isAdding) return 'A file or recording is still being added. You’ll leave as soon as it’s done.';
  if (status === 'error') return 'Your latest changes couldn’t be saved yet. The app keeps trying, and you’ll leave as soon as they are saved.';
  return 'Saving your latest changes. You’ll leave as soon as they are saved.';
}

// Leaving the editor waits until everything is saved. Usually that takes no time at all; if it
// does, this says why and lets the author choose.
export default function LeaveGuard() {
  const { course, saveStatus, saveNow, isAdding, isUnsaved } = useCourse();
  const [leaving, setLeaving] = useState(null); // { go } while someone is waiting to leave
  const [waited, setWaited] = useState(false);

  useEffect(() => guardLeaving((go) => {
    if (!isUnsaved()) return false;
    setLeaving({ go });
    saveNow().catch(() => {}); // the save indicator and the text above say what went wrong
    return true;
  }), [isUnsaved, saveNow]);

  useEffect(() => {
    if (leaving && !isUnsaved()) { setLeaving(null); leaving.go(); }
  }, [leaving, course, saveStatus, isAdding, isUnsaved]);

  useEffect(() => {
    if (!leaving) return;
    setWaited(false);
    const timer = setTimeout(() => setWaited(true), PATIENCE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (!leaving || !waited) return null;
  return (
    <Modal title="Your work isn’t saved yet" onClose={() => setLeaving(null)}>
      <div className={fs.form}>
        <p className={fs.lead} role="status">{reason(saveStatus, isAdding)}</p>
        <div className={fs.actions}>
          <Button variant="dangerSolid" onClick={leaving.go}>Leave without saving</Button>
          <Button variant="primary" onClick={() => setLeaving(null)}>Stay</Button>
        </div>
      </div>
    </Modal>
  );
}
