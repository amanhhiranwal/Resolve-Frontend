import { useCallback, useEffect, useRef, useState } from 'react';
import { saveCourse } from '../api.js';

const DELAY_MS = 600;
const RETRY_MS = 5000;

// Saves the course shortly after every change, one save at a time, and never drops one:
//  - a failed save is retried until it works
//  - leaving the editor waits until everything is saved (see LeaveGuard)
//  - closing the tab with unsaved work asks first
// It stops only when saving would be wrong: someone else changed the course ('changed'),
// or this person can't change it any more ('locked').
//
// Returns { status, flush, markSaved, isUnsaved, isAdding, startAdding }.
//  - `flush` saves now and throws if it couldn't
//  - `startAdding` says a file is on its way into the course, and returns what to call when it's in
export function useAutosave(projectId, course) {
  const [status, setStatus] = useState('idle'); // idle | saving | saved | error | changed | locked
  const latest = useRef(course);   // what's on screen
  const saved = useRef(course);    // what the server has
  const revision = useRef(0);
  const running = useRef(null);    // the save in progress
  const stopped = useRef(null);    // the error that ended saving for good
  const unanswered = useRef(null); // sent, but the connection broke: the server may have it or not
  const timer = useRef(null);
  const adding = useRef(0);        // files being uploaded or recorded
  const [isAdding, setIsAdding] = useState(false);
  latest.current = course;

  const markSaved = useCallback((loadedCourse, loadedRevision) => {
    saved.current = loadedCourse;
    latest.current = loadedCourse;
    revision.current = loadedRevision;
    stopped.current = null;
    unanswered.current = null;
    setStatus('idle');
  }, []);

  const startAdding = useCallback(() => {
    const count = (by) => { adding.current += by; setIsAdding(adding.current > 0); };
    count(1);
    return () => count(-1);
  }, []);
  const isUnsaved = useCallback(() => adding.current > 0 || saved.current !== latest.current, []);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    while (saved.current !== latest.current) {
      if (stopped.current) throw stopped.current;
      if (running.current) { await running.current.catch(() => {}); continue; }
      const sending = unanswered.current || latest.current; // the same again, so the server can tell
      setStatus('saving');
      running.current = saveCourse(projectId, sending, revision.current);
      try {
        const result = await running.current;
        revision.current = result.revision;
        saved.current = sending;
        unanswered.current = null;
        setStatus('saved');
      } catch (err) {
        unanswered.current = !err.status || err.status >= 500 ? sending : null;
        const final = { 409: 'changed', 403: 'locked', 404: 'locked' }[err.status]; // 404: no longer on the team
        if (final) stopped.current = err;
        setStatus(final || 'error');
        if (!stopped.current) timer.current = setTimeout(() => flush().catch(() => {}), RETRY_MS);
        throw err;
      } finally {
        running.current = null;
      }
    }
  }, [projectId]);

  useEffect(() => {
    if (!course || course === saved.current || stopped.current) return;
    setStatus('saving');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => flush().catch(() => {}), DELAY_MS);
  }, [course, flush]);

  useEffect(() => {
    const warn = (e) => { if (isUnsaved()) e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      flush().catch(() => {}).finally(() => clearTimeout(timer.current));
    };
  }, [flush, isUnsaved]);

  return { status, flush, markSaved, isUnsaved, isAdding, startAdding };
}
