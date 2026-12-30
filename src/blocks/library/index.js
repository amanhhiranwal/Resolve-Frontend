// The block library: categories of ready-made blocks.
//
// In the files here an entry is written as [name, block] or [name, [several blocks]], with an
// optional third part: values shown in the preview but not added to the course.
import { blockMap, createBlock } from '../index.js';
import { basics } from './basics.js';
import { activities } from './activities.js';
import { readyMade } from './readyMade.js';

const toEntry = ([name, content, previewOnly]) => ({ name, blocks: [content].flat(), previewOnly });
const toCategory = (category) => ({ ...category, entries: category.entries.map(toEntry) });

export const LIBRARY = [
  { name: 'Blocks', categories: [...basics, ...activities].map(toCategory) },
  { name: 'Ready-made', categories: readyMade.map(toCategory) }
];
export const allEntries = LIBRARY.flatMap((group) => group.categories).flatMap((category) =>
  category.entries.map((entry) => ({ ...entry, category: category.name })));

export const categoryOf = (id) => LIBRARY.flatMap((group) => group.categories).find((category) => category.id === id);

// New blocks for the course, with ids of their own.
export const blocksFrom = (entry) => entry.blocks.map(({ type, id: _, ...content }) => createBlock(type, content));

// Entries whose name, category or kind of block contains every word typed.
export function search(entries, words) {
  const wanted = words.toLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    const about = [entry.name, entry.category, ...entry.blocks.map((b) => blockMap[b.type]?.label)].join(' ').toLowerCase();
    return wanted.every((word) => about.includes(word));
  });
}
