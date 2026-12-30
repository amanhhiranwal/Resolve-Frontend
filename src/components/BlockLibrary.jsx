import { useEffect, useMemo, useState } from 'react';
import s from './BlockLibrary.module.css';
import Icon from './ui/Icon.jsx';
import { IconButton } from './ui/Button.jsx';
import { TextInput } from './ui/Field.jsx';
import { useToast } from './ui/Toast.jsx';
import BlockPreview from './BlockPreview.jsx';
import { useCourse } from '../state/CourseContext.jsx';
import { listSavedBlocks, removeSavedBlock } from '../api.js';
import { LIBRARY, allEntries, blocksFrom, categoryOf, search } from '../blocks/library/index.js';

const SAVED = 'saved';

// One ready-made block, or group of blocks, as it will look.
function EntryCard({ entry, accent, onPick, onRemove }) {
  const preview = useMemo(() => entry.blocks.map((block) => ({ ...block, ...entry.previewOnly })), [entry]);
  return (
    <div className={s.entry}>
      <button type="button" className={s.card} onClick={onPick}>
        <div className={s.thumb}><BlockPreview blocks={preview} accent={accent} /></div>
        <span className={s.cardName}>{entry.name}</span>
        {entry.note && <span className={s.note}>{entry.note}</span>}
      </button>
      {onRemove && <span className={s.remove}><IconButton icon="trash" label={`Remove ${entry.name}`} onClick={onRemove} /></span>}
    </div>
  );
}

// The block library: categories on the left, what's in the open one on the right, and a
// search over everything. `only` limits it to one category. Calls onPick(blocks).
export default function BlockLibrary({ only, start = 'text', onPick, onClose }) {
  const { accent } = useCourse();
  const toast = useToast();
  const [openId, setOpenId] = useState(only || start);
  const [words, setWords] = useState('');
  const [saved, setSaved] = useState(null); // null until loaded

  useEffect(() => {
    listSavedBlocks()
      .then((all) => setSaved(all.map((b) => ({ id: b.id, name: b.name, note: `Saved by ${b.by}`, category: 'Saved', canRemove: b.canRemove, blocks: [b.block] }))))
      .catch((err) => { setSaved([]); toast(`Couldn’t load the saved blocks. ${err.message}`, { error: true }); });
  }, [toast]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const remove = async (entry) => {
    try {
      await removeSavedBlock(entry.id);
      setSaved(saved.filter((b) => b.id !== entry.id));
    } catch (err) {
      toast(err.message, { error: true });
    }
  };
  const open = (id) => { setOpenId(id); setWords(''); };
  const savedEntries = saved || [];
  const searching = words.trim() && !only;
  const entries = searching ? search([...allEntries, ...savedEntries], words) : openId === SAVED ? savedEntries : categoryOf(openId).entries;
  const title = searching ? `Results for “${words.trim()}”` : openId === SAVED ? 'Saved' : categoryOf(openId).name;

  const categoryButton = (id, name, icon) => {
    const isOpen = !searching && id === openId;
    return (
      <button key={id} type="button" className={`${s.type} ${isOpen ? s.typeOn : ''}`} aria-current={isOpen || undefined} title={name} onClick={() => open(id)}>
        <Icon name={icon} size={18} /><span>{name}</span>
      </button>
    );
  };

  return (
    <>
      <div className={s.scrim} onClick={onClose} />
      <aside className={`${s.panel} ${only ? s.single : ''}`} role="dialog" aria-modal="true" aria-label="Block library">
        {!only && (
          <nav className={s.types} aria-label="Block categories">
            <h2 className={s.title}>Block library</h2>
            <div className={s.search}>
              <TextInput type="search" autoFocus placeholder="Search" aria-label="Search blocks" value={words} onChange={(e) => setWords(e.target.value)} />
            </div>
            {LIBRARY.map((group) => (
              <div key={group.name} className={s.group}>
                <h3 className={s.groupName}>{group.name}</h3>
                {group.categories.map((c) => categoryButton(c.id, c.name, c.icon))}
              </div>
            ))}
            <div className={s.group}>
              <h3 className={s.groupName}>Your team’s</h3>
              {categoryButton(SAVED, 'Saved', 'bookmark')}
            </div>
          </nav>
        )}
        <section className={s.templates}>
          <header className={s.head}>
            <h3 className={s.typeTitle}>{title}</h3>
            <IconButton icon="close" label="Close block library" onClick={onClose} />
          </header>
          <div className={s.list} key={searching ? 'search' : openId}>
            {entries.map((entry) => (
              <EntryCard key={entry.id || `${entry.category} ${entry.name}`} entry={entry} accent={accent}
                onPick={() => { onPick(blocksFrom(entry)); onClose(); }} onRemove={entry.canRemove && (() => remove(entry))} />
            ))}
            {!entries.length && searching && <p className={s.none}>Nothing matches. Try a shorter word, such as “card” or “quiz”.</p>}
            {!entries.length && !searching && openId === SAVED && (
              <p className={s.none}>{saved ? 'Nothing saved yet. Point at a block in a lesson and choose the bookmark to keep it here for everyone.' : 'Loading…'}</p>
            )}
          </div>
        </section>
      </aside>
    </>
  );
}
