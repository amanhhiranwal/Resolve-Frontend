// Library: arrangements for a particular purpose. Some add several blocks at once.
const p = (text) => `<p>${text}</p>`;
const ul = (...items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const heading = (text) => ({ type: 'heading', text, level: 2 });

export const readyMade = [
  {
    id: 'introductions', name: 'Introductions', icon: 'book', entries: [
      ['Lesson introduction', { type: 'intro', title: 'Before you start', html: p('Say in two sentences what this lesson covers and who it is for.'), level: 1, minutes: 10, pointsTitle: 'You will learn to', points: [{ text: 'Set up the machine safely' }, { text: 'Run a test piece' }, { text: 'Fix the two most common faults' }] }],
      ['Introduction, side by side', { type: 'intro', variant: 'split', title: 'What you will make', html: p('Describe the finished piece, and why it’s a good first project.'), level: 0, minutes: 45, pointsTitle: 'You will need', points: [{ text: 'One sheet of 3 mm plywood' }, { text: 'Wood glue' }, { text: 'Fine sandpaper' }] }],
      ['Meet your mentor', [{ type: 'image', src: '', variant: 'side', html: '<h3>Hello, I’m …</h3><p>Say who you are, what you make, and how learners can reach you.</p>' }, { type: 'text', variant: 'statement-lines', html: p('Ask early. There are no silly questions at a bench.') }]]
    ]
  },
  {
    id: 'comparisons', name: 'Comparisons', icon: 'compare', entries: [
      ['Do and don’t', { type: 'compare', cols: [{ title: 'Do', tone: 'green', html: ul('Clamp the work', 'Keep both hands behind the blade') }, { title: 'Don’t', tone: 'red', html: ul('Reach over the blade', 'Force the cut') }] }],
      ['Before and after', { type: 'compare', variant: 'arrow', cols: [{ title: 'Before', tone: 'plain', html: p('Say how it looks or works now.') }, { title: 'After', tone: 'accent', html: p('Say what is different when it’s done.') }] }],
      ['Three options', { type: 'compare', variant: 'lines', cols: [{ title: 'Glue', tone: 'accent', html: p('Clean and strong, but slow to dry.') }, { title: 'Screws', tone: 'black', html: p('Quick, and you can undo them.') }, { title: 'Joints', tone: 'green', html: p('The strongest, and the slowest to cut.') }] }],
      ['Filled columns', { type: 'compare', variant: 'filled', cols: [{ title: 'Good for', tone: 'accent', html: ul('Prototypes', 'Odd shapes') }, { title: 'Not for', tone: 'black', html: ul('Large, flat panels', 'Parts that get hot') }] }]
    ]
  },
  {
    id: 'conversations', name: 'Conversations', icon: 'chat', entries: [
      ['Conversation', { type: 'chat', messages: [{ side: 'left', name: 'Asha', html: p('My solder joints keep breaking.') }, { side: 'right', name: 'Leo', html: p('Do they look dull or shiny?') }, { side: 'left', name: 'Asha', html: p('Dull.') }, { side: 'right', name: 'Leo', html: p('Then heat the pad as well as the wire, and try again.') }] }],
      ['Questions and answers', { type: 'chat', variant: 'qa', messages: [{ side: 'left', html: p('Do I need to know how to code?') }, { side: 'right', html: p('No. You start from an example and change one number at a time.') }, { side: 'left', html: p('What if I break it?') }, { side: 'right', html: p('Boards are cheap. Tell us, and we’ll find out why.') }] }]
    ]
  },
  {
    id: 'concepts', name: 'Core concepts', icon: 'bulb', entries: [
      ['Three ideas', { type: 'cards', variant: 'boxes', items: [{ title: 'Heat', html: p('Warm both sides of the joint.') }, { title: 'Feed', html: p('Touch solder to the joint, not the iron.') }, { title: 'Wait', html: p('Hold still until it sets.') }] }],
      ['Numbered ideas', { type: 'cards', variant: 'numbers', items: [{ title: 'Plan', html: p('Sketch it, and write down the sizes.') }, { title: 'Test', html: p('Make the riskiest part first.') }, { title: 'Improve', html: p('Change one thing at a time.') }] }],
      ['Ideas with pictures', { type: 'cards', items: [{ title: 'First idea', html: p('Explain it in a sentence.') }, { title: 'Second idea', html: p('Explain it in a sentence.') }, { title: 'Third idea', html: p('Explain it in a sentence.') }] }],
      ['Explain and check', [{ type: 'text', html: '<h3>Name the idea</h3><p>Explain it in one short paragraph, with an example from the workshop.</p>' }, { type: 'text', variant: 'statement-left', html: p('Repeat the idea in one line, with <b>the words that matter</b> in bold.') }, { type: 'quiz', kind: 'single', question: 'Ask something they can only answer if they understood it.', choices: [{ id: 'a', text: 'A common misunderstanding' }, { id: 'b', text: 'The right answer' }, { id: 'c', text: 'Something half right' }], answer: 'b' }]]
    ]
  },
  {
    id: 'diagrams', name: 'Diagrams', icon: 'diagram', entries: [
      ['Arrows', { type: 'diagram', items: [{ title: 'Sketch', text: 'On paper' }, { title: 'Model', text: 'On screen' }, { title: 'Make', text: 'On the machine' }] }],
      ['Stairs', { type: 'diagram', variant: 'stairs', items: [{ title: 'Watch', text: 'See it done' }, { title: 'Try', text: 'With help' }, { title: 'Do', text: 'On your own' }, { title: 'Teach', text: 'Show someone' }] }],
      ['Pyramid', { type: 'diagram', variant: 'pyramid', items: [{ title: 'Teach' }, { title: 'Make' }, { title: 'Practise' }, { title: 'Stay safe' }] }],
      ['Milestones', { type: 'diagram', variant: 'milestones', items: [{ title: 'Week 1', text: 'Induction' }, { title: 'Week 2', text: 'First print' }, { title: 'Week 4', text: 'Own design' }, { title: 'Week 6', text: 'Show and tell' }] }],
      ['Four corners', { type: 'diagram', variant: 'plot', top: 'Strong', bottom: 'Weak', left: 'Cheap', right: 'Expensive', items: [{ title: 'Cardboard', x: 14, y: 16 }, { title: 'Plywood', x: 36, y: 62 }, { title: 'Acrylic', x: 58, y: 40 }, { title: 'Aluminium', x: 84, y: 86 }] }]
    ]
  },
  {
    id: 'organization', name: 'Organising', icon: 'section', entries: [
      ['Course progress', { type: 'callout', variant: 'progress', label: 'Your progress', html: p('Well done so far. Take a break if you need one.') }],
      ['Summary', [heading('What you learned'), { type: 'list', variant: 'check', items: [{ html: p('First thing to remember') }, { html: p('Second thing to remember') }, { html: p('Third thing to remember') }] }]],
      ['Agenda', { type: 'timeline', variant: 'dots', steps: [{ title: '10:00', body: p('Welcome and safety') }, { title: '10:30', body: p('Demonstration') }, { title: '11:00', body: p('Your turn') }] }],
      ['Steps', { type: 'timeline', steps: [{ title: 'Prepare', body: p('Get what you need.') }, { title: 'Make', body: p('Work through it in order.') }, { title: 'Check', body: p('Compare it with the drawing.') }] }],
      ['What next', [heading('Where to go from here'), { type: 'buttons', variant: 'stack', items: [{ text: 'Carry on while it’s fresh.', label: 'Next lesson', go: 'next' }] }]]
    ]
  },
  {
    id: 'people', name: 'People', icon: 'people', entries: [
      ['Team', { type: 'cards', variant: 'people', items: [{ title: 'Name', sub: 'Runs the wood shop', html: p('Ask about joints and finishes.') }, { title: 'Name', sub: 'Looks after the printers', html: p('Ask about settings.') }, { title: 'Name', sub: 'Teaches electronics', html: p('Ask about boards.') }] }],
      ['People in rows', { type: 'cards', variant: 'rows', items: [{ title: 'The beginner', sub: 'Has never used a power tool', html: p('Needs to see it done first, and a safe place to make mistakes.') }, { title: 'The hobbyist', sub: 'Makes things at home', html: p('Wants to skip ahead to the machines they don’t own.') }] }]
    ]
  },
  {
    id: 'testimonials', name: 'Testimonials', icon: 'star', entries: [
      ['What learners say', { type: 'cards', variant: 'quotes', items: [{ title: 'Name', sub: 'What they made', html: p('Add a real quote from a learner.') }, { title: 'Name', sub: 'What they made', html: p('Add a real quote from a learner.') }] }],
      ['One story', [{ type: 'quote', variant: 'photo', html: p('Add a real quote from a learner.'), name: 'Name', role: 'What they made' }, { type: 'text', html: p('Tell their story in a few sentences: where they started, what was hard, and what they can do now.') }]]
    ]
  },
  {
    id: 'prompts', name: 'Prompts', icon: 'prompt', entries: [
      ['Tip from a person', { type: 'callout', variant: 'speaker', name: 'Your mentor', label: 'Try this', html: p('Do one test cut on scrap before you touch the good piece.') }],
      ['Try it yourself', [{ type: 'callout', variant: 'filled', label: 'Your turn', html: p('Say exactly what to make, and how long to spend on it.') }, { type: 'list', variant: 'check', items: [{ html: p('I made the test piece.') }, { html: p('I measured it.') }, { html: p('I wrote down what to change.') }] }, { type: 'continue', label: 'I’ve done it', wait: true }]],
      ['Pause and think', { type: 'survey', variant: 'panel', title: '', button: 'Save my answer', thanks: '', questions: [{ kind: 'text', text: 'What could go wrong here, and how would you notice?' }] }]
    ]
  },
  {
    id: 'audio-guides', name: 'Audio guides', icon: 'audio', entries: [
      ['Listen while you work', [heading('Listen while you work'), { type: 'audio', src: '', title: 'Press play, then follow along at the bench', html: '' }, { type: 'list', variant: 'numbered', items: [{ html: p('First thing to do') }, { html: p('Second thing to do') }, { html: p('Third thing to do') }] }]],
      ['Hear from an expert', [{ type: 'audio', variant: 'speaker', src: '', name: 'Their name', role: 'What they do', html: p('Write what they say, for people who can’t listen.') }, { type: 'survey', variant: 'panel', title: '', button: 'Save my answer', thanks: '', questions: [{ kind: 'text', text: 'What surprised you?' }] }]]
    ]
  },
  {
    id: 'mixed', name: 'Mixed media', icon: 'mixed', entries: [
      ['Watch, then answer', [{ type: 'video', src: '', caption: '' }, { type: 'quiz', kind: 'single', question: 'Ask about something shown in the video.', choices: [{ id: 'a', text: 'The right answer' }, { id: 'b', text: 'A believable wrong answer' }], answer: 'a' }]],
      ['Picture, steps and file', [{ type: 'image', src: '', variant: 'wide' }, { type: 'list', variant: 'numbered', items: [{ html: p('First step') }, { html: p('Second step') }, { html: p('Third step') }] }, { type: 'attachment', src: '', title: 'Drawing with sizes', note: '' }]],
      ['Look closer', [{ type: 'labeled', src: '', markers: [{ x: 30, y: 45, title: 'Look here', body: 'Say what to notice.' }, { x: 70, y: 35, title: 'And here', body: 'Say why it matters.' }] }, { type: 'text', html: p('Sum up what the learner should have noticed.') }]]
    ]
  }
];
