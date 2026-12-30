import { Suspense, lazy } from 'react';
import { useAuth } from './auth/AuthContext.jsx';
import Login, { SignInAgain } from './auth/Login.jsx';
import NewPassword from './auth/NewPassword.jsx';
import AppHeader from './components/AppHeader.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { loadPage } from './loadPage.js';
import { Link, usePath } from './router.jsx';
import Courses from './pages/Courses.jsx';
import MyWork from './pages/MyWork.jsx';
import People from './pages/People.jsx';
import Reports from './pages/Reports.jsx';

// Loaded only when opened: the block editor and the workflow drawing are the heavy parts.
const Workflow = lazy(() => loadPage(() => import('./pages/Workflow.jsx')));
const ProjectWorkspace = lazy(() => loadPage(() => import('./project/ProjectWorkspace.jsx')));

const Loading = () => <div className="rl-loading">Loading…</div>;

function Page({ user }) {
  const path = usePath();
  const isAdmin = user.role === 'superAdmin';

  const projectId = path.match(/^\/projects\/([\w-]+)$/)?.[1];
  if (projectId) return <ErrorBoundary key={projectId}><ProjectWorkspace projectId={projectId} role={user.role} /></ErrorBoundary>;

  const home = isAdmin ? Courses : MyWork;
  const pages = { '/': home, '/my-work': MyWork, '/reports': Reports, ...(user.role !== 'SME' && { '/courses': Courses, '/workflow': Workflow }), ...(isAdmin && { '/people': People }) };
  const Current = pages[path];
  // The role in the key opens the page afresh when it changes, with what the new role may do.
  return (
    <>
      <AppHeader />
      {Current ? <ErrorBoundary key={path + user.role}><Current /></ErrorBoundary> : (
        <main className="rl-page">
          <h1>This page doesn’t exist</h1>
          <p>The address may be mistyped. <Link to="/">Go to the home page</Link></p>
        </main>
      )}
    </>
  );
}

// Decides what to show: sign-in, a required password change, or the page in the address bar.
export default function App() {
  const { user, ready, expired } = useAuth();
  if (!ready) return <Loading />;
  if (!user) return <Login />;
  if (user.mustChangePassword) return <NewPassword />;
  return (
    <>
      <Suspense fallback={<Loading />}><Page user={user} /></Suspense>
      {expired && <SignInAgain />}
    </>
  );
}
