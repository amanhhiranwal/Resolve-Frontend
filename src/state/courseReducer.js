// Pure course-document reducer. No React, no I/O — trivial to reason about and test.
let _seq = 0;
export const uid = (p = 'id') => `${p}-${Date.now().toString(36)}-${(_seq++).toString(36)}`;

// Changes some values of a lesson, block or item. A new value may be a function of the one that is
// there, for a change that must not undo what was typed since it began (an upload, for example).
export function applyPatch(target, patch) {
  const values = Object.entries(patch).map(([key, value]) => [key, typeof value === 'function' ? value(target[key]) : value]);
  return { ...target, ...Object.fromEntries(values) };
}

// Helper: replace one lesson via a mapping function, immutably.
const mapLesson = (course, lessonId, fn) => ({
  ...course,
  lessons: course.lessons.map(l => (l.id === lessonId ? fn(l) : l))
});

export function courseReducer(state, action) {
  const c = state.course;
  switch (action.type) {
    case 'SET_META':
      return { ...state, course: applyPatch(c, action.patch) };

    case 'ADD_LESSON': {
      const lesson = action.lesson || { id: uid('lesson'), title: 'New lesson', blocks: [] };
      return { ...state, course: { ...c, lessons: [...c.lessons, lesson] } };
    }

    case 'UPDATE_LESSON':
      return { ...state, course: mapLesson(c, action.lessonId, l => applyPatch(l, action.patch)) };

    // A section's name is kept on its first lesson (`section`), so when that lesson goes the
    // name passes to the next one.
    case 'DELETE_LESSON': {
      const i = c.lessons.findIndex(l => l.id === action.lessonId);
      const { section } = c.lessons[i] || {};
      const lessons = c.lessons.filter(l => l.id !== action.lessonId);
      if (section && lessons[i] && !lessons[i].section) lessons[i] = { ...lessons[i], section };
      return { ...state, course: { ...c, lessons } };
    }

    // Puts back a deleted lesson where it was, keeping anything changed since.
    case 'RESTORE_LESSON': {
      if (c.lessons.some(l => l.id === action.lesson.id)) return state;
      const { section } = action.lesson;
      const lessons = c.lessons.map((l, i) => (section && i === action.index && l.section === section ? { ...l, section: '' } : l));
      return { ...state, course: { ...c, lessons: lessons.toSpliced(action.index, 0, action.lesson) } };
    }

    case 'DUPLICATE_LESSON': {
      const i = c.lessons.findIndex(l => l.id === action.lessonId);
      if (i < 0) return state;
      const src = c.lessons[i];
      // Fresh lesson id + fresh block ids (runtime keys quiz scoring by block id
      // across the whole course, so clones must not share block ids). Sub-item ids
      // stay as-is — they only need to be unique within their own block.
      const copy = {
        ...structuredClone(src),
        id: action.newId || uid('lesson'),
        title: (src.title || 'Untitled') + ' (copy)',
        section: '',
        blocks: (src.blocks || []).map(b => ({ ...structuredClone(b), id: uid('b') }))
      };
      const lessons = [...c.lessons];
      lessons.splice(i + 1, 0, copy);
      return { ...state, course: { ...c, lessons } };
    }

    case 'SET_LESSONS':
      return { ...state, course: { ...c, lessons: action.lessons } };

    case 'ADD_BLOCKS':
      return {
        ...state,
        course: mapLesson(c, action.lessonId, l => ({ ...l, blocks: l.blocks.toSpliced(action.index, 0, ...action.blocks) }))
      };

    case 'UPDATE_BLOCK':
      return {
        ...state,
        course: mapLesson(c, action.lessonId, l => ({
          ...l,
          blocks: l.blocks.map(b => (b.id === action.blockId ? applyPatch(b, action.patch) : b))
        }))
      };

    case 'DELETE_BLOCK':
      return {
        ...state,
        course: mapLesson(c, action.lessonId, l => ({ ...l, blocks: l.blocks.filter(b => b.id !== action.blockId) }))
      };

    case 'DUPLICATE_BLOCK':
      return {
        ...state,
        course: mapLesson(c, action.lessonId, l => {
          const i = l.blocks.findIndex(b => b.id === action.blockId);
          if (i < 0) return l;
          const copy = { ...structuredClone(l.blocks[i]), id: uid('b') };
          const blocks = [...l.blocks];
          blocks.splice(i + 1, 0, copy);
          return { ...l, blocks };
        })
      };

    case 'SET_BLOCKS':
      return { ...state, course: mapLesson(c, action.lessonId, l => ({ ...l, blocks: action.blocks })) };

    default:
      return state;
  }
}
