import { flushSync } from 'react-dom';
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { emptyHistory, historyReducer } from './history.js';
import { useAutosave } from './useAutosave.js';
import { loadCourse, uploadMedia } from '../api.js';
import { DEFAULT_ACCENT } from '../colors.js';

const CourseContext = createContext(null);

// The course being edited in one project: loading, changing, undoing and saving it.
// `moduleColor` themes the course until it's given an accent of its own.
export function CourseProvider({ projectId, moduleColor, children }) {
  const [state, rawDispatch] = useReducer(historyReducer, emptyHistory);
  const [loadError, setLoadError] = useState('');
  const { status: saveStatus, flush, markSaved, isUnsaved, isAdding, startAdding } = useAutosave(projectId, state.course);

  const dispatch = useCallback((action) => rawDispatch({ ...action, at: Date.now() }), []);

  const reload = useCallback(() => loadCourse(projectId)
    .then(({ course, revision }) => { markSaved(course, revision); dispatch({ type: 'INIT', course }); })
    .catch((err) => setLoadError(err.message)), [projectId, markSaved, dispatch]);
  useEffect(() => { reload(); }, [reload]);

  // For what happens to the course next (previewing, downloading, handing it on): it has to be
  // complete, so not while a file is still on its way.
  const saveNow = useCallback(async () => {
    if (isAdding) throw new Error('A file is still being added. Try again when it’s done.');
    await flush();
  }, [isAdding, flush]);

  // Stores a file and passes it to `use(path, { name, size })`, which puts it in the course.
  const addFile = useCallback(async (file, use) => {
    const done = startAdding();
    try {
      const { path, ...details } = await uploadMedia(projectId, file);
      flushSync(() => use(path, details)); // in the course before it counts as done
    } finally {
      done();
    }
  }, [projectId, startAdding]);

  const value = useMemo(() => ({
    projectId, course: state.course, dispatch, loadError, reload,
    canUndo: !!state.past.length, canRedo: !!state.future.length,
    saveStatus, saveNow, isUnsaved, isAdding, startAdding, addFile,
    moduleColor, accent: state.course?.accent || moduleColor || DEFAULT_ACCENT
  }), [projectId, state, dispatch, loadError, reload, saveStatus, saveNow, isUnsaved, isAdding, startAdding, addFile, moduleColor]);
  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

export function useCourse() {
  const context = useContext(CourseContext);
  if (!context) throw new Error('useCourse must be used within CourseProvider');
  return context;
}
