import { useEffect, useRef, useState } from 'react';
import s from './RichText.module.css';
import Icon from './ui/Icon.jsx';
import ColorSwatches from './ui/ColorSwatches.jsx';
import { PALETTE } from '../colors.js';

const SIZES = [
  { label: 'Small', px: '14px' },
  { label: 'Normal', px: '' },
  { label: 'Large', px: '22px' },
  { label: 'Title', px: '30px' }
];

// Strip anything unsafe before it reaches the model; the runtime re-sanitises
// against a strict allowlist, so this is just a first pass for clean storage.
function cleanHtml(html) {
  const d = document.implementation.createHTMLDocument('').createElement('div'); // nothing loads or runs in here
  d.innerHTML = html;
  d.querySelectorAll('script,style').forEach((e) => e.remove());
  d.querySelectorAll('*').forEach((e) => {
    [...e.attributes].forEach((a) => { if (/^on/i.test(a.name)) e.removeAttribute(a.name); });
  });
  return d.innerHTML === '<br>' ? '' : d.innerHTML;
}

// A lightweight, dependency-free rich-text editor: a formatting toolbar over a
// contentEditable surface. Selection is saved so controls that take
// focus still apply to the text the author had highlighted.
// `compact` suits lists of short texts: one line high, with the toolbar only while editing.
export default function RichText({ value, onChange, placeholder, compact }) {
  const ref = useRef(null);
  const saved = useRef(null);
  const shown = useRef(''); // what the box held before anything was typed
  const [picking, setPicking] = useState(''); // '' | 'foreColor' | 'hiliteColor'

  // What comes from the course may have been written by anyone, so it is cleaned the same way as
  // in the player before it becomes part of this page.
  useEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.innerHTML !== (value || '')) {
      el.innerHTML = value ? window.RLBlocks.sanitizeHtml(value) : '';
      shown.current = el.innerHTML;
    }
  }, [value]);

  const saveSel = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount && ref.current && ref.current.contains(sel.anchorNode)) {
      saved.current = sel.getRangeAt(0).cloneRange();
    }
  };
  const restoreSel = () => {
    const el = ref.current;
    el.focus();
    if (saved.current) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(saved.current);
    }
  };
  const emit = () => {
    if (ref.current.innerHTML === shown.current) return; // cleaning alone is not an edit
    shown.current = null;
    const html = cleanHtml(ref.current.innerHTML);
    if (html !== (value || '')) onChange({ html }); // leaving the box unchanged is not an edit
  };

  const exec = (cmd, arg) => {
    restoreSel();
    document.execCommand('styleWithCSS', false, true);
    document.execCommand(cmd, false, arg);
    saveSel();
    emit();
  };

  // Precise px font sizes: fontSize emits <font size=7>, which we rewrite to a span.
  const setSize = (px) => {
    restoreSel();
    if (!px) { document.execCommand('removeFormat'); saveSel(); emit(); return; }
    document.execCommand('styleWithCSS', false, false);
    document.execCommand('fontSize', false, '7');
    ref.current.querySelectorAll('font[size="7"]').forEach((f) => {
      const span = document.createElement('span');
      span.style.fontSize = px;
      while (f.firstChild) span.appendChild(f.firstChild);
      f.replaceWith(span);
    });
    saveSel();
    emit();
  };

  const addLink = () => {
    const url = window.prompt('Where should this link go? Paste the full address, starting with https://');
    if (url) exec('createLink', url);
  };

  const Btn = ({ cmd, arg, title, children, onClick, pressed }) => (
    <button
      type="button"
      className={s.btn}
      title={title}
      aria-label={title}
      aria-expanded={pressed}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick || (() => exec(cmd, arg))}
    >
      {children}
    </button>
  );

  return (
    <div className={`${s.wrap} ${compact ? s.compact : ''}`}>
      <div className={s.bar} onMouseDown={(e) => e.preventDefault()}>
        <select
          className={s.size}
          defaultValue=""
          title="Font size"
          onMouseDown={(e) => e.stopPropagation()}
          onChange={(e) => { setSize(e.target.value); e.target.selectedIndex = 1; }}
        >
          {SIZES.map((z) => <option key={z.label} value={z.px}>{z.label}</option>)}
        </select>
        <span className={s.sep} />
        <Btn cmd="bold" title="Bold"><b>B</b></Btn>
        <Btn cmd="italic" title="Italic"><i>I</i></Btn>
        <Btn cmd="underline" title="Underline"><u>U</u></Btn>
        <Btn cmd="strikeThrough" title="Strikethrough"><s>S</s></Btn>
        <span className={s.sep} />
        <Btn title="Text colour" pressed={picking === 'foreColor'} onClick={() => setPicking(picking === 'foreColor' ? '' : 'foreColor')}><span className={s.ink}>A</span></Btn>
        <Btn title="Highlight" pressed={picking === 'hiliteColor'} onClick={() => setPicking(picking === 'hiliteColor' ? '' : 'hiliteColor')}><span className={s.hi}>A</span></Btn>
        <span className={s.sep} />
        <Btn cmd="insertUnorderedList" title="Bulleted list"><Icon name="bullets" /></Btn>
        <Btn cmd="insertOrderedList" title="Numbered list"><Icon name="numbers" /></Btn>
        <span className={s.sep} />
        <Btn title="Add link" onClick={addLink}><Icon name="link" /></Btn>
        <Btn title="Clear formatting" onClick={() => { exec('removeFormat'); exec('formatBlock', 'P'); }}><Icon name="clear" /></Btn>
      </div>
      {picking && (
        <div className={s.picker} onMouseDown={(e) => e.preventDefault()}>
          <ColorSwatches label={picking === 'foreColor' ? 'Text' : 'Highlight'} value={null} none="Default" colors={PALETTE}
            onChange={(c) => { exec(picking, c || (picking === 'foreColor' ? 'inherit' : 'transparent')); setPicking(''); }} />
        </div>
      )}
      <div
        ref={ref}
        className={s.editor}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder || 'Write text here…'}
        onInput={() => { saveSel(); emit(); }}
        onKeyUp={saveSel}
        onMouseUp={saveSel}
        onBlur={emit}
      />
    </div>
  );
}
