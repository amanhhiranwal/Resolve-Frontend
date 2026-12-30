// Blocks the learner does something with. The quiz has an editor of its own (QuizBlock.jsx).
import { uid } from '../state/courseReducer.js';

const id = () => uid('i');

export const accordion = {
  type: 'accordion', label: 'Accordion', icon: 'accordion',
  variants: [['', 'Bordered'], ['cards', 'Cards'], ['filled', 'Filled']],
  create: () => ({ items: [{ id: id(), title: 'Section 1', body: '' }] }),
  fields: [{
    kind: 'items', key: 'items', noun: 'section', create: { title: 'New section', body: '' },
    fields: [{ kind: 'text', key: 'title', placeholder: 'Title' }, { kind: 'rich', key: 'body', placeholder: 'What opens under it' }]
  }]
};

export const tabs = {
  type: 'tabs', label: 'Tabs', icon: 'tabs',
  variants: [['', 'Underlined'], ['pills', 'Pills'], ['vertical', 'Vertical']],
  create: () => ({ tabs: [{ id: id(), label: 'Tab 1', body: '' }, { id: id(), label: 'Tab 2', body: '' }] }),
  fields: [{
    kind: 'items', key: 'tabs', noun: 'tab', create: { label: 'New tab', body: '' },
    fields: [{ kind: 'text', key: 'label', placeholder: 'Name of the tab' }, { kind: 'rich', key: 'body', placeholder: 'What it shows' }]
  }]
};

export const flashcards = {
  type: 'flashcards', label: 'Flashcards', icon: 'flashcard',
  variants: [['', 'Grid'], ['large', 'Large'], ['bold', 'Bold'], ['stack', 'One at a time']],
  create: () => ({ cards: [{ id: id(), front: 'Term', back: 'Definition' }] }),
  fields: [{
    kind: 'items', key: 'cards', noun: 'card', create: { front: '', back: '' },
    fields: [
      { kind: 'text', key: 'front', label: 'Front' }, { kind: 'image', key: 'frontSrc' },
      { kind: 'text', key: 'back', label: 'Back' }, { kind: 'image', key: 'backSrc' }
    ]
  }]
};

export const process = {
  type: 'process', label: 'Process', icon: 'process',
  variants: [['', 'Picture above'], ['side', 'Picture beside']],
  create: () => ({ steps: [1, 2, 3].map(() => ({ id: id(), title: '', body: '' })) }),
  fields: [{
    kind: 'items', key: 'steps', noun: 'step', create: { title: '', body: '' },
    fields: [
      { kind: 'text', key: 'title', placeholder: 'What to do' },
      { kind: 'rich', key: 'body', placeholder: 'How to do it' },
      { kind: 'image', key: 'src', alt: 'alt' }
    ]
  }]
};

export const timeline = {
  type: 'timeline', label: 'Timeline', icon: 'timeline',
  variants: [['', 'Numbered'], ['dots', 'Dots'], ['cards', 'Cards']],
  create: () => ({ steps: [{ id: id(), title: 'Step 1', body: '' }, { id: id(), title: 'Step 2', body: '' }] }),
  fields: [{
    kind: 'items', key: 'steps', noun: 'step', create: { title: 'New step', body: '' },
    fields: [{ kind: 'text', key: 'title', placeholder: 'Title or date' }, { kind: 'rich', key: 'body', placeholder: 'What happens' }]
  }]
};

export const sorting = {
  type: 'sorting', label: 'Sorting activity', icon: 'sort',
  create: () => {
    const [a, b] = [id(), id()];
    return { title: 'Sort these', groups: [{ id: a, name: 'Group A' }, { id: b, name: 'Group B' }], items: [{ id: id(), text: '', group: a }, { id: id(), text: '', group: b }] };
  },
  fields: [
    { kind: 'text', key: 'title', label: 'Instruction' },
    { kind: 'items', key: 'groups', label: 'Groups', noun: 'group', inline: true, min: 2, max: 4, create: { name: '' }, fields: [{ kind: 'text', key: 'name', placeholder: 'Name of the group' }] },
    {
      kind: 'items', key: 'items', label: 'Cards to sort', noun: 'card', min: 2, create: { text: '', group: '' },
      fields: [
        { kind: 'text', key: 'text', placeholder: 'What the card says' },
        { kind: 'select', key: 'group', placeholder: 'Belongs in', options: (_, b) => (b.groups || []).map((g) => [g.id, `Belongs in: ${g.name || 'unnamed group'}`]) }
      ]
    }
  ]
};

