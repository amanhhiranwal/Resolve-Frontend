import s from './ReviewView.module.css';
import Button, { IconButton } from '../components/ui/Button.jsx';
import DownloadMenu from './DownloadMenu.jsx';
import MoveButtons from './MoveButtons.jsx';
import StageNote from './StageNote.jsx';

// The course exactly as learners get it, for people who are checking it or just looking.
export default function ReviewView({ project, onExit, onOpenPanel }) {
  const address = '/preview/' + project.id;
  return (
    <div className={s.wrap}>
      <header className={s.bar}>
        <IconButton icon="back" label="Back" onClick={onExit} />
        <h1 className={s.name}>{project.name}</h1>
        <div className={s.spacer} />
        <Button variant="ghost" onClick={() => window.open(address, '_blank', 'noopener')}>Open in a new tab</Button>
        <Button variant="ghost" onClick={onOpenPanel}>Team and history</Button>
        {project.can.export && <DownloadMenu project={project} />}
        <MoveButtons project={project} />
      </header>
      <StageNote project={project} />
      <iframe className={s.frame} title="Course preview" src={address} />
    </div>
  );
}
