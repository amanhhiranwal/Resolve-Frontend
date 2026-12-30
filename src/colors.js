// The brand palette. These five are the only colours the app and its courses use.
export const PALETTE = [
  { hex: '#5c72b7', name: 'Blue' },
  { hex: '#9acd6b', name: 'Green' },
  { hex: '#f04236', name: 'Red' },
  { hex: '#000000', name: 'Black' },
  { hex: '#ffffff', name: 'White' }
];
export const DEFAULT_ACCENT = PALETTE[0].hex;
export const ACCENTS = PALETTE.slice(0, 4);       // white can't carry a button or a marker
export const BACKGROUNDS = PALETTE;

// Any stored colour to its palette colour ('' if unset). The rule lives in the player
// runtime, so the editor and an exported course always agree.
export const brand = (hex) => window.RLBlocks?.brand(hex) || '';
