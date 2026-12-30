import s from './StageNote.module.css';
import { ROLE_LABELS, joinNames } from '../format.js';

// Says what the project needs now, and repeats the note the last person left.
export default function StageNote({ project }) {
  const { stage, lastMove, can, team } = project;
  const doers = team.filter((t) => t.role === stage.role).map((t) => t.name);
  const mine = can.moves.length > 0;

  let text;
  if (stage.isFinal) text = can.export ? 'This course is finished. Download it for your LMS.' : 'This course is finished.';
  else if (mine) text = can.edit ? `“${stage.name}”: edit the course, then hand it on.` : `“${stage.name}”: go through the course, then approve it or ask for changes.`;
  else text = `Waiting for ${doers.length ? joinNames(doers) : `someone with the ${ROLE_LABELS[stage.role]} role`} at “${stage.name}”. You can read it and comment.`;

  return (
    <div className={s.bar}>
      <span>{text}</span>
      {lastMove?.message && !stage.isFinal && (
        <span className={`${s.note} ${lastMove.direction === 'back' ? s.changes : ''}`}><strong>{lastMove.by}:</strong> {lastMove.message}</span>
      )}
    </div>
  );
}
