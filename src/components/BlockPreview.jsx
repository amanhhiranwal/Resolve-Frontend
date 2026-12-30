import { useEffect, useRef, useState } from 'react';
import { withSampleMedia } from '../blocks/library/samples.js';
import { DEFAULT_ACCENT } from '../colors.js';

const STAGE_CSS = `
  .rl-stage { container-type: inline-size; font: 400 18px/1.65 var(--rl-text); color: var(--rl-ink); overflow: hidden; padding: 28px; }
  .rl-stage * { animation: none !important; }
  .rl-stage > .rl-content { padding: 0; max-width: 760px; }
  .rl-stage .rl-content > :first-child:not(.rl-band) { margin-top: 0; }
  .rl-stage .rl-content > :last-child:not(.rl-band) { margin-bottom: 0; }
  .rl-stage:has(.rl-band) { padding-top: 0; padding-bottom: 0; }
  .rl-stage .rl-media.v-wide, .rl-stage .rl-media.v-full { margin-left: 0; margin-right: 0; width: auto; max-width: none; }`;

// A block that can't be drawn shows as empty instead of taking the whole editor down with it.
function draw(RL, block, samples) {
  try {
    return RL.render(samples ? withSampleMedia(block) : block, '/', { still: true });
  } catch (error) {
    console.error('This block couldn’t be drawn.', error);
    return '';
  }
}

// A still picture of one block (or several: `blocks`), drawn by the real player code
// (backend/runtime) inside a shadow root, so the player's styles and the editor's can't
// affect each other. Used at full size on the lesson canvas and scaled down for thumbnails.
// `samples` puts stand-ins where media is missing; otherwise a block with nothing to show
// renders `empty` instead.
export default function BlockPreview({ block, blocks, accent, surface, zoom = 0.5, samples = true, empty = null }) {
  const host = useRef(null);
  const [isEmpty, setIsEmpty] = useState(false);
  useEffect(() => {
    const el = host.current;
    const RL = window.RLBlocks;
    if (!el || !RL) return;
    const root = el.shadowRoot || el.attachShadow({ mode: 'open' });
    if (!root.firstChild) {
      root.innerHTML = `<link rel="stylesheet" href="/runtime/player.css"><style>${STAGE_CSS}</style>` +
        '<div class="rl-stage"><div class="rl-content"></div></div>';
    }
    const stage = root.querySelector('.rl-stage');
    stage.style.cssText = '';
    stage.style.zoom = zoom;
    RL.theme(stage, accent || DEFAULT_ACCENT);
    const vars = RL.surfaceVars(RL.brand(surface) || '#ffffff');
    for (const k in vars) stage.style.setProperty(k, vars[k]);
    const html = (blocks || [block]).map((b) => draw(RL, b, samples)).join('');
    root.querySelector('.rl-content').innerHTML = html;
    setIsEmpty(!html);
  }, [block, blocks, accent, surface, zoom, samples]);
  return (
    <>
      <div ref={host} aria-hidden="true" inert="" style={{ pointerEvents: 'none' }} hidden={isEmpty} />
      {isEmpty && empty}
    </>
  );
}
