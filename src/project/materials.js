// What an SME can add on the simple screen, and the block of the course each thing becomes.
// The extensions are the ones the server accepts (see fileTypeService.js).
const KINDS = {
  image: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif'],
  video: ['mp4', 'm4v', 'mov', 'webm', 'ogv'],
  audio: ['mp3', 'm4a', 'wav', 'ogg'],
  attachment: ['pdf', 'docx', 'xlsx', 'pptx', 'zip', '3mf']
};
const acceptOf = (extensions) => extensions.map((extension) => '.' + extension).join(',');
export const ACCEPT = acceptOf(Object.values(KINDS).flat());
const NOUNS = { image: 'picture', video: 'video', audio: 'sound file', attachment: 'file' };
export const SLOTS = Object.fromEntries(Object.entries(KINDS).map(([type, extensions]) => [type, { accept: acceptOf(extensions), noun: NOUNS[type] }]));

// The type of block for a file, or undefined if the file can't be used.
export function blockTypeFor(fileName) {
  const extension = fileName.split('.').pop().toLowerCase();
  return Object.keys(KINDS).find((type) => KINDS[type].includes(extension));
}

// The types that can be changed on the simple screen. Everything else needs the full editor.
export const SIMPLE = ['heading', 'text', ...Object.keys(KINDS)];

// Whether there is anything for the next person to work with.
export const hasContent = (course) => course.lessons.some((lesson) => lesson.blocks.some((block) =>
  (block.type === 'text' ? !!block.html : block.type in KINDS ? !!block.src : true)));
