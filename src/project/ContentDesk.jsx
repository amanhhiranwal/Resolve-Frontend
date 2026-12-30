import { useId, useRef, useState } from 'react';
import s from './ContentDesk.module.css';
import { blockMap, createBlock } from '../blocks';
import MediaUploader from '../components/MediaUploader.jsx';
import RichText from '../components/RichText.jsx';
import SaveIndicator from '../components/SaveIndicator.jsx';
import SortableList from '../components/SortableList.jsx';
import DueDate from '../components/DueDate.jsx';
import Button, { IconButton } from '../components/ui/Button.jsx';
import { TextInput } from '../components/ui/Field.jsx';
import Icon from '../components/ui/Icon.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { count } from '../format.js';
import { useCourse } from '../state/CourseContext.jsx';
import { SavingStopped, useRoleChange } from './Editor.jsx';
import LeaveGuard from './LeaveGuard.jsx';
import MoveButtons from './MoveButtons.jsx';
import { ACCEPT, SIMPLE, SLOTS, blockTypeFor, hasContent } from './materials.js';

const carriesFiles = (event) => event.dataTransfer.types.includes('Files');

// One thing the SME added, with the few details that go with it.
function Material({ block, onChange, onOpenFull }) {
  const { type, src } = block;
  const field = (key, label) => (
    <TextInput aria-label={label} placeholder={label} value={block[key] || ''} onChange={(e) => onChange({ [key]: e.target.value })} />
  );
  if (type === 'text') return <RichText compact value={block.html || ''} placeholder="Write or paste your text here" onChange={onChange} />;
  if (type === 'heading') return field('text', 'Heading');
  // A place a template keeps for a file, often saying what should go there.
  if (SLOTS[type] && !src) {
    const { accept, noun } = SLOTS[type];
    return (
      <div className={s.slot}>
        {(block.caption || block.title || block.alt) && <span>{block.caption || block.title || block.alt}</span>}
        <MediaUploader accept={accept} label={noun} icon={blockMap[type].icon} onUpload={(path, details) => onChange(type === 'attachment' ? { src: path, ...details } : { src: path })} />
      </div>
    );
  }
  if (type === 'image') {
    return (
      <div className={s.media}>
        <img src={'/' + src} alt={block.alt || ''} />
        <div>{field('caption', 'Caption (optional)')}{field('alt', 'Describe the picture for people who can’t see it')}</div>
      </div>
    );
  }
  if (type === 'video') return <div className={s.media}><video src={'/' + src} controls preload="metadata" /><div>{field('caption', 'Caption (optional)')}</div></div>;
  if (type === 'audio') return <div className={s.media}><audio src={'/' + src} controls preload="metadata" /><div>{field('title', 'Title (optional)')}</div></div>;
  if (type === 'attachment') {
    return (
      <div className={s.media}>
        <a className={s.file} href={'/' + src} download><Icon name="file" size={24} />{block.name || 'File'}</a>
        <div>{field('title', 'Title (optional)')}{field('note', 'What is it for? (optional)')}</div>
      </div>
    );
  }
  return (
    <p className={s.other}>
      <Icon name={blockMap[type]?.icon || 'mixed'} size={20} />{blockMap[type]?.label || 'Block'}
      <button type="button" onClick={onOpenFull}>Change it in the full editor</button>
    </p>
  );
}

// A place to drop files, or press to choose them. Takes many at once.
function DropZone({ onFiles, uploading }) {
  const [over, setOver] = useState(false);
  const id = useId();
  return (
    <label htmlFor={id} className={`${s.drop} ${over ? s.over : ''}`}
      onDragOver={(e) => { if (carriesFiles(e)) { e.preventDefault(); setOver(true); } }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]); }}>
      <Icon name="image" size={28} />
      <strong role="status">{uploading ? `Uploading, ${count(uploading, 'file')} to go…` : 'Drop files here, or click to choose'}</strong>
      <span>Pictures, videos, sound, PDF, Word, Excel, PowerPoint. As many as you like.</span>
      <input id={id} type="file" multiple accept={ACCEPT} onChange={(e) => { onFiles([...e.target.files]); e.target.value = ''; }} />
    </label>
  );
}

