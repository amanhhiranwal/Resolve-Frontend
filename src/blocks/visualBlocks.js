// Blocks the learner looks at or listens to. Image, video and labeled graphic have editors
// of their own (ImageBlock.jsx, VideoBlock.jsx, LabeledGraphicBlock.jsx).
import { uid } from '../state/courseReducer.js';

const id = () => uid('i');
const embed = (url) => window.RLBlocks.embedFor(url);
const embedNames = () => [...new Set(window.RLBlocks.embedSites.map((site) => site.name))].join(', ').replace(/, ([^,]*)$/, ' or $1');

export const gallery = {
  type: 'gallery', label: 'Gallery', icon: 'gallery',
  variants: [['', 'One at a time'], ['two', 'Two columns'], ['three', 'Three columns'], ['four', 'Four columns']],
  create: () => ({ items: [{ id: id(), src: '', alt: '', caption: '' }, { id: id(), src: '', alt: '', caption: '' }] }),
  fields: [{
    kind: 'items', key: 'items', noun: 'picture', create: { src: '', alt: '', caption: '' },
    fields: [{ kind: 'image', key: 'src', alt: 'alt' }, { kind: 'text', key: 'caption', placeholder: 'Caption (optional)' }]
  }]
};

export const audio = {
  type: 'audio', label: 'Audio', icon: 'audio',
  variants: [['', 'Player'], ['speaker', 'With the speaker']],
  create: () => ({ src: '', title: '', html: '' }),
  fields: [
    { kind: 'audio', key: 'src', label: 'Sound' },
    { kind: 'text', key: 'title', label: 'Title', when: (b) => b.variant !== 'speaker' },
    { kind: 'text', key: 'name', label: 'Who is speaking', when: (b) => b.variant === 'speaker' },
    { kind: 'text', key: 'role', label: 'Their job or role', when: (b) => b.variant === 'speaker' },
    { kind: 'image', key: 'photo', label: 'Their photo', when: (b) => b.variant === 'speaker' },
    { kind: 'rich', key: 'html', label: 'Transcript', hint: 'For learners who can’t hear the sound, or can’t play it where they are.' }
  ]
};

export const embedBlock = {
  type: 'embed', label: 'Embed', icon: 'globe',
  variants: [['', 'Standard'], ['tall', 'Tall']],
  create: () => ({ url: '', title: '', caption: '' }),
  fields: [
    {
      kind: 'text', key: 'url', label: 'Link', placeholder: 'https://', get hint() { return `From ${embedNames()}.`; },
      problem: (b) => b.url && !embed(b.url) && `This link can’t be embedded. Copy the address of a page on ${embedNames()}.`
    },
    { kind: 'text', key: 'title', label: 'Title', hint: 'Read aloud to people who use a screen reader.' },
    { kind: 'text', key: 'caption', label: 'Caption' }
  ]
};

export const attachment = {
  type: 'attachment', label: 'File', icon: 'file',
  create: () => ({ src: '', title: '', note: '' }),
  fields: [
    { kind: 'file', key: 'src', label: 'File', details: true, accept: '.pdf,.docx,.xlsx,.pptx,.zip,.3mf', hint: 'PDF, Word, Excel, PowerPoint, ZIP or 3MF.' },
    { kind: 'text', key: 'title', label: 'Title' },
    { kind: 'text', key: 'note', label: 'Note', hint: 'Without one, the file size is shown.' }
  ]
};

export const chart = {
  type: 'chart', label: 'Chart', icon: 'chart',
  variants: [['', 'Bars'], ['line', 'Line'], ['pie', 'Pie']],
  create: () => ({ title: '', unit: '', caption: '', rows: [{ id: id(), label: 'First', value: 40 }, { id: id(), label: 'Second', value: 60 }] }),
  fields: [
    { kind: 'text', key: 'title', label: 'Title' },
    {
      kind: 'items', key: 'rows', label: 'Values', noun: 'value', inline: true, create: { label: '', value: '' },
      hint: (b) => (b.variant === 'pie' && b.rows?.length > 4 ? 'A pie can show up to 4 values clearly, so this is drawn as bars.' : ''),
      fields: [{ kind: 'text', key: 'label', placeholder: 'Name' }, { kind: 'number', key: 'value', placeholder: 'Number' }]
    },
    { kind: 'text', key: 'unit', label: 'Unit', placeholder: '%, hours, £' },
    { kind: 'text', key: 'caption', label: 'Caption', placeholder: 'Where the numbers come from' }
  ]
};

