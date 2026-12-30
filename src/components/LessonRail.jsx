import s from './LessonRail.module.css';
import { useCourse } from '../state/CourseContext.jsx';
import { Sortable, SortableItem } from './Sortable.jsx';
import Icon from './ui/Icon.jsx';
import { useToast } from './ui/Toast.jsx';
import { uid } from '../state/courseReducer';

const SECTION = 'section:';

// The course outline: lessons and quizzes under optional section names, sorted by dragging.
// A section's name is kept on its first lesson, but here it is a row of its own.
export default function LessonRail({ activeId, onSelect }) {
  const { course, dispatch } = useCourse();
  const toast = useToast();
  const rowIds = course.lessons.flatMap((l) => (l.section ? [SECTION + l.id, l.id] : [l.id]));

  const add = (lesson) => {
    const id = uid('lesson');
    dispatch({ type: 'ADD_LESSON', lesson: { id, blocks: [], ...lesson } });
    onSelect(id);
  };
  const renameSection = (lesson, section) => dispatch({ type: 'UPDATE_LESSON', lessonId: lesson.id, patch: { section } });

  // Reads the rows from top to bottom: a section's name goes to the lesson that follows it.
  const reorder = (newIds) => {
    const lessonOf = (id) => course.lessons.find((l) => l.id === id);
    const lessons = [];
    let section = '';
    for (const id of newIds) {
      if (id.startsWith(SECTION)) {
        if (section) break;
        section = lessonOf(id.slice(SECTION.length)).section;
      } else {
        lessons.push({ ...lessonOf(id), section });
        section = '';
      }
    }
    if (section) return toast('A section needs at least one lesson in it.');
    dispatch({ type: 'SET_LESSONS', lessons });
  };

  const duplicate = (lesson) => {
    const newId = uid('lesson');
    dispatch({ type: 'DUPLICATE_LESSON', lessonId: lesson.id, newId });
    onSelect(newId);
  };
  const remove = (lesson) => {
    const index = course.lessons.indexOf(lesson);
    if (lesson.id === activeId) onSelect((course.lessons[index + 1] || course.lessons[index - 1]).id);
    dispatch({ type: 'DELETE_LESSON', lessonId: lesson.id });
    toast(`Deleted “${lesson.title || 'Untitled'}”.`, {
      action: { label: 'Undo', run: () => { dispatch({ type: 'RESTORE_LESSON', lesson, index }); onSelect(lesson.id); } }
    });
  };

  const sectionRow = (lesson) => (
    <SortableItem id={SECTION + lesson.id} key={SECTION + lesson.id}>
      {({ setNodeRef, style, handleProps }) => (
        <div ref={setNodeRef} style={style} className={`${s.item} ${s.section}`}>
          <button type="button" className={s.grip} {...handleProps} aria-label="Drag section to reorder"><Icon name="drag" size={16} /></button>
          <input className={s.sectionName} aria-label="Section name" maxLength={100} defaultValue={lesson.section} key={lesson.section}
            onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }}
            onBlur={(e) => { const name = e.target.value.trim(); if (name && name !== lesson.section) renameSection(lesson, name); else e.target.value = lesson.section; }} />
          <span className={s.tools}>
            <button type="button" onClick={() => renameSection(lesson, '')} aria-label="Remove section, keep its lessons" title="Remove section, keep its lessons"><Icon name="close" size={15} /></button>
          </span>
        </div>
      )}
    </SortableItem>
  );
  const lessonRow = (lesson) => {
    const notes = [lesson.kind === 'quiz' && 'Quiz', lesson.draft && 'Draft', lesson.optional && 'Optional'].filter(Boolean).join(', ');
    return (
      <SortableItem id={lesson.id} key={lesson.id}>
        {({ setNodeRef, style, handleProps }) => (
          <div ref={setNodeRef} style={style} className={`${s.item} ${lesson.id === activeId ? s.active : ''}`}>
            <button type="button" className={s.grip} {...handleProps} aria-label="Drag lesson to reorder"><Icon name="drag" size={16} /></button>
            <button type="button" className={s.name} aria-current={lesson.id === activeId ? 'page' : undefined} onClick={() => onSelect(lesson.id)}>
              {lesson.title || 'Untitled'}{notes && <small>{notes}</small>}
            </button>
            <span className={s.tools}>
              <button type="button" onClick={() => duplicate(lesson)} aria-label="Duplicate lesson" title="Duplicate"><Icon name="copy" size={15} /></button>
              {course.lessons.length > 1 && (
                <button type="button" onClick={() => remove(lesson)} aria-label="Delete lesson" title="Delete"><Icon name="trash" size={15} /></button>
              )}
            </span>
          </div>
        )}
      </SortableItem>
    );
  };

  return (
    <aside className={s.rail}>
      <h2 className={s.head}>Lessons</h2>
      <div className={s.list}>
        <Sortable items={rowIds} onReorder={reorder}>
          {course.lessons.flatMap((lesson) => (lesson.section ? [sectionRow(lesson), lessonRow(lesson)] : [lessonRow(lesson)]))}
        </Sortable>
        <button type="button" className={s.add} onClick={() => add({ title: 'New lesson' })}><Icon name="plus" size={18} />Add lesson</button>
        <button type="button" className={s.add} onClick={() => add({ title: 'Quiz', kind: 'quiz' })}><Icon name="quiz" size={18} />Add quiz</button>
        <button type="button" className={s.add} onClick={() => add({ title: 'New lesson', section: 'New section' })}><Icon name="section" size={18} />Add section</button>
      </div>
    </aside>
  );
}