const sceneName = (scene, i) => `Scene ${i + 1}${scene.name ? `: ${scene.name}` : ''}`;
export const scenario = {
  type: 'scenario', label: 'Scenario', icon: 'branch',
  create: () => ({ title: '', ending: '', scenes: [{ id: id(), name: '', html: '', choices: [{ id: id(), text: '', reply: '', next: '' }, { id: id(), text: '', reply: '', next: 'again' }] }] }),
  fields: [
    { kind: 'text', key: 'title', label: 'Title' },
    {
      kind: 'items', key: 'scenes', noun: 'scene', create: { name: '', html: '', choices: [] },
      fields: [
        { kind: 'text', key: 'name', label: 'Who is speaking' },
        { kind: 'image', key: 'src' },
        { kind: 'rich', key: 'html', label: 'What they say, or what happens' },
        {
          kind: 'items', key: 'choices', label: 'What the learner can answer', noun: 'answer', min: 0, max: 4, create: { text: '', reply: '', next: '' },
          fields: [
            { kind: 'text', key: 'text', placeholder: 'Answer' },
            { kind: 'area', key: 'reply', rows: 2, placeholder: 'What happens when they choose it' },
            {
              kind: 'select', key: 'next', placeholder: 'What comes next',
              options: (_, b) => [['', 'Then: the next scene'], ['again', 'Then: try this scene again'], ['end', 'Then: the end'], ...(b.scenes || []).map((scene, i) => [scene.id, `Then: ${sceneName(scene, i)}`])]
            }
          ]
        }
      ]
    },
    { kind: 'rich', key: 'ending', label: 'Shown at the end' }
  ]
};

export const survey = {
  type: 'survey', label: 'Survey', icon: 'survey',
  variants: [['', 'Plain'], ['panel', 'In a panel']],
  create: () => ({ title: '', button: 'Send', thanks: '', questions: [{ id: id(), kind: 'text', text: '' }] }),
  fields: [
    { kind: 'text', key: 'title', label: 'Title' },
    {
      kind: 'items', key: 'questions', noun: 'question', create: { kind: 'text', text: '' },
      fields: [
        { kind: 'text', key: 'text', placeholder: 'Question' },
        { kind: 'select', key: 'kind', placeholder: 'How they answer', options: [['text', 'Answer in writing'], ['scale', 'Answer from 1 to 5'], ['choice', 'Choose one answer']] },
        { kind: 'text', key: 'low', placeholder: 'What 1 means: Not at all', when: (q) => q.kind === 'scale' },
        { kind: 'text', key: 'high', placeholder: 'What 5 means: Very much', when: (q) => q.kind === 'scale' },
        { kind: 'items', key: 'options', noun: 'choice', inline: true, create: { text: '' }, when: (q) => q.kind === 'choice', fields: [{ kind: 'text', key: 'text', placeholder: 'Choice' }] }
      ]
    },
    { kind: 'text', key: 'button', label: 'Button' },
    { kind: 'rich', key: 'thanks', label: 'Shown after sending', hint: 'Answers go to your LMS with the learner’s other results. The web page export doesn’t send them anywhere.' }
  ]
};

export const buttons = {
  type: 'buttons', label: 'Buttons', icon: 'button',
  variants: [['', 'Centered'], ['left', 'On the left'], ['stack', 'With text']],
  create: () => ({ items: [{ id: id(), label: 'Next lesson', go: 'next' }] }),
  fields: [{
    kind: 'items', key: 'items', noun: 'button', max: 6, create: { label: '', go: 'next' },
    fields: [
      { kind: 'text', key: 'label', placeholder: 'What the button says' },
      { kind: 'text', key: 'text', placeholder: 'Text beside it', when: (_, b) => b.variant === 'stack' },
      { kind: 'select', key: 'go', placeholder: 'What it does', options: [['next', 'Opens the next lesson'], ['lesson', 'Opens a lesson'], ['link', 'Opens a web page']] },
      { kind: 'select', key: 'lesson', placeholder: 'Lesson', when: (it) => it.go === 'lesson', options: (_, __, course) => course.lessons.map((l) => [l.id, l.title || 'Untitled']) },
      {
        kind: 'text', key: 'url', placeholder: 'https://', when: (it) => it.go === 'link',
        problem: (it) => it.url && !/^(https?:|mailto:)/i.test(it.url) && 'Start the address with https://'
      }
    ]
  }]
};

export const continueBlock = {
  type: 'continue', label: 'Continue', icon: 'down',
  create: () => ({ label: 'Continue', wait: false }),
  fields: [
    { kind: 'text', key: 'label', label: 'Button', hint: 'Everything below it in the lesson stays hidden until the learner presses it.' },
    { kind: 'toggle', key: 'wait', label: 'Wait until the activities above are finished' }
  ]
};
