import { useState } from 'react';
import s from './MediaUploader.module.css';
import { useCourse } from '../state/CourseContext.jsx';
import { useToast } from './ui/Toast.jsx';
import Icon from './ui/Icon.jsx';

// Reusable click/drag upload target. Calls onUpload(path, { name, size }) once the
// server has stored the file.
export default function MediaUploader({ accept, label = 'file', icon = 'image', onUpload, compact, cta }) {
  const { addFile } = useCourse();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  async function handleFile(file) {
    if (!file) return;
    setBusy(true);
    try {
      await addFile(file, onUpload);
    } catch (e) {
      toast(e.message, { error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <label
      className={`${s.drop} ${drag ? s.dragging : ''} ${compact ? s.compact : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
    >
      <Icon name={icon} size={compact ? 16 : 24} />
      <span>{busy ? 'Uploading…' : (cta || (compact ? `Replace ${label}` : `Click or drop ${'aeiou'.includes(label[0]) ? 'an' : 'a'} ${label}`))}</span>
      <input
        type="file" accept={accept} className={s.input}
        onChange={(e) => { handleFile(e.target.files[0]); e.target.value = ''; }}
      />
    </label>
  );
}
