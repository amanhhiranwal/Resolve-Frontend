import { useCallback, useEffect, useMemo, useState } from 'react';
import s from './Courses.module.css';
import {
  createModule, createSubmodule, deleteModule, deleteProject, deleteSubmodule, getProject, getTree, renameSubmodule, updateModule
} from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ACCENTS, brand } from '../colors.js';
import Button, { IconButton } from '../components/ui/Button.jsx';
import Cover from '../components/ui/Cover.jsx';
import Icon from '../components/ui/Icon.jsx';
import Meter from '../components/ui/Meter.jsx';
import Status from '../components/ui/Status.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import ConfirmModal from '../dialogs/ConfirmModal.jsx';
import NameModal from '../dialogs/NameModal.jsx';
import ProjectModal from '../dialogs/ProjectModal.jsx';
import { count, formatDay } from '../format.js';
import { Link, navigate } from '../router.jsx';

const YOURS = 'yours'; // the filter choice for projects waiting for the signed-in person

// Keeps the projects that match, and only the modules and sub-modules that still hold one.
function filterModules(modules, matches) {
  return modules
    .map((m) => ({
      ...m,
      projects: m.projects.filter(matches),
      submodules: m.submodules.map((sm) => ({ ...sm, projects: sm.projects.filter(matches) })).filter((sm) => sm.projects.length)
    }))
    .filter((m) => m.projects.length || m.submodules.length);
}

function ProjectCard({ project: p, module, onEdit, onDelete }) {
  return (
    <article className={s.project}>
      <Link to={'/projects/' + p.id} className={s.open}>
        <Cover className={s.cover} seed={p.id} color={p.accent || module.color} />
        <span className={s.pName}>{p.name}</span>
      </Link>
      <div className={s.pMeta}>
        <Status stage={p.stage} />
        <span className={s.tools}>
          {p.can.manage && <IconButton icon="pencil" label={`Edit details of ${p.name}`} onClick={() => onEdit(p)} />}
          {p.can.delete && <IconButton icon="trash" variant="danger" label={`Delete ${p.name}`} onClick={() => onDelete(p)} />}
        </span>
      </div>
      <Meter percent={p.percent} label={`Progress of ${p.name}`} />
      {p.dueDate && !p.stage.isFinal && <span className={s.due}>Due {formatDay(p.dueDate)}</span>}
    </article>
  );
}

