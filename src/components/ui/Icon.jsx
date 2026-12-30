// A single, tree-shakeable icon component. Add a path here and it's usable everywhere
// as <Icon name="..." />. Keeps SVG noise out of every component.
const PATHS = {
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  copy: 'M9 9h10v10H9zM5 15V5h10',
  drag: 'M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01',
  chevronDown: 'M6 9l6 6 6-6',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 100 6 3 3 0 000-6z',
  download: 'M12 3v12M7 10l5 5 5-5M5 21h14',
  heading: 'M6 4v16M18 4v16M6 12h12',
  text: 'M4 6h16M4 12h16M4 18h10',
  image: 'M3 5h18v14H3zM3 15l5-5 4 4 3-3 6 6',
  video: 'M4 5h12v14H4zM16 9l5-3v12l-5-3',
  divider: 'M3 12h18',
  quiz: 'M9 9a3 3 0 115 2c-1 1-2 1.5-2 3M12 17h.01',
  accordion: 'M4 5h16v4H4z M4 13h16v6H4z',
  flashcard: 'M4 8h13v12H4z M7 4h13v3',
  hotspot: 'M12 2a6 6 0 00-6 6c0 4.5 6 12 6 12s6-7.5 6-12a6 6 0 00-6-6z M12 8.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3z',
  tabs: 'M4 9h16v10H4z M4 9V6h6v3',
  timeline: 'M12 4a2 2 0 100 4 2 2 0 100-4 M12 10a2 2 0 100 4 2 2 0 100-4 M12 16a2 2 0 100 4 2 2 0 100-4 M12 8v2 M12 14v2',
  palette: 'M12 3a9 9 0 100 18c1.5 0 2-1 1.5-2-.6-1.3.2-2.5 1.7-2.5H17a4 4 0 004-4C21 7 17 3 12 3z M7.5 12h.01 M9.5 7.8h.01 M14.5 7.8h.01',
  pencil: 'M4 20l1-5L16 4l4 4L9 19z M13.5 6.5l4 4',
  back: 'M15 5l-7 7 7 7',
  bullets: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  numbers: 'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 15.5c0-1.500 2.500-1.500 2.500 0 0 1.500-2.500 2-2.500 3.500h2.500',
  link: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1 M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1',
  clear: 'M6 5h13M12 5l-3 14M15 15l5 5M20 15l-5 5',
  check: 'M5 12l5 5 9-11',
  close: 'M6 6l12 12M18 6L6 18',
  undo: 'M9 6L4 11l5 5M4 11h10a6 6 0 016 6v2',
  redo: 'M15 6l5 5-5 5M20 11H10a6 6 0 00-6 6v2',
  statement: 'M4 10v4h3l8 4V6l-8 4z M18.500 9.500a4 4 0 010 5',
  quote: 'M4 5h16v11h-9l-4 4v-4H4z M8.500 9v3 M12 9v3',
  gallery: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  media: 'M4 5h16v14H4z M10 9l5 3-5 3z',
  audio: 'M4 10v4h3l5 4V6l-5 4z M15.500 9a4 4 0 010 6 M18 6.500a8 8 0 010 11',
  file: 'M7 3h7l4 4v14H7z M14 3v4h4 M10 13h5 M10 17h5',
  interactive: 'M9 11V5a1.800 1.800 0 013.600 0v5l5 1.200a2 2 0 011.500 2.300L18 21h-7l-5-6.500a1.500 1.500 0 012.200-2z',
  process: 'M3 9h5v6H3z M16 9h5v6h-5z M8 12h8 M13 9.500l2.500 2.500-2.500 2.500',
  survey: 'M5 4h14v16H5z M8.500 9h.01 M11.500 9h4 M8.500 13h.01 M11.500 13h4',
  chart: 'M4 20h16 M7 20v-7 M12 20V5 M17 20v-10',
  button: 'M3 8h18v8H3z M8 12h8',
  book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z M12 6v14',
  bulb: 'M9 17h6 M10 20h4 M12 3a6 6 0 00-3.500 10.900L9 17h6l.5-3.100A6 6 0 0012 3z',
  compare: 'M4 5h7v14H4z M13 5h7v14h-7z',
  chat: 'M3 4h12v8H8l-3 3v-3H3z M18 9h3v8h-2v3l-3-3h-6v-2',
  diagram: 'M12 4l9 16H3z M8.500 11h7 M6 15.500h12',
  people: 'M9 11a3 3 0 100-6 3 3 0 000 6z M3 20a6 6 0 0112 0 M16 5.500a3 3 0 010 5.500 M17.500 14.500A6 6 0 0121 20',
  star: 'M12 4l2.500 5.200 5.500.7-4 4 1 5.600-5-2.700-5 2.700 1-5.600-4-4 5.500-.7z',
  prompt: 'M4 4h16v12h-7l-5 4v-4H4z M10 8.500a2 2 0 113 1.600c-.7.4-1 .7-1 1.400 M12 13.500h.01',
  mic: 'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3z M6 11a6 6 0 0012 0 M12 17v4',
  mixed: 'M4 4h9v7H4z M16 5h4 M16 9h4 M4 15h16 M4 19h11',
  bookmark: 'M7 4h10v16l-5-4-5 4z',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14z M16 16l4.500 4.500',
  up: 'M12 19V6 M6 11l6-6 6 6',
  down: 'M12 5v13 M6 13l6 6 6-6',
  section: 'M4 6h16 M4 11h9 M4 16h9 M17 12v7 M13.500 15.500h7',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18z M3 12h18 M12 3c5 5 5 13 0 18 M12 3c-5 5-5 13 0 18',
  table: 'M4 5h16v14H4z M4 10h16 M10 5v14',
  code: 'M8 7l-5 5 5 5 M16 7l5 5-5 5 M13.500 5l-3 14',
  cards: 'M3 6h5v12H3z M9.500 6h5v12h-5z M16 6h5v12h-5z',
  sort: 'M4 4h7v5H4z M13 4h7v5h-7z M7.500 12v7 M5 16.500l2.500 2.500 2.500-2.500 M16.500 12v7 M14 16.500l2.500 2.500 2.500-2.500',
  branch: 'M6 4v6a4 4 0 004 4h8 M15 10.500l3.500 3.500-3.500 3.500 M6 10v10',
  settings: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z M8 14.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z'
};

export default function Icon({ name, size = 18, strokeWidth = 1.8, style, className }) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" style={style} className={className}>
      {d.split(' M').map((seg, i) => <path key={i} d={(i ? 'M' : '') + seg} />)}
    </svg>
  );
}
