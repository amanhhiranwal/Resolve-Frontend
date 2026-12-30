import { useCallback, useEffect, useRef, useState } from 'react';
import { getProject } from '../api.js';
import { CourseProvider } from '../state/CourseContext.jsx';
import Button from '../components/ui/Button.jsx';
import { leaveProject } from '../router.jsx';
import ContentDesk from './ContentDesk.jsx';
import Editor from './Editor.jsx';
import ReviewView from './ReviewView.jsx';
import ProjectPanel from './ProjectPanel.jsx';

// One open project: for the person whose turn it is to edit, the editor (or for an SME, a simple
// screen to add texts and files); for everyone else a read-only view. Team, history and comments open beside either.
export default function ProjectWorkspace({ projectId, role }) {
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);
  const [fullEditor, setFullEditor] = useState(false); // an SME starts on the simple screen

  const reload = useCallback(
    () => getProject(projectId).then(setProject).catch((err) => setError(err.message)), [projectId]);
  // Again when the person's role changes, for what the new role may do. An open editor decides
  // that for itself, because it may hold unsaved work.
  const isEditing = useRef(false);
  isEditing.current = !!project?.can.edit;
  useEffect(() => { if (!isEditing.current) reload(); }, [reload, role]);

  useEffect(() => {
    if (!project) return;
    document.title = project.name;
    return () => { document.title = 'Makerspace Masters course studio'; };
  }, [project]);

  if (error) return <div className="rl-loading"><div>{error}</div><Button onClick={leaveProject}>Go back</Button></div>;
  if (!project) return <div className="rl-loading">Loading…</div>;

  const shared = { project, onExit: leaveProject, onOpenPanel: () => setPanelOpen(true), onReload: reload };
  return (
    <>
      {project.can.edit
        ? <CourseProvider projectId={projectId} moduleColor={project.moduleColor}>
          {role === 'SME' && !fullEditor
            ? <ContentDesk {...shared} role={role} onOpenFull={() => setFullEditor(true)} />
            : <Editor {...shared} role={role} onExit={fullEditor ? () => setFullEditor(false) : leaveProject} />}
        </CourseProvider>
        : <ReviewView {...shared} />}
      {panelOpen && <ProjectPanel project={project} onChange={setProject} onClose={() => setPanelOpen(false)} />}
    </>
  );
}
