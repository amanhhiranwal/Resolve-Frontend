import { Fragment, useEffect, useState } from 'react';
import s from './Canvas.module.css';
import { useCourse } from '../state/CourseContext.jsx';
import { blockMap } from '../blocks';
import { saveBlock } from '../api.js';
import NameModal from '../dialogs/NameModal.jsx';
import { Sortable, SortableItem } from './Sortable.jsx';
import BlockShell from './BlockShell.jsx';
import BlockPanel from './BlockPanel.jsx';
import { brand } from '../colors.js';
import BlockInserter from './BlockInserter.jsx';
import LessonSettingsPanel from './LessonSettingsPanel.jsx';
import { IconButton } from './ui/Button.jsx';
import { useToast } from './ui/Toast.jsx';

// The lesson page: its title and blocks shown as the learner will see them, with the
// selected block's editing panel alongside.
export default function Canvas({ lessonId }) {
  const { course, dispatch, accent } = useCourse();
  const toast = useToast();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editing, setEditing] = useState(null); // { id, tab } of the selected block
  const [saving, setSaving] = useState(null);   // the block being saved for reuse
  useEffect(() => { setEditing(null); }, [lessonId]);
  // Keep the selected block in view when the panel opens or a block is added.
  useEffect(() => {
    if (!editing) return;
    const t = setTimeout(() => document.querySelector(`[data-block="${editing.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 80);
    return () => clearTimeout(t);
  }, [editing?.id]);
  const lesson = course.lessons.find((l) => l.id === lessonId);
  if (!lesson) return <div className={s.empty}>Select a lesson to start editing.</div>;

  const ids = lesson.blocks.map((b) => b.id);
  const insertAt = (index, blocks) => {
    dispatch({ type: 'ADD_BLOCKS', lessonId, index, blocks });
    setEditing({ id: blocks[0].id, tab: 'content' });
  };
  const deleteBlock = (block, index) => {
    dispatch({ type: 'DELETE_BLOCK', lessonId, blockId: block.id });
    toast('Block deleted.', { action: { label: 'Undo', run: () => dispatch({ type: 'ADD_BLOCKS', lessonId, index, blocks: [block] }) } });
  };
  const reorder = (newIds) =>
    dispatch({ type: 'SET_BLOCKS', lessonId, blocks: newIds.map((id) => lesson.blocks.find((b) => b.id === id)) });
  const moveTo = (from, to) => (ids[to] ? () => reorder(ids.with(from, ids[to]).with(to, ids[from])) : null);
  const saveForReuse = async (name) => {
    const { id: _, ...content } = saving;
    await saveBlock(name, content);
    toast('Saved. Everyone can find it in the block library, under Saved.');
  };

  const selected = editing && lesson.blocks.find((b) => b.id === editing.id);
  const surface = brand(course.canvasBg) || '#ffffff';
  const ink = window.RLBlocks?.inkFor(surface);
  const isQuiz = lesson.kind === 'quiz';
  const headStyle = lesson.headerImage
    ? { background: `linear-gradient(#000a, #000a), url("/${lesson.headerImage}") center / cover`, color: '#ffffff' }
    : course.lessonHeader === 'filled' ? { background: accent, color: window.RLBlocks?.inkFor(accent) } : undefined;

  return (
    <>
      <div className={s.scroll} style={{ background: surface, color: ink }}>
        <div className={headStyle && s.filledHead} style={headStyle}><div className={s.lessonHead}>
          <div className={s.titleRow}>
            <textarea
              rows={1}
              className={s.lessonTitle}
              value={lesson.title || ''}
              aria-label="Lesson title"
              placeholder="Lesson title"
              onChange={(e) => dispatch({ type: 'UPDATE_LESSON', lessonId, patch: { title: e.target.value.replace(/\n/g, ' ') } })}
            />
            <IconButton icon="settings" label="Lesson settings" onClick={() => setSettingsOpen(true)} />
          </div>
          {lesson.subtitle && <p className={s.subtitle}>{lesson.subtitle}</p>}
          {(lesson.draft || lesson.optional) && (
            <p className={s.flags}>{lesson.draft ? 'Draft: learners can’t see this lesson yet.' : 'Optional: learners can finish the course without it.'}</p>
          )}
          {isQuiz && <p className={s.quizNote}>Learners answer one question at a time, then see their score. Set how many each one gets in the lesson settings.</p>}
        </div></div>

        <Sortable items={ids} onReorder={reorder}>
          {lesson.blocks.map((block, i) => (
            <Fragment key={block.id}>
              <BlockInserter isQuiz={isQuiz} onPick={(blocks) => insertAt(i, blocks)} />
              <SortableItem id={block.id}>
                {({ setNodeRef, style, handleProps }) => (
                  <BlockShell
                    ref={setNodeRef}
                    style={style}
                    handleProps={handleProps}
                    block={block}
                    def={blockMap[block.type]}
                    accent={accent}
                    surface={surface}
                    selected={selected?.id === block.id}
                    onEdit={(tab) => setEditing({ id: block.id, tab })}
                    onMove={{ up: moveTo(i, i - 1), down: moveTo(i, i + 1) }}
                    onSave={() => setSaving(block)}
                    onDuplicate={() => dispatch({ type: 'DUPLICATE_BLOCK', lessonId, blockId: block.id })}
                    onDelete={() => deleteBlock(block, i)}
                  />
                )}
              </SortableItem>
            </Fragment>
          ))}
        </Sortable>

        <BlockInserter always isQuiz={isQuiz} empty={!lesson.blocks.length} onPick={(blocks) => insertAt(lesson.blocks.length, blocks)} />
      </div>

      {selected && blockMap[selected.type] && (
        <BlockPanel block={selected} def={blockMap[selected.type]} accent={accent}
          tab={editing.tab} onTab={(tab) => setEditing({ id: selected.id, tab })}
          onChange={(patch) => dispatch({ type: 'UPDATE_BLOCK', lessonId, blockId: selected.id, patch })}
          onClose={() => setEditing(null)} />
      )}
      {saving && <NameModal title="Save for reuse" name={blockMap[saving.type]?.label} onSave={saveForReuse} onClose={() => setSaving(null)} />}
      {settingsOpen && <LessonSettingsPanel lesson={lesson} onClose={() => setSettingsOpen(false)} />}
    </>
  );
}
