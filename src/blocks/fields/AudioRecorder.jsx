import { useEffect, useRef, useState } from 'react';
import { useCourse } from '../../state/CourseContext.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import Icon from '../../components/ui/Icon.jsx';
import s from './Fields.module.css';

const FORMATS = [['audio/webm', 'webm'], ['audio/mp4', 'm4a'], ['audio/ogg', 'ogg']];
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// Records the author's voice with the microphone. Browsers only allow this on localhost or
// https, so elsewhere the button isn't shown.
export default function AudioRecorder({ onRecorded, hasAudio }) {
  const { addFile, startAdding } = useCourse();
  const toast = useToast();
  const recorder = useRef(null);
  const [state, setState] = useState('ready'); // ready | recording | saving
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (state !== 'recording') return;
    const timer = setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [state]);
  useEffect(() => () => recorder.current?.stream.getTracks().forEach((track) => track.stop()), []); // left while recording

  if (!navigator.mediaDevices || !window.MediaRecorder) return null;
  const [type, extension] = FORMATS.find(([t]) => MediaRecorder.isTypeSupported(t)) || [];
  if (!type) return null;

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const parts = [];
      let recorded;
      const recording = new MediaRecorder(stream, { mimeType: type });
      recording.ondataavailable = (e) => parts.push(e.data);
      recording.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        setState('saving');
        try {
          await addFile(new File(parts, `recording.${extension}`, { type }), (path) => onRecorded(path));
        } catch (err) {
          toast(`Couldn’t save the recording. ${err.message}`, { error: true });
        }
        recorded();
        setState('ready');
      };
      recorder.current = recording;
      recording.start();
      recorded = startAdding(); // so nobody leaves with half a recording
      setSeconds(0);
      setState('recording');
    } catch {
      toast('Your browser didn’t give access to the microphone. Allow it for this site, then try again.', { error: true });
    }
  };

  if (state === 'recording') {
    return <button type="button" className={`${s.record} ${s.recording}`} onClick={() => recorder.current.stop()}><i />Stop recording ({clock(seconds)})</button>;
  }
  return (
    <button type="button" className={s.record} disabled={state === 'saving'} onClick={start}>
      <Icon name="mic" size={16} />{state === 'saving' ? 'Saving…' : hasAudio ? 'Record again' : 'Record your voice'}
    </button>
  );
}
