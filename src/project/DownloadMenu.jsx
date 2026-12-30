import { useEffect, useRef, useState } from 'react';
import s from './DownloadMenu.module.css';
import Button from '../components/ui/Button.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { exportCourse } from '../api.js';
import { downloadBlob } from '../download.js';

const FORMATS = [
  { id: 'scorm12', label: 'SCORM 1.2', hint: 'Works in most LMSs' },
  { id: 'scorm2004', label: 'SCORM 2004', hint: 'Adds separate pass and completion' },
  { id: 'xapi', label: 'xAPI (Tin Can)', hint: 'For a learning record store' },
  { id: 'web', label: 'Web page', hint: 'Opens in a browser, no tracking' }
];

// Downloads the course as a package. Shown only when the project may be exported.
export default function DownloadMenu({ project, before }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(null); // the format being prepared
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (!ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('mousedown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open]);

  const run = async (format) => {
    setBusy(format.id);
    try {
      await before?.();
      const name = project.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'course';
      downloadBlob(await exportCourse(project.id, format.id), `${name}-${format.id}.zip`);
      toast(`Downloaded as ${format.label}.`);
      setOpen(false);
    } catch (err) {
      toast(`Couldn’t download the course. ${err.message}`, { error: true });
    } finally {
      setBusy(null);
    }
  };

  // The whole course on one page, with the browser's print window open: "Save as PDF" is there.
  const printToPdf = async () => {
    const tab = window.open('about:blank', '_blank'); // opened right away, or the browser blocks it
    try {
      await before?.();
      tab.location.replace(`/preview/${project.id}?print=1`);
      setOpen(false);
    } catch (err) {
      tab?.close();
      toast(`Couldn’t open the PDF. ${err.message}`, { error: true });
    }
  };

  return (
    <div className={s.wrap} ref={ref}>
      <Button aria-expanded={open} onClick={() => setOpen(!open)}>Download</Button>
      {open && (
        <div className={s.menu}>
          {FORMATS.map((f) => (
            <button key={f.id} type="button" className={s.item} disabled={!!busy} onClick={() => run(f)}>
              <strong>{f.label}</strong><small>{busy === f.id ? 'Preparing…' : f.hint}</small>
            </button>
          ))}
          <button type="button" className={s.item} disabled={!!busy} onClick={printToPdf}>
            <strong>PDF</strong><small>Choose “Save as PDF” in the print window</small>
          </button>
        </div>
      )}
    </div>
  );
}
