// Library: single blocks. An entry is a name and the block it adds.
const p = (text) => `<p>${text}</p>`;
const BESIDE = '<h3>What you’re looking at</h3><p>Say what the learner should notice in the picture, and why it matters.</p>';

export const basics = [
  {
    id: 'text', name: 'Text', icon: 'text', entries: [
      ['Paragraph', { type: 'text', html: p('Start with the one idea this section needs to get across. Use everyday words, and speak directly to the learner.') }],
      ['Heading and paragraph', { type: 'text', html: '<h3>Why this matters</h3>' + p('Connect the topic to something the learner does at the bench, then say what will be easier once they know it.') }],
      ['Two columns', { type: 'text', variant: 'columns', html: '<h3>By hand</h3>' + p('Slower to start, but you can change your mind halfway.') + '<h3>By machine</h3>' + p('Slower to set up, but every copy comes out the same.') }],
      ['Section heading', { type: 'heading', text: 'Get to know the machine', level: 2 }],
      ['Page title', { type: 'heading', text: 'Your first print', level: 1 }],
      ['Underlined heading', { type: 'heading', text: 'What you need', level: 2, variant: 'underline' }],
      ['Centered heading', { type: 'heading', text: 'Let’s make something', level: 1, variant: 'center' }],
      ['Banner heading', { type: 'heading', text: 'Part one: set up', level: 2, variant: 'banner' }],
      ['Table', { type: 'table', header: true, rows: [['Material', 'Good for', 'Watch out for'], ['PLA', 'First prints and models', 'Softens in a hot car'], ['PETG', 'Parts that take a knock', 'Strings between parts'], ['TPU', 'Grips and feet', 'Print it slowly']] }],
      ['Table with a grid', { type: 'table', header: true, rowHeads: true, variant: 'grid', rows: [['', 'Monday', 'Wednesday', 'Friday'], ['Morning', 'Open bench', 'Laser', 'Open bench'], ['Afternoon', '3D printing', 'Electronics', 'Wood shop']] }],
      ['Table with a filled heading', { type: 'table', header: true, variant: 'filled', rows: [['Setting', 'Start with'], ['Layer height', '0.2 mm'], ['Infill', '15%'], ['Walls', '3']] }],
      ['Code', { type: 'code', lang: 'Arduino', code: 'void setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  delay(500);\n  digitalWrite(LED_BUILTIN, LOW);\n  delay(500);\n}', caption: 'Blinks the light on the board once a second.' }],
      ['Code on black', { type: 'code', variant: 'dark', lang: 'G-code', code: 'G28 ; go to the start corner\nG1 Z5 F300 ; lift the nozzle\nM104 S200 ; start heating' }]
    ]
  },
  {
    id: 'statement', name: 'Statement', icon: 'statement', entries: [
      ['Large statement', { type: 'text', variant: 'statement', html: p('Measure twice, cut once.') }],
      ['Between lines', { type: 'text', variant: 'statement-lines', html: p('If you’re not sure it’s safe, it isn’t yet.') }],
      ['In a box', { type: 'text', variant: 'statement-box', html: p('A failed print is a test that told you something.') }],
      ['With a highlight', { type: 'text', variant: 'statement-left', html: p('Leave the bench <b>ready for the next person</b>.') }],
      ['Note', { type: 'text', variant: 'note', html: p('<b>Good to know</b>') + p('Add a tip, a warning or an exception here.') }],
      ['Callout', { type: 'callout', label: 'Before you switch it on', html: p('Tie back long hair, and take off scarves and lanyards.') }],
      ['Filled callout', { type: 'callout', variant: 'filled', label: 'Remember', html: p('The nozzle stays hot for ten minutes after a print ends.') }]
    ]
  },
  {
    id: 'quote', name: 'Quote', icon: 'quote', entries: [
      ['Simple quote', { type: 'quote', html: p('Add a short quote from a learner, a mentor or an expert.'), name: 'Their name', role: 'What they do' }],
      ['Centered quote', { type: 'quote', variant: 'center', html: p('Add a line that sums up why this skill is worth learning.'), name: 'Their name', role: 'What they do' }],
      ['Quote in a box', { type: 'quote', variant: 'box', html: p('Add what someone wishes they had known at the start.'), name: 'Their name', role: 'What they do' }],
      ['Quote with a large photo', { type: 'quote', variant: 'photo', html: p('Add a quote that shows the person behind the work.'), name: 'Their name', role: 'What they do' }]
    ]
  },
  {
    id: 'list', name: 'List', icon: 'bullets', entries: [
      ['Bulleted list', { type: 'list', items: [p('Safety glasses'), p('A steel ruler'), p('A sharp pencil')].map((html) => ({ html })) }],
      ['Numbered list', { type: 'list', variant: 'numbered', items: [p('Clean the bed.'), p('Load the filament.'), p('Print the test square.')].map((html) => ({ html })) }],
      ['Checklist', { type: 'list', variant: 'check', items: [p('The fan is on.'), p('The lid is closed.'), p('I know where the stop button is.')].map((html) => ({ html })) }]
    ]
  },
  {
    id: 'image', name: 'Image', icon: 'image', entries: [
      ['Image with a caption', { type: 'image', src: '', alt: '', caption: '' }, { caption: 'Add a caption' }],
      ['Wide image', { type: 'image', src: '', variant: 'wide' }],
      ['Edge to edge', { type: 'image', src: '', variant: 'full' }],
      ['Image left, text right', { type: 'image', src: '', variant: 'side', html: BESIDE }],
      ['Text left, image right', { type: 'image', src: '', variant: 'side-right', html: BESIDE }],
      ['Text on the image', { type: 'image', src: '', variant: 'overlay', html: p('<b>Set the scene</b>') + p('One or two sentences over the picture.') }]
    ]
  },
  {
    id: 'gallery', name: 'Gallery', icon: 'gallery', entries: [
      ['One picture at a time', { type: 'gallery', items: pictures(4) }],
      ['Two columns', { type: 'gallery', variant: 'two', items: pictures(4) }],
      ['Three columns', { type: 'gallery', variant: 'three', items: pictures(6) }],
      ['Four columns', { type: 'gallery', variant: 'four', items: pictures(8) }]
    ]
  },
  {
    id: 'media', name: 'Video, audio and files', icon: 'media', entries: [
      ['Video with a caption', { type: 'video', src: '', caption: '' }, { caption: 'Add a caption' }],
      ['Wide video', { type: 'video', src: '', variant: 'wide' }],
      ['Video left, text right', { type: 'video', src: '', variant: 'side', html: '<h3>Watch first</h3>' + p('Tell the learner what to look out for before they press play.') }],
      ['Video from another site', { type: 'embed', url: '', title: '', caption: '' }, { title: 'A video, a 3D model or a form' }],
      ['Audio', { type: 'audio', src: '', title: 'Listen: what a good cut sounds like', html: '' }],
      ['Audio from a person', { type: 'audio', variant: 'speaker', src: '', name: 'Their name', role: 'What they do', html: p('Write what they say, for people who can’t listen.') }],
      ['File to download', { type: 'attachment', src: '', title: 'Bench safety card', note: '' }, { note: 'PDF, one page' }]
    ]
  },
  {
    id: 'divider', name: 'Divider', icon: 'divider', entries: [
      ['Line', { type: 'divider' }],
      ['Dots', { type: 'divider', variant: 'dots' }],
      ['Numbered divider', { type: 'divider', variant: 'number', label: '1' }],
      ['Blank space', { type: 'divider', variant: 'spacer' }],
      ['Continue button', { type: 'continue', label: 'Continue', wait: false }],
      ['Continue after the activities', { type: 'continue', label: 'I’m ready for the next part', wait: true }]
    ]
  }
];

function pictures(count) {
  return Array.from({ length: count }, () => ({ src: '', alt: '', caption: '' }));
}
