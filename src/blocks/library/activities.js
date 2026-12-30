// Library: blocks the learner does something with.
const p = (text) => `<p>${text}</p>`;
const steps = (...rows) => rows.map(([title, body]) => ({ title, body: p(body) }));
const choices = (...texts) => texts.map((text, i) => ({ id: 'c' + (i + 1), text }));
const markers = () => [
  { x: 27, y: 42, title: 'First part', body: 'Say what it is and what it does.' },
  { x: 62, y: 50, title: 'Second part', body: 'Say why it matters.' },
  { x: 78, y: 25, title: 'Third part', body: 'Add a tip or a common mistake.' }
];

export const activities = [
  {
    id: 'interactive', name: 'Interactive', icon: 'interactive', entries: [
      ['Process', { type: 'process', steps: steps(['Clean the bed', 'Wipe it with alcohol and let it dry.'], ['Load the filament', 'Push until it comes out in an even line.'], ['Start the print', 'Stay for the first layer.']) }],
      ['Process with pictures beside', { type: 'process', variant: 'side', steps: steps(['Mark', 'Draw the cut line with a sharp pencil.'], ['Clamp', 'The wood shouldn’t move when you push it.'], ['Cut', 'Let the saw do the work.']) }],
      ['Accordion', { type: 'accordion', items: [{ title: 'What if it won’t stick?', body: p('Clean the bed, then lower the nozzle a little.') }, { title: 'What if it strings?', body: p('Lower the temperature by five degrees.') }, { title: 'What if it stops halfway?', body: p('Check that the spool can turn freely.') }] }],
      ['Accordion cards', { type: 'accordion', variant: 'cards', items: [{ title: 'Who can use this machine?', body: p('Anyone who has passed the induction.') }, { title: 'How do I book it?', body: p('Say where to book.') }, { title: 'Who do I ask for help?', body: p('Name a person.') }] }],
      ['Tabs', { type: 'tabs', tabs: [{ label: 'Wood', body: p('Cut slowly, and support both ends.') }, { label: 'Acrylic', body: p('Keep the film on until you have finished.') }, { label: 'Metal', body: p('Use cutting oil, and expect sharp edges.') }] }],
      ['Pill tabs', { type: 'tabs', variant: 'pills', tabs: [{ label: 'Kit', body: p('Say what comes with the kit.') }, { label: 'From scratch', body: p('Say what to buy or find.') }] }],
      ['Vertical tabs', { type: 'tabs', variant: 'vertical', tabs: [{ label: 'Design', body: p('Draw it before you build it.') }, { label: 'Build', body: p('Start with the part you’re least sure of.') }, { label: 'Test', body: p('Try to break it.') }] }],
      ['Flashcards', { type: 'flashcards', cards: [{ front: 'Kerf', back: 'The width of material a cut removes' }, { front: 'Infill', back: 'The pattern inside a 3D print' }, { front: 'Flux', back: 'Helps solder flow and stick' }] }],
      ['Large flashcards', { type: 'flashcards', variant: 'large', cards: [{ front: 'What do you check first?', back: 'That the power is off' }, { front: 'What do you do last?', back: 'Clear the bench' }] }],
      ['Bold flashcards', { type: 'flashcards', variant: 'bold', cards: [{ front: 'Volt', back: 'How hard the current is pushed' }, { front: 'Amp', back: 'How much current flows' }, { front: 'Ohm', back: 'How much it is held back' }] }],
      ['One flashcard at a time', { type: 'flashcards', variant: 'stack', cards: [{ front: 'Red wire', back: 'Usually power' }, { front: 'Black wire', back: 'Usually ground' }, { front: 'Any other colour', back: 'Check before you trust it' }] }],
      ['Labeled graphic', { type: 'labeled', src: '', markers: markers() }],
      ['Labeled graphic, plus markers', { type: 'labeled', variant: 'plus', src: '', markers: markers() }],
      ['Sorting activity', { type: 'sorting', title: 'Can it go in the laser cutter?', groups: [{ id: 'yes', name: 'Yes' }, { id: 'no', name: 'Never' }], items: [{ text: 'Plywood', group: 'yes' }, { text: 'PVC', group: 'no' }, { text: 'Cardboard', group: 'yes' }, { text: 'Polycarbonate', group: 'no' }] }],
      ['Scenario', {
        type: 'scenario', title: 'Smoke in the workshop', ending: p('You kept everyone safe. That is the whole job.'),
        scenes: [
          { id: 's1', name: 'Sam', html: p('There’s smoke coming from the laser cutter. What do I do?'), choices: [{ text: 'Press the stop button and keep the lid closed', reply: 'Good. The fire has no air to grow.', next: 's2' }, { text: 'Open the lid to look', reply: 'Air feeds the flame. Try again.', next: 'again' }] },
          { id: 's2', name: 'Sam', html: p('It has stopped smoking. Can I carry on?'), choices: [{ text: 'Not yet. Tell a mentor first', reply: 'Right. They will check the machine.', next: 'end' }, { text: 'Yes, on lower power', reply: 'You don’t know the cause yet.', next: 'again' }] }
        ]
      }],
      ['Buttons', { type: 'buttons', items: [{ label: 'Next lesson', go: 'next' }] }],
      ['Buttons with text', { type: 'buttons', variant: 'stack', items: [{ text: 'New to this?', label: 'Start here', go: 'next' }, { text: 'Want to read more?', label: 'Open the guide', go: 'link', url: '' }] }]
    ]
  },
  {
    id: 'check', name: 'Knowledge check', icon: 'quiz', entries: [
      ['One right answer', { type: 'quiz', kind: 'single', question: 'The first layer won’t stick. What do you try first?', choices: choices('Print faster', 'Clean the bed', 'Change the filament'), answer: 'c2', wrongText: 'Start with the quickest thing to check.' }],
      ['Several right answers', { type: 'quiz', kind: 'multi', question: 'What do you wear at the bench saw?', choices: choices('Safety glasses', 'Gloves', 'Ear protection', 'A loose jacket'), answer: 'c1', answers: ['c1', 'c3'], wrongText: 'Anything loose can be pulled in by the blade.' }],
      ['Type the answer', { type: 'quiz', kind: 'blank', question: 'What is the width of material a cut removes called?', accept: [{ text: 'Kerf' }, { text: 'The kerf' }] }],
      ['Match pairs', { type: 'quiz', kind: 'match', question: 'Match each part to its job.', pairs: [{ left: 'Resistor', right: 'Limits the current' }, { left: 'LED', right: 'Lights up' }, { left: 'Switch', right: 'Opens the circuit' }] }],
      ['True or false', { type: 'quiz', kind: 'single', variant: 'tiles', question: 'You can leave the laser cutter while it’s running.', choices: choices('True', 'False'), answer: 'c2' }],
      ['Lettered choices', { type: 'quiz', kind: 'single', variant: 'letters', question: 'Which grit do you sand with last?', choices: choices('80', '120', '240'), answer: 'c3' }]
    ]
  },
  {
    id: 'survey', name: 'Survey', icon: 'survey', entries: [
      ['Quick feedback', { type: 'survey', title: 'How was this lesson?', button: 'Send feedback', thanks: p('Thank you. We read every answer.'), questions: [{ kind: 'scale', text: 'How clear was it?', low: 'Confusing', high: 'Very clear' }, { kind: 'text', text: 'What would you change?' }] }],
      ['Rating', { type: 'survey', variant: 'panel', title: '', button: 'Send', thanks: '', questions: [{ kind: 'scale', text: 'How ready do you feel to try this yourself?', low: 'Not ready', high: 'Ready now' }] }],
      ['Poll', { type: 'survey', variant: 'panel', title: '', button: 'Send', thanks: '', questions: [{ kind: 'choice', text: 'What do you want to make first?', options: [{ text: 'Something useful' }, { text: 'A gift' }, { text: 'A spare part' }] }] }],
      ['Reflection', { type: 'survey', title: 'Think it over', button: 'Save my answer', thanks: p('Keep this in mind for your next build.'), questions: [{ kind: 'text', text: 'What went wrong on your last project, and what did it teach you?' }] }]
    ]
  },
  {
    id: 'chart', name: 'Chart', icon: 'chart', entries: [
      ['Bar chart', { type: 'chart', title: 'Hours used last month', unit: 'hours', rows: [{ label: '3D printers', value: 124 }, { label: 'Laser cutter', value: 86 }, { label: 'Wood shop', value: 47 }], caption: 'Example numbers. Replace them with your own.' }],
      ['Line chart', { type: 'chart', variant: 'line', title: 'Visitors each month', unit: '', rows: [['Jan', 42], ['Feb', 51], ['Mar', 48], ['Apr', 70], ['May', 86]].map(([label, value]) => ({ label, value })), caption: 'Example numbers. Replace them with your own.' }],
      ['Pie chart', { type: 'chart', variant: 'pie', title: 'What people came to make', unit: '%', rows: [{ label: 'Repairs', value: 45 }, { label: 'Gifts', value: 30 }, { label: 'School projects', value: 25 }], caption: 'Example numbers. Replace them with your own.' }]
    ]
  }
];
