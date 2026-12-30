# rise-lite frontend

The editor of rise-lite, a course builder: My work, Courses, Reports, Workflow, People, and the block editor.
React and Vite.

It needs the server from [Resolve-Backend](https://github.com/amanhhiranwal/Resolve-Backend), which explains how
to set up both. With the server running:

```bash
npm install
npm run dev      # http://localhost:5173
```

Requests go to `http://localhost:4321`; set `API_URL` to use another address. `npm run build` writes `dist`,
which the backend serves when the two folders are side by side as `backend` and `frontend`. `npm test` runs the
tests.
