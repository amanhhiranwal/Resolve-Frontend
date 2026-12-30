import { useEffect, useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { getWorkflow } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import WorkflowEditor from '../workflow/WorkflowEditor.jsx';
import s from '../workflow/Workflow.module.css';

// The route every project takes. Everyone can look; a Super Admin can change it.
export default function Workflow() {
  const { user } = useAuth();
  const [workflow, setWorkflow] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { getWorkflow().then(setWorkflow).catch((err) => setError(err.message)); }, []);

  if (error) return <main className="rl-page"><div className="rl-error" role="alert">{error}</div></main>;
  if (!workflow) return <div className="rl-loading">Loading…</div>;
  return (
    <main className={s.page}>
      <ReactFlowProvider>
        <WorkflowEditor key={workflow.version} workflow={workflow} editable={user.role === 'superAdmin'} onSaved={setWorkflow} />
      </ReactFlowProvider>
    </main>
  );
}
