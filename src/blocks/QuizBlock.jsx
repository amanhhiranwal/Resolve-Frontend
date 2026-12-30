import { useEffect } from 'react';
import s from './blocks.module.css';
import { Field, Select, TextArea, TextInput } from '../components/ui/Field.jsx';
import { IconButton } from '../components/ui/Button.jsx';
import SortableList from '../components/SortableList.jsx';
import Fields from './fields/Fields.jsx';
import { uid } from '../state/courseReducer';

const newChoice = (text = '') => ({ id: uid('ch'), text });

// What a question needs when it is switched to another kind. What was already written for
// the old kind stays in the block, so switching back loses nothing.
const KINDS = {
  single: { name: 'One right answer', start: (b) => (b.choices?.length ? {} : twoChoices()) },
  multi: { name: 'Several right answers', start: (b) => ({ ...(b.choices?.length ? {} : twoChoices()), answers: b.answers || [b.answer].filter(Boolean) }) },
  blank: { name: 'Type the answer', start: (b) => (b.accept ? {} : { accept: [newChoice()] }) },
  match: { name: 'Match pairs', start: (b) => (b.pairs ? {} : { pairs: [1, 2, 3].map(() => ({ id: uid('p'), left: '', right: '' })) }) }
};
function twoChoices() {
  const [a, b] = [newChoice(), newChoice()];
  return { choices: [a, b], answer: a.id };
}

const ACCEPTED = [{
  kind: 'items', key: 'accept', label: 'Accepted answers', noun: 'answer', inline: true, create: { text: '' },
  hint: 'Capital letters and extra spaces don’t matter. Add other spellings you would accept.',
  fields: [{ kind: 'text', key: 'text', placeholder: 'Answer' }]
}];
const PAIRS = [{
  kind: 'items', key: 'pairs', label: 'Pairs', noun: 'pair', inline: true, min: 2, max: 8, create: { left: '', right: '' },
  hint: 'Learners see the right-hand side mixed up.',
  fields: [{ kind: 'text', key: 'left', placeholder: 'This' }, { kind: 'text', key: 'right', placeholder: 'goes with this' }]
}];
const PICTURE = [{ kind: 'image', key: 'src', alt: 'alt', label: 'Picture' }];

// The oldest courses stored { choices: string[], answer: index }.
function useUpgradedChoices(block, onChange) {
  const isOld = typeof block.choices?.[0] === 'string';
  useEffect(() => {
    if (!isOld) return;
    const choices = block.choices.map(newChoice);
    onChange({ choices, answer: (choices[block.answer] || choices[0]).id });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOld]);
  return isOld ? [] : block.choices || [];
}

function Choices({ block, onChange }) {
  const choices = useUpgradedChoices(block, onChange);
  const isMulti = block.kind === 'multi';
  const answers = isMulti ? block.answers || [] : [block.answer];

  const mark = (id) => {
    if (!isMulti) return onChange({ answer: id });
    onChange({ answers: answers.includes(id) ? answers.filter((a) => a !== id) : [...answers, id] });
  };
  const remove = (id) => {
    const left = choices.filter((c) => c.id !== id);
    onChange({
      choices: left,
      ...(block.answer === id && { answer: left[0].id }),
      ...(block.answers && { answers: block.answers.filter((a) => a !== id) })
    });
  };

  return (
    <Field group label="Choices" hint={isMulti ? 'Tick every right answer.' : 'Mark the right answer with the green dot.'}>
      <div className={s.stack}>
        <SortableList items={choices} onReorder={(next) => onChange({ choices: next })}>
          {(choice, i) => (
            <div className={s.choice}>
              <input type={isMulti ? 'checkbox' : 'radio'} name={'answer-' + block.id} className={`${s.radio} ${isMulti ? s.tick : ''}`}
                checked={answers.includes(choice.id)} onChange={() => mark(choice.id)} aria-label={`Choice ${i + 1} is right`} title="Mark as a right answer" />
              <TextInput value={choice.text} placeholder="Choice" aria-label={`Choice ${i + 1}`}
                onChange={(e) => onChange({ choices: choices.map((c) => (c.id === choice.id ? { ...c, text: e.target.value } : c)) })} />
              {choices.length > 2 && <IconButton icon="trash" type="button" label={`Remove choice ${i + 1}`} onClick={() => remove(choice.id)} />}
            </div>
          )}
        </SortableList>
        <button type="button" className={s.addRow} onClick={() => onChange({ choices: [...choices, newChoice()] })}>Add choice</button>
      </div>
    </Field>
  );
}

export default {
  type: 'quiz', label: 'Question', icon: 'quiz',
  variants: [['', 'List'], ['letters', 'Lettered'], ['tiles', 'Tiles']],
  create: () => ({ kind: 'single', question: '', ...twoChoices() }),
  Editor: function QuizEditor({ block, onChange }) {
    const kind = block.kind || 'single';
    return (
      <>
        <Field label="Question"><TextInput value={block.question || ''} onChange={(e) => onChange({ question: e.target.value })} /></Field>
        <Field label="Kind of question">
          <Select value={kind} onChange={(e) => onChange({ kind: e.target.value, ...KINDS[e.target.value].start(block) })}>
            {Object.entries(KINDS).map(([id, { name }]) => <option key={id} value={id}>{name}</option>)}
          </Select>
        </Field>
        {kind === 'blank' && <Fields fields={ACCEPTED} value={block} onChange={onChange} />}
        {kind === 'match' && <Fields fields={PAIRS} value={block} onChange={onChange} />}
        {(kind === 'single' || kind === 'multi') && <Choices block={block} onChange={onChange} />}
        <Field label="Shown when they are right">
          <TextArea rows={2} placeholder="Correct." value={block.rightText || ''} onChange={(e) => onChange({ rightText: e.target.value })} />
        </Field>
        <Field label="Shown when they are wrong" hint="A hint helps more than the answer: they can try again.">
          <TextArea rows={2} placeholder="Not quite. Try again." value={block.wrongText || ''} onChange={(e) => onChange({ wrongText: e.target.value })} />
        </Field>
        <Fields fields={PICTURE} value={block} onChange={onChange} />
      </>
    );
  }
};
