// Every request to the server goes through here. The session cookie travels by itself.
let onSessionLost = () => {};
export const whenSessionLost = (callback) => { onSessionLost = callback; };
let onRefused = () => {};
export const whenRefused = (callback) => { onRefused = callback; };

async function request(url, options) {
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    throw new Error('Can’t reach the server. Check your connection.');
  }
  if (res.ok) return res;
  const details = await res.json().catch(() => ({}));
  // `details` may carry a `code` or a list of `problems` for the screen to act on.
  const error = Object.assign(new Error(details.error || `The server had a problem (${res.status}). Try again.`), details, { status: res.status });
  if (res.status === 401 || details.code === 'change_password') onSessionLost(error);
  else if (res.status === 403) onRefused();
  throw error;
}
const json = (method, url, body) => request(url, {
  method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body)
}).then((res) => res.json());

const get = (url) => json('GET', url);
const id = encodeURIComponent;

// --- account ----------------------------------------------------------------
export const me = () => get('/api/auth/me').then((d) => d.user);
export const login = (email, password) => json('POST', '/api/auth/login', { email, password }).then((d) => d.user);
export const logout = () => json('POST', '/api/auth/logout');
export const changePassword = (currentPassword, newPassword) =>
  json('POST', '/api/auth/password', { currentPassword, newPassword }).then((d) => d.user);

// --- people -----------------------------------------------------------------
export const listPeople = () => get('/api/people').then((d) => d.people);
export const listPeopleChoices = () => get('/api/people/choices').then((d) => d.people);
export const createPerson = (person) => json('POST', '/api/people', person);
export const updatePerson = (personId, changes) => json('PATCH', `/api/people/${id(personId)}`, changes);
export const resetPassword = (personId, password) => json('POST', `/api/people/${id(personId)}/password`, { password });
export const deletePerson = (personId) => json('DELETE', `/api/people/${id(personId)}`);

// --- modules ----------------------------------------------------------------
export const getTree = () => get('/api/tree');
export const createModule = (module) => json('POST', '/api/modules', module);
export const updateModule = (moduleId, changes) => json('PATCH', `/api/modules/${id(moduleId)}`, changes);
export const deleteModule = (moduleId) => json('DELETE', `/api/modules/${id(moduleId)}`);
export const createSubmodule = (moduleId, name) => json('POST', `/api/modules/${id(moduleId)}/submodules`, { name });
export const renameSubmodule = (subId, name) => json('PATCH', `/api/submodules/${id(subId)}`, { name });
export const deleteSubmodule = (subId) => json('DELETE', `/api/submodules/${id(subId)}`);

// --- projects ---------------------------------------------------------------
const project = (projectId, rest = '') => `/api/projects/${id(projectId)}${rest}`;
const theProject = (d) => d.project;
export const createProject = (details) => json('POST', '/api/projects', details).then(theProject);
export const getProject = (projectId) => get(project(projectId)).then(theProject);
export const updateProject = (projectId, details) => json('PATCH', project(projectId), details).then(theProject);
export const deleteProject = (projectId) => json('DELETE', project(projectId));
export const moveProject = (projectId, moveId, note) => json('POST', project(projectId, '/move'), { moveId, note }).then(theProject);
export const addComment = (projectId, message) => json('POST', project(projectId, '/comments'), { message }).then(theProject);
export const addToTeam = (projectId, userId) => json('POST', project(projectId, '/team'), { userId }).then(theProject);
export const removeFromTeam = (projectId, userId) => json('DELETE', project(projectId, `/team/${id(userId)}`)).then(theProject);

export const loadCourse = (projectId) => get(project(projectId, '/course'));
export const saveCourse = (projectId, course, revision) => json('PUT', project(projectId, '/course'), { course, revision });
// Returns { path, name, size }.
export function uploadMedia(projectId, file) {
  const form = new FormData();
  form.append('file', file);
  return request(project(projectId, '/media'), { method: 'POST', body: form }).then((res) => res.json());
}
export const exportCourse = (projectId, format) => request(project(projectId, '/export'), {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ format })
}).then((res) => res.blob());

// --- what courses are built from -----------------------------------------------
export const listCourseTemplates = () => get('/api/course-templates').then((d) => d.templates);
export const listSavedBlocks = () => get('/api/saved-blocks').then((d) => d.blocks);
export const saveBlock = (name, block) => json('POST', '/api/saved-blocks', { name, block }).then((d) => d.block);
export const removeSavedBlock = (blockId) => json('DELETE', `/api/saved-blocks/${id(blockId)}`);

// --- workflow and reports ---------------------------------------------------
export const getWorkflow = () => get('/api/workflow');
export const saveWorkflow = (graph, version, relocate) => json('PUT', '/api/workflow', { graph, version, relocate });
export const getMyWork = () => get('/api/my-work');
export const getReport = (personId) => get('/api/report' + (personId ? `?person=${id(personId)}` : ''));
// What happened, newest first. `filters`: search, kind, person, from, to, limit, offset.
export const searchActivity = (filters) => get('/api/report/activity?' + new URLSearchParams(Object.entries(filters).filter(([, value]) => value)));