// Every module, sub-module and project the person can see.
export default function Courses() {
  const { user } = useAuth();
  const toast = useToast();
  const [tree, setTree] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [stageId, setStageId] = useState('');
  const [dialog, setDialog] = useState(null); // the open dialog, as an element
  const closeDialog = () => setDialog(null);

  const reload = useCallback(() => getTree().then(setTree).catch((err) => setError(err.message)), []);
  useEffect(() => { reload(); }, [reload]);

  const filtering = !!search.trim() || !!stageId;
  const modules = useMemo(() => {
    if (!tree || !filtering) return tree?.modules || [];
    const words = search.trim().toLowerCase();
    return filterModules(tree.modules, (p) => p.name.toLowerCase().includes(words)
      && (!stageId || p.stage.id === stageId || (stageId === YOURS && p.stage.role === user.role && !p.stage.isFinal)));
  }, [tree, filtering, search, stageId, user.role]);

  if (error && !tree) return <main className="rl-page"><div className="rl-error" role="alert">{error}</div></main>;
  if (!tree) return <div className="rl-loading">Loading…</div>;
  const { can } = tree;

  // --- dialogs ---------------------------------------------------------------
  const nameDialog = (props, save) =>
    setDialog(<NameModal {...props} onClose={closeDialog} onSave={(value) => save(value).then(reload)} />);
  const deleteDialog = (title, message, remove, name) =>
    setDialog(<ConfirmModal title={title} message={message} onClose={closeDialog}
      onConfirm={() => remove().then(reload).then(() => toast(`Deleted “${name}”.`))} />);

  const addModule = () => nameDialog({ title: 'New module', color: ACCENTS[0].hex, submitLabel: 'Create module' }, createModule);
  const editModule = (m) => nameDialog({ title: 'Edit module', name: m.name, color: m.color || '' }, (value) => updateModule(m.id, value));
  const addSub = (m) => nameDialog({ title: `New sub-module in ${m.name}`, submitLabel: 'Create sub-module' }, (name) => createSubmodule(m.id, name));
  const editSub = (sm) => nameDialog({ title: 'Rename sub-module', name: sm.name }, (name) => renameSubmodule(sm.id, name));

  const addProject = (m, sm) => setDialog(
    <ProjectModal modules={tree.modules} moduleId={m.id} submoduleId={sm?.id} onClose={closeDialog}
      onSaved={(p) => navigate('/projects/' + p.id)} />);
  const editProject = async (p) => {
    try {
      const project = await getProject(p.id);
      setDialog(<ProjectModal modules={tree.modules} project={project} onClose={closeDialog} onSaved={reload} />);
    } catch (err) {
      toast(err.message, { error: true });
    }
  };

  const removeProject = (p) => deleteDialog('Delete project',
    `“${p.name}”, its course and its history will be deleted for everyone. This can’t be undone.`, () => deleteProject(p.id), p.name);
  const removeSub = (m, sm) => deleteDialog('Delete sub-module',
    sm.projects.length ? `Its ${count(sm.projects.length, 'project')} will be kept and moved directly under “${m.name}”.` : `“${sm.name}” is empty.`,
    () => deleteSubmodule(sm.id), sm.name);
  const removeModule = (m) => {
    const total = m.projects.length + m.submodules.reduce((n, sm) => n + sm.projects.length, 0);
    deleteDialog('Delete module', total
      ? `“${m.name}” and everything in it will be deleted for everyone, including ${count(total, 'project')} and their courses. This can’t be undone.`
      : `“${m.name}” has no projects in it.`, () => deleteModule(m.id), m.name);
  };

  // --- page ------------------------------------------------------------------
  const projectGrid = (projects, m, sm) => (
    <div className={s.projects}>
      {projects.map((p) => <ProjectCard key={p.id} project={p} module={m} onEdit={editProject} onDelete={removeProject} />)}
      {can.manage && !filtering && (
        <button type="button" className={s.newProject} onClick={() => addProject(m, sm)}><span><Icon name="plus" size={28} /></span>New project</button>
      )}
    </div>
  );

  return (
    <main className="rl-page">
      <div className="rl-page-head">
        <h1>Courses</h1>
        <div className={s.filters}>
          <input type="search" className="rl-field" aria-label="Search projects" placeholder="Search projects" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="rl-field" aria-label="Show projects at" value={stageId} onChange={(e) => setStageId(e.target.value)}>
            <option value="">At any step</option>
            {user.role !== 'superAdmin' && <option value={YOURS}>Waiting for my role</option>}
            {tree.stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
          </select>
          {can.manage && <Button variant="primary" onClick={addModule}>New module</Button>}
        </div>
      </div>
      {error && <div className="rl-error" role="alert">{error}</div>}

      {!modules.length && (
        <p className={s.empty}>
          {filtering ? <>No projects match. <button type="button" onClick={() => { setSearch(''); setStageId(''); }}>Show all projects</button></>
            : can.manage ? 'No modules yet. Create your first module, then add projects to it.'
              : 'You’re not on any projects yet. Ask an ID/CC or a Super Admin to add you.'}
        </p>
      )}

      {modules.map((m) => (
        <section key={m.id} className={s.module}>
          <div className={s.moduleHead}>
            {m.color && <span className={s.dot} style={{ background: brand(m.color) }} />}
            <h2 className={s.moduleName}>{m.name}</h2>
            {can.manage && <IconButton icon="pencil" label={`Edit ${m.name}`} onClick={() => editModule(m)} />}
            {can.delete && <IconButton icon="trash" variant="danger" label={`Delete ${m.name}`} onClick={() => removeModule(m)} />}
            {can.manage && <Button variant="ghost" icon="plus" className={s.addSub} onClick={() => addSub(m)}>Sub-module</Button>}
          </div>

          {/* Projects directly under the module. */}
          {(m.projects.length > 0 || (can.manage && !m.submodules.length)) && projectGrid(m.projects, m)}

          {m.submodules.map((sm) => (
            <div key={sm.id} className={s.submodule}>
              <div className={s.submoduleHead}>
                <h3 className={s.submoduleName}>{sm.name}</h3>
                {can.manage && <IconButton icon="pencil" label={`Rename ${sm.name}`} onClick={() => editSub(sm)} />}
                {can.delete && <IconButton icon="trash" variant="danger" label={`Delete ${sm.name}`} onClick={() => removeSub(m, sm)} />}
              </div>
              {projectGrid(sm.projects, m, sm)}
            </div>
          ))}
        </section>
      ))}
      {dialog}
    </main>
  );
}
