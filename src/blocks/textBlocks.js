// Blocks the learner reads. Each entry describes one block type:
//   type, label, icon   what it is called and how it looks in menus
//   variants            the looks it can switch between: [id, name]. The first is the default.
//   create()            what a new, empty one holds
//   fields              the editing form (see fields/Fields.jsx)
import { uid } from '../state/courseReducer.js';

const id = () => uid('i');

export const heading = {
  type: 'heading', label: 'Heading', icon: 'heading',
  variants: [['', 'Plain'], ['underline', 'Underlined'], ['center', 'Centered'], ['banner', 'Banner']],
  create: () => ({ text: 'New heading', level: 2 }),
  fields: [
    { kind: 'text', key: 'text', label: 'Heading' },
    { kind: 'select', key: 'level', label: 'Size', options: [[1, 'Large'], [2, 'Medium'], [3, 'Small']] }
  ]
};

export const text = {
  type: 'text', label: 'Text', icon: 'text',
  variants: [
    ['', 'Paragraph'], ['columns', 'Two columns'], ['note', 'Note'], ['quote', 'Quote'],
    ['statement', 'Statement'], ['statement-lines', 'Statement between lines'], ['statement-box', 'Statement in a box'], ['statement-left', 'Statement with a highlight']
  ],
  create: () => ({ html: '' }),
  fields: [{ kind: 'rich', key: 'html', placeholder: 'Write text here. Select text and use the toolbar to format it.' }]
};

export const list = {
  type: 'list', label: 'List', icon: 'bullets',
  variants: [['', 'Bullets'], ['numbered', 'Numbered'], ['check', 'Checkboxes']],
  create: () => ({ items: [{ id: id(), html: '' }, { id: id(), html: '' }] }),
  fields: [{ kind: 'items', key: 'items', noun: 'item', inline: true, create: { html: '' }, fields: [{ kind: 'rich', key: 'html', compact: true, placeholder: 'List item' }] }]
};

export const quote = {
  type: 'quote', label: 'Quote', icon: 'quote',
  variants: [['', 'Simple'], ['center', 'Centered'], ['box', 'In a box'], ['photo', 'Large photo']],
  create: () => ({ html: '', name: '', role: '' }),
  fields: [
    { kind: 'rich', key: 'html', label: 'Quote' },
    { kind: 'text', key: 'name', label: 'Who said it' },
    { kind: 'text', key: 'role', label: 'Their job or role' },
    { kind: 'image', key: 'src', label: 'Their photo', hint: 'Without one, their initials are shown.' }
  ]
};

export const callout = {
  type: 'callout', label: 'Callout', icon: 'bulb',
  variants: [['', 'With a bar'], ['filled', 'Filled'], ['speaker', 'Said by someone'], ['progress', 'Course progress']],
  create: () => ({ label: 'Good to know', html: '' }),
  fields: [
    { kind: 'text', key: 'label', label: 'Title' },
    { kind: 'rich', key: 'html', label: 'Text' },
    { kind: 'text', key: 'name', label: 'Who is speaking', when: (b) => b.variant === 'speaker' },
    { kind: 'image', key: 'src', label: 'Their photo', when: (b) => b.variant === 'speaker' }
  ]
};

export const intro = {
  type: 'intro', label: 'Introduction', icon: 'book',
  variants: [['', 'Stacked'], ['split', 'Side by side']],
  create: () => ({ title: 'About this lesson', html: '', level: 0, minutes: '', pointsTitle: 'You will learn to', points: [{ id: id(), text: '' }] }),
  fields: [
    { kind: 'text', key: 'title', label: 'Title' },
    { kind: 'rich', key: 'html', label: 'Text' },
    { kind: 'select', key: 'level', label: 'Difficulty', options: [[0, 'Don’t show'], [1, 'Beginner'], [2, 'Intermediate'], [3, 'Advanced']] },
    { kind: 'number', key: 'minutes', label: 'How long it takes, in minutes', min: 1 },
    { kind: 'text', key: 'pointsTitle', label: 'Title of the list' },
    { kind: 'items', key: 'points', label: 'List', noun: 'point', inline: true, min: 0, create: { text: '' }, fields: [{ kind: 'text', key: 'text', placeholder: 'What they will be able to do' }] }
  ]
};

export const code = {
  type: 'code', label: 'Code', icon: 'code',
  variants: [['', 'Light'], ['dark', 'Dark']],
  create: () => ({ code: '', lang: '', caption: '' }),
  fields: [
    { kind: 'area', key: 'code', label: 'Code', rows: 12, code: true },
    { kind: 'text', key: 'lang', label: 'Language or file name', placeholder: 'Arduino' },
    { kind: 'text', key: 'caption', label: 'Caption' }
  ]
};

export const divider = {
  type: 'divider', label: 'Divider', icon: 'divider',
  variants: [['', 'Line'], ['dots', 'Dots'], ['number', 'Numbered'], ['spacer', 'Blank space']],
  create: () => ({}),
  emptyForm: 'Nothing to write here. Choose a line, dots, a number or blank space under Style.',
  fields: [{ kind: 'text', key: 'label', label: 'Number or short label', when: (b) => b.variant === 'number' }]
};
