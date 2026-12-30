import { useState } from 'react';
import s from './BlockInserter.module.css';
import Icon from './ui/Icon.jsx';
import BlockLibrary from './BlockLibrary.jsx';
import { blockMap, createBlock } from '../blocks';

const QUICK = ['text', 'list', 'image', 'video', 'audio', 'process', 'flashcards', 'quiz', 'continue'];

// The hover-to-reveal "+" between blocks, which opens the block library. With `always`
// (the end of a lesson) it's a bar of common blocks plus a button for the full library.
// In a quiz (`isQuiz`) it only adds questions. Calls onPick(blocks).
export default function BlockInserter({ onPick, always, empty, isQuiz }) {
  const [open, setOpen] = useState(false);
  const quickButton = (type) => (
    <button key={type} type="button" className={s.quickBtn} onClick={() => onPick([createBlock(type)])}>
      <Icon name={blockMap[type].icon} size={24} /><span>{blockMap[type].label}</span>
    </button>
  );

  return (
    <>
      {!always && (
        <div className={s.inserter}>
          <button type="button" className={s.btn} onClick={() => setOpen(true)} aria-label={isQuiz ? 'Add question here' : 'Add block here'}>
            <Icon name="plus" size={16} />
          </button>
        </div>
      )}
      {always && (
        <div className={s.end}>
          {empty && <p className={s.emptyText}>{isQuiz ? 'This quiz has no questions yet.' : 'This lesson has no content yet. Pick a block to start.'}</p>}
          {isQuiz ? (
            <button type="button" className={s.addQuestion} onClick={() => setOpen(true)}><Icon name="plus" size={18} />Add question</button>
          ) : (
            <div className={s.quick}>
              {QUICK.map(quickButton)}
              <button type="button" className={`${s.quickBtn} ${s.all}`} onClick={() => setOpen(true)}>
                <Icon name="plus" size={24} /><span>All blocks</span>
              </button>
            </div>
          )}
        </div>
      )}
      {open && <BlockLibrary only={isQuiz ? 'check' : undefined} onPick={onPick} onClose={() => setOpen(false)} />}
    </>
  );
}