export const compare = {
  type: 'compare', label: 'Comparison', icon: 'compare',
  variants: [['', 'Coloured tops'], ['filled', 'Filled'], ['lines', 'Lines'], ['arrow', 'From one to the other']],
  create: () => ({ cols: [{ id: id(), title: 'Do', tone: 'green', html: '' }, { id: id(), title: 'Don’t', tone: 'red', html: '' }] }),
  fields: [{
    kind: 'items', key: 'cols', noun: 'column', min: 2, max: 3, create: { title: '', tone: 'accent', html: '' },
    fields: [
      { kind: 'text', key: 'title', label: 'Title' },
      { kind: 'select', key: 'tone', label: 'Colour', options: [['accent', 'Course colour'], ['green', 'Green'], ['red', 'Red'], ['black', 'Black'], ['plain', 'White']] },
      { kind: 'rich', key: 'html', label: 'Text' }
    ]
  }]
};

export const chat = {
  type: 'chat', label: 'Conversation', icon: 'chat',
  variants: [['', 'Speech bubbles'], ['qa', 'Question and answer']],
  create: () => ({ messages: [{ id: id(), side: 'left', name: '', html: '' }, { id: id(), side: 'right', name: '', html: '' }] }),
  fields: [{
    kind: 'items', key: 'messages', noun: 'message', create: { side: 'left', name: '', html: '' },
    fields: [
      { kind: 'text', key: 'name', placeholder: 'Who is speaking', when: (_, b) => b.variant !== 'qa' },
      { kind: 'rich', key: 'html', compact: true, placeholder: 'What they say' },
      { kind: 'select', key: 'side', options: (_, b) => (b.variant === 'qa' ? [['left', 'Question'], ['right', 'Answer']] : [['left', 'On the left'], ['right', 'On the right']]), placeholder: 'Side' },
      { kind: 'image', key: 'src', when: (_, b) => b.variant !== 'qa' }
    ]
  }]
};

const PICTURE_CARDS = ['', 'people', 'rows', 'quotes'];
export const cards = {
  type: 'cards', label: 'Cards', icon: 'cards',
  variants: [['', 'With pictures'], ['boxes', 'Boxes'], ['people', 'People'], ['rows', 'Rows'], ['quotes', 'Quotes'], ['numbers', 'Numbered']],
  create: () => ({ items: [1, 2, 3].map((n) => ({ id: id(), title: `Card ${n}`, sub: '', html: '' })) }),
  fields: [{
    kind: 'items', key: 'items', noun: 'card', create: { title: '', sub: '', html: '' },
    fields: [
      { kind: 'text', key: 'title', placeholder: 'Title or name' },
      { kind: 'text', key: 'sub', placeholder: 'Second line, such as a job (optional)' },
      { kind: 'rich', key: 'html', compact: true, placeholder: 'Text' },
      { kind: 'image', key: 'src', alt: 'alt', when: (_, b) => PICTURE_CARDS.includes(b.variant || '') }
    ]
  }]
};

const isPlot = (b) => b.variant === 'plot';
export const diagram = {
  type: 'diagram', label: 'Diagram', icon: 'diagram',
  variants: [['', 'Arrows'], ['stairs', 'Stairs'], ['pyramid', 'Pyramid'], ['milestones', 'Milestones'], ['plot', 'Four corners']],
  create: () => ({ items: ['First', 'Next', 'Last'].map((title) => ({ id: id(), title, text: '', x: 50, y: 50 })) }),
  fields: [
    { kind: 'text', key: 'top', label: 'Top edge', when: isPlot },
    { kind: 'text', key: 'bottom', label: 'Bottom edge', when: isPlot },
    { kind: 'text', key: 'left', label: 'Left edge', when: isPlot },
    { kind: 'text', key: 'right', label: 'Right edge', when: isPlot },
    {
      kind: 'items', key: 'items', noun: 'part', max: (b) => (isPlot(b) ? 8 : 6), create: { title: '', text: '', x: 50, y: 50 },
      fields: [
        { kind: 'text', key: 'title', placeholder: 'Name' },
        { kind: 'text', key: 'text', placeholder: 'Explanation (optional)', when: (_, b) => !isPlot(b) },
        { kind: 'number', key: 'x', label: 'Left to right, 0 to 100', min: 0, max: 100, when: (_, b) => isPlot(b) },
        { kind: 'number', key: 'y', label: 'Bottom to top, 0 to 100', min: 0, max: 100, when: (_, b) => isPlot(b) }
      ]
    }
  ]
};
