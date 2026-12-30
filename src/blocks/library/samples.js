// Stand-in pictures and sound for the library's previews. They are drawn in the preview only
// and never added to a course, so a placeholder can't end up in front of learners.
const drawing = (seed, extra = '') => 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 648 364" width="648" height="364"><path fill="#5c72b7" d="M0 0h648v364H0z"/>'
  + window.RLBlocks.cover('sample-' + seed, '#5c72b7').replace(/^<svg[^>]*>|<\/svg>$/g, '') + extra + '</svg>');
const PLAY = '<circle cx="324" cy="182" r="50" fill="#000"/><path d="M308 156l44 26-44 26z" fill="#fff"/>';

const fillItems = (items) => items?.map((item, i) => (item.src ? item : { ...item, src: drawing(i + 2) }));

// The same block with a stand-in wherever its picture, video or sound is missing.
export function withSampleMedia(block) {
  const picture = block.src || drawing(2);
  switch (block.type) {
    case 'image': case 'labeled': return { ...block, src: picture };
    case 'video': return block.src ? block : { ...block, type: 'image', src: drawing(2, PLAY) };
    case 'gallery': return { ...block, items: fillItems(block.items) };
    case 'cards': return block.variant ? block : { ...block, items: fillItems(block.items) };
    case 'process': return { ...block, steps: fillItems(block.steps) };
    case 'quote': return block.variant === 'photo' ? { ...block, src: picture } : block;
    case 'audio': return { ...block, src: block.src || 'sound' };
    case 'attachment': return block.src ? block : { ...block, src: 'media/file.pdf', name: 'file.pdf' };
    case 'embed': return block.url ? block : { ...block, url: 'https://www.youtube.com/watch?v=___________' };
    default: return block;
  }
}
