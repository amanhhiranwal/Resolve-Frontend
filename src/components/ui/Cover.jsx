import { DEFAULT_ACCENT } from '../../colors.js';

// A course's cover art, drawn by the player runtime so it matches the published course.
export default function Cover({ seed, color, className }) {
  const html = window.RLBlocks?.cover(seed, color || DEFAULT_ACCENT) || '';
  return <div className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}
