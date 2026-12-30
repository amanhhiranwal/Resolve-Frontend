import { useEffect, useState } from 'react';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import { createProject, listPeopleChoices, updateProject } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLE_LABELS, count } from '../format.js';
import StartPicker from './StartPicker.jsx';
import fs from './FormBits.module.css';

const WORKING_ROLES = ['SME', 'QA', 'ID_CC'];

// Picks who works on a new project, by role. Whatever is left on automatic goes to the person
// with the least work: the SME now, the others when it reaches their step.
function TeamPicker({ people, chosen, onChange, ownRole }) {
  return (
    <fieldset className={fs.team}>
      <legend>Team</legend>
      {WORKING_ROLES.filter((role) => role !== ownRole).map((role) => {
        const inRole = people.filter((p) => p.role === role);
        return (
          <div key={role}>
            <span className={fs.role}>{ROLE_LABELS[role]}</span>
            {inRole.length ? (
              <select className="rl-field" aria-label={ROLE_LABELS[role]} value={chosen[role] || ''} onChange={(e) => onChange({ ...chosen, [role]: e.target.value })}>
                <option value="">Automatic: whoever has the least work</option>
                {inRole.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.now ? `${count(p.now, 'project')} waiting` : 'free now'})</option>)}
              </select>
            ) : <span className={fs.hint}>Nobody has this role yet.</span>}
          </div>
        );
      })}
    </fieldset>
  );
}

// Creates a project, or changes the details of an existing one (`project`). A new one takes two
// steps: what to start from, then its details.
export default function ProjectModal({ modules, project, moduleId, submoduleId, onSaved, onClose }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: project?.name || '', description: project?.description || '', dueDate: project?.dueDate || '',
    moduleId: project?.moduleId || moduleId, submoduleId: (project ? project.submoduleId : submoduleId) || ''
  });
  const [start, setStart] = useState(null); // { id, name } of the starting point
  const [people, setPeople] = useState([]);
  const [team, setTeam] = useState({}); // role -> the person chosen for it
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (changes) => setForm({ ...form, ...changes });
  const canRename = !project || project.can.rename;

  useEffect(() => {
    if (project) return;
    listPeopleChoices().then(setPeople).catch((err) => setError(err.message));
  }, [project]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { name, ...details } = form; // the name is sent only if it was changed here
      onSaved(await (project ? updateProject(project.id, name === project.name ? details : form) : createProject({ ...form, teamIds: Object.values(team).filter(Boolean), start: start.id })));
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const subModules = modules.find((m) => m.id === form.moduleId)?.submodules || [];
  if (!project && !start) {
    return <Modal key="start" title="What do you want to make?" onClose={onClose} width={900}><StartPicker onPick={setStart} /></Modal>;
  }
  return (
    <Modal key="details" title={project ? 'Project details' : 'New project'} onClose={onClose} width={560}>
      <form onSubmit={submit} className={fs.form}>
        {start && <p className={fs.lead}>Starting from <strong>{start.name}</strong>. <button type="button" className={fs.link} onClick={() => setStart(null)}>Change</button></p>}
        <label className={fs.field}>
          <span>Name</span>
          <input className="rl-field" maxLength={200} autoFocus value={form.name} onChange={(e) => set({ name: e.target.value })} required disabled={!canRename} />
          {!canRename && <small>Only the person whose step it is can change the name now.</small>}
        </label>
        <div className={fs.pair}>
          <label className={fs.field}>
            <span>Module</span>
            <select className="rl-field" value={form.moduleId} onChange={(e) => set({ moduleId: e.target.value, submoduleId: '' })}>
              {modules.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <label className={fs.field}>
            <span>Sub-module</span>
            <select className="rl-field" value={form.submoduleId} onChange={(e) => set({ submoduleId: e.target.value })}>
              <option value="">None</option>
              {subModules.map((sm) => <option key={sm.id} value={sm.id}>{sm.name}</option>)}
            </select>
          </label>
        </div>
        <label className={fs.field}>
          <span>Due date (optional)</span>
          <input type="date" className="rl-field" value={form.dueDate} onChange={(e) => set({ dueDate: e.target.value })} />
        </label>
        <label className={fs.field}>
          <span>Notes for the team (optional)</span>
          <textarea className="rl-field" rows={2} maxLength={2000} value={form.description} onChange={(e) => set({ description: e.target.value })} />
        </label>
        {!project && <TeamPicker people={people} chosen={team} onChange={setTeam} ownRole={user.role} />}
        {error && <div className="rl-error" role="alert">{error}</div>}
        <div className={fs.actions}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : project ? 'Save' : 'Create project'}</Button>
        </div>
      </form>
    </Modal>
  );
}
