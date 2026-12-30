import { courseReducer } from './courseReducer.js';

// Adds undo and redo around the course reducer.
const LIMIT = 100;
const SAME_EDIT_MS = 1200; // keystrokes this close together, in the same place, undo as one

export const emptyHistory = { course: null, past: [], future: [], lastEdit: null };

export function historyReducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return { ...emptyHistory, course: action.course };
    case 'UNDO': {
      if (!state.past.length) return state;
      return { course: state.past.at(-1), past: state.past.slice(0, -1), future: [state.course, ...state.future], lastEdit: null };
    }
    case 'REDO': {
      if (!state.future.length) return state;
      return { course: state.future[0], past: [...state.past, state.course], future: state.future.slice(1), lastEdit: null };
    }
    default: {
      const { course } = courseReducer({ course: state.course }, action);
      if (course === state.course) return state;
      const isTyping = action.type.startsWith('UPDATE_') || action.type === 'SET_META';
      const place = isTyping && [action.type, action.lessonId, action.blockId, ...Object.keys(action.patch)].join(' ');
      const continues = place && state.lastEdit?.place === place && action.at - state.lastEdit.at < SAME_EDIT_MS;
      return {
        course,
        past: continues ? state.past : [...state.past, state.course].slice(-LIMIT),
        future: [],
        lastEdit: place ? { place, at: action.at } : null
      };
    }
  }
}
