// Task API — now backed by PostgreSQL, running inside Docker.
// Stages 0–6 of the W2 assignment, W3's SQLite work, and now A3's Postgres migration.
//
// KEY IDEA: nothing about how a client talks to this API changed.
// Same URLs, same status codes, same validation rules.
// Only the storage underneath changed — first from memory to SQLite,
// now from SQLite to a real Postgres database running in a container.

const express = require('express');
const swaggerUi = require('swagger-ui-express');
const openapi = require('./openapi.json');
const app = express();
const port = 3000;

// Express needs this to parse JSON request bodies (e.g. the {"title": "..."} you POST).
app.use(express.json());

// ---------------------------------------------------------------------------
// A3 — Postgres repository. This one file is the ONLY place in the whole app
// that knows how data is actually stored. Every route below calls these
// functions instead of talking to a database directly — that's the
// "repository pattern," and it's why swapping databases doesn't touch routes.
// ---------------------------------------------------------------------------
const tasksRepo = require('./tasksRepository.postgres');

// ---------------------------------------------------------------------------
// New — Supabase client, shared by all auth routes and the auth middleware
// we'll build in later stages.
// ---------------------------------------------------------------------------
const supabase = require('./supabaseClient');

// ---------------------------------------------------------------------------
// Stage 5 — Swagger UI at /docs (unchanged from before — has nothing to do
// with the database, purely documentation/testing UI)
// ---------------------------------------------------------------------------
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/auth', require('./authRoutes'));
// ---------------------------------------------------------------------------
// Stage 1 — the front door. Static info, no database involved at all.
// ---------------------------------------------------------------------------
app.get('/', (req, res) => {
  res.json({
    name: 'Task API',
    version: '1.0',
    endpoints: ['/tasks', '/stats', '/reset'],
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ---------------------------------------------------------------------------
// Read: list tasks (optionally filtered), or get a single task by id.
// Note "async" on every route below — talking to Postgres happens over a
// network connection, which is never instant, unlike SQLite reading a local
// file. "await" pauses this function until the database actually responds.
// ---------------------------------------------------------------------------
app.get('/tasks', async (req, res) => {
  // Validate query parameters BEFORE asking the repository for anything —
  // same validation-first habit as always, just checking different inputs.
  if (req.query.done !== undefined && req.query.done !== 'true' && req.query.done !== 'false') {
    return res.status(400).json({ error: 'done must be true or false' });
  }
  if (req.query.search !== undefined && String(req.query.search).trim() === '') {
    return res.status(400).json({ error: 'search must not be empty' });
  }

  // Build a plain filters object — the repository doesn't need to know
  // anything about HTTP query strings, just clean true/false and strings.
  const filters = {};
  if (req.query.done !== undefined) filters.done = req.query.done === 'true';
  if (req.query.search !== undefined) filters.search = req.query.search;

  const tasks = await tasksRepo.getAllTasks(filters);
  res.json(tasks);
});

app.get('/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);
  const task = await tasksRepo.getTaskById(id);

  if (!task) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  res.json(task);
});

// ---------------------------------------------------------------------------
// Stats and reset — both now ask Postgres to do the counting/reseeding,
// instead of looping over a JavaScript array like the very first version did.
// ---------------------------------------------------------------------------
app.get('/stats', async (req, res) => {
  const stats = await tasksRepo.getStats();
  res.json(stats);
});

app.post('/reset', async (req, res) => {
  const tasks = await tasksRepo.resetTasks();
  res.json(tasks);
});

// ---------------------------------------------------------------------------
// Create: same validation as every previous version (empty title -> 400),
// just delegating the actual insert to the repository.
// ---------------------------------------------------------------------------
app.post('/tasks', async (req, res) => {
  const { title } = req.body;

  if (title === undefined || title === null || String(title).trim() === '') {
    return res.status(400).json({ error: 'title is required and cannot be empty' });
  }

  const task = await tasksRepo.createTask(String(title).trim());
  res.status(201).json(task);
});

// ---------------------------------------------------------------------------
// Update: same "only change what was sent" logic as before. The repository
// handles merging the existing row with whatever new values were provided.
// ---------------------------------------------------------------------------
app.put('/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { title, done } = req.body ?? {};

  // Distinguish "field wasn't sent at all" from "field was sent as null/empty"
  const hasTitle = Object.prototype.hasOwnProperty.call(req.body ?? {}, 'title');
  const hasDone = Object.prototype.hasOwnProperty.call(req.body ?? {}, 'done');

  if (!hasTitle && !hasDone) {
    return res.status(400).json({ error: 'request body must include title and/or done' });
  }
  if (hasTitle && (title === null || String(title).trim() === '')) {
    return res.status(400).json({ error: 'title cannot be empty' });
  }
  if (hasDone && typeof done !== 'boolean') {
    return res.status(400).json({ error: 'done must be a boolean' });
  }

  // Only pass fields that were actually provided — the repository will keep
  // existing values for anything left as "undefined" here.
  const updated = await tasksRepo.updateTask(id, {
    title: hasTitle ? String(title).trim() : undefined,
    done: hasDone ? done : undefined,
  });

  if (!updated) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  res.json(updated);
});

// ---------------------------------------------------------------------------
// Delete: repository reports back whether a row was actually deleted,
// which tells us whether to send 204 or 404.
// ---------------------------------------------------------------------------
app.delete('/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);
  const deleted = await tasksRepo.deleteTask(id);

  if (!deleted) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  res.status(204).send();
});

// ---------------------------------------------------------------------------
// Start the server. Note: this has never changed across the whole project —
// memory, SQLite, or Postgres, the server itself starts the exact same way.
// ---------------------------------------------------------------------------
app.listen(port, () => {
  console.log(`CRUD API listening on port ${port}`);
  console.log('Server running and connected to Supabase');
});