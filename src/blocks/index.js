// Every block type the editor knows. To add one:
//   1. describe it in textBlocks.js, visualBlocks.js or interactiveBlocks.js, and list it here
//   2. draw it in backend/runtime (blocks-content.js or blocks-activities.js)
//   3. add ready-made versions of it to library/
import * as textBlocks from './textBlocks.js';
import * as visualBlocks from './visualBlocks.js';
import * as interactiveBlocks from './interactiveBlocks.js';
import image from './ImageBlock.jsx';
import video from './VideoBlock.jsx';
import labeled from './LabeledGraphicBlock.jsx';
import table from './TableBlock.jsx';
import quiz from './QuizBlock.jsx';
import { uid } from '../state/courseReducer.js';

const all = [
  ...Object.values(textBlocks), ...Object.values(visualBlocks), ...Object.values(interactiveBlocks),
  image, video, labeled, table, quiz
];
export const blockMap = Object.fromEntries(all.map((def) => [def.type, def]));

// A new block. `content` replaces what it would otherwise start with. The block gets an id
// of its own, and so does every item inside it that hasn't got one.
export function createBlock(type, content) {
  return { id: uid('b'), type, ...(content ? withIds(structuredClone(content)) : blockMap[type].create()) };
}
function withIds(part) {
  for (const value of Object.values(part)) {
    if (!Array.isArray(value)) continue;
    for (const item of value) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      item.id ??= uid('i');
      withIds(item);
    }
  }
  return part;
}