function Lesson({ lesson, number, canRemove, onOpenFull }) {
  const { dispatch, addFile } = useCourse();
  const toast = useToast();
  const [uploading, setUploading] = useState(0);
  const section = useRef(null);
  const lessonId = lesson.id;
  const add = (block, index = Infinity) => dispatch({ type: 'ADD_BLOCKS', lessonId, index, blocks: [block] });

  const addFiles = async (files) => {
    setUploading((n) => n + files.length);
    for (const file of files) {
      const type = blockTypeFor(file.name);
      try {
        if (!type) throw new Error('This kind of file can’t be used.');
        await addFile(file, (src, { name, size }) => add(createBlock(type, type === 'attachment' ? { src, name, size } : { src })));
      } catch (error) {
        toast(`“${file.name}” wasn’t added. ${error.message}`, { error: true });
      }
      setUploading((n) => n - 1);
    }
  };
  const addText = () => {
    add(createBlock('text'));
    setTimeout(() => [...section.current.querySelectorAll('[contenteditable]')].at(-1)?.focus()); // ready to type
  };
  const remove = (block) => {
    dispatch({ type: 'DELETE_BLOCK', lessonId, blockId: block.id });
    toast('Removed.', { action: { label: 'Undo', run: () => add(block, lesson.blocks.indexOf(block)) } });
  };
  const removeLesson = () => {
    dispatch({ type: 'DELETE_LESSON', lessonId });
    toast('Lesson removed.', { action: { label: 'Undo', run: () => dispatch({ type: 'RESTORE_LESSON', lesson, index: number - 1 }) } });
  };

  return (
    <section ref={section} className={s.lesson} aria-label={`Lesson ${number}`}>
      <div className={s.lessonHead}>
        <span>Lesson {number}</span>
        <input value={lesson.title || ''} aria-label={`Title of lesson ${number}`} placeholder="What is this lesson about?" maxLength={200}
          onChange={(e) => dispatch({ type: 'UPDATE_LESSON', lessonId, patch: { title: e.target.value } })} />
        {canRemove && <IconButton icon="trash" label={`Remove lesson ${number}`} disabled={uploading > 0} onClick={removeLesson} />}
      </div>
      {lesson.blocks.length > 0 && (
        <SortableList items={lesson.blocks} onReorder={(blocks) => dispatch({ type: 'SET_BLOCKS', lessonId, blocks })}>
          {(block) => (
            <div className={s.material}>
              <Material block={block} onOpenFull={onOpenFull} onChange={(patch) => dispatch({ type: 'UPDATE_BLOCK', lessonId, blockId: block.id, patch })} />
              {SIMPLE.includes(block.type) && <IconButton icon="trash" label="Remove" onClick={() => remove(block)} />}
            </div>
          )}
        </SortableList>
      )}
      <div className={s.adding}>
        <DropZone onFiles={addFiles} uploading={uploading} />
        <button type="button" className={s.addText} onClick={addText}><Icon name="text" size={28} /><strong>Add text</strong></button>
      </div>
    </section>
  );
}

// Where an SME works: add texts and files, then send them on. What they add goes straight into
// the course, so whoever builds it finds everything in place.
export default function ContentDesk({ project, role, onExit, onOpenPanel, onOpenFull, onReload }) {
  const { course, dispatch, loadError, saveNow } = useCourse();
  useRoleChange(role, onReload);
  if (loadError) return <div className="rl-loading"><div>{loadError}</div><Button onClick={onExit}>Go back</Button></div>;
  if (!course) return <div className="rl-loading">Loading…</div>;

  const { lastMove } = project;
  const beforeSending = async () => {
    if (!hasContent(course)) throw new Error('Add a text or a file first.');
    await saveNow();
  };
  const addLesson = () => dispatch({ type: 'ADD_LESSON' });

  return (
    <>
      <header className={s.bar}>
        <IconButton icon="back" label="Back" onClick={onExit} />
        <SaveIndicator />
        <span className={s.spacer} />
        <Button variant="ghost" onClick={onOpenPanel}>Team and history</Button>
        <MoveButtons project={project} before={beforeSending} />
      </header>
      <SavingStopped onReload={onReload} />
      <main className={s.page}>
        <h1>{course.title}</h1>
        <p className={s.lead}>Add your texts, pictures, videos and files. Everything is saved as you go. When you’re done, send it on.</p>
        <DueDate day={project.dueDate} overdue={project.dueDate < new Date().toLocaleDateString('en-CA')} />
        {lastMove?.message && (
          <p className={`${s.note} ${lastMove.direction === 'back' ? s.changes : ''}`}>
            <strong>{lastMove.by}{lastMove.direction === 'back' && ' asked for changes'}</strong>{lastMove.message}
          </p>
        )}
        {project.description && <p className={s.note}><strong>About this project</strong>{project.description}</p>}
        {course.lessons.map((lesson, i) => (
          <Lesson key={lesson.id} lesson={lesson} number={i + 1} canRemove={course.lessons.length > 1} onOpenFull={onOpenFull} />
        ))}
        <Button icon="plus" onClick={addLesson}>Add another lesson</Button>
      </main>
      <LeaveGuard />
    </>
  );
}
