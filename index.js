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

app.use(express.json());

const tasksRepo = require('./tasksRepository.postgres');
const supabase = require('./supabaseClient');

app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/auth', require('./authRoutes'));
app.use('/public', require('./protectedRoutes'));
app.use('/protected', require('./protectedRoutes'));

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

app.get('/tasks', async (req, res) => {
  if (req.query.done !== undefined && req.query.done !== 'true' && req.query.done !== 'false') {
    return res.status(400).json({ error: 'done must be true or false' });
  }
  if (req.query.search !== undefined && String(req.query.search).trim() === '') {
    return res.status(400).json({ error: 'search must not be empty' });
  }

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

app.get('/stats', async (req, res) => {
  const stats = await tasksRepo.getStats();
  res.json(stats);
});

app.post('/reset', async (req, res) => {
  const tasks = await tasksRepo.resetTasks();
  res.json(tasks);
});

app.post('/tasks', async (req, res) => {
  const { title } = req.body;

  if (title === undefined || title === null || String(title).trim() === '') {
    return res.status(400).json({ error: 'title is required and cannot be empty' });
  }

  const task = await tasksRepo.createTask(String(title).trim());
  res.status(201).json(task);
});

app.put('/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { title, done } = req.body ?? {};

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

  const updated = await tasksRepo.updateTask(id, {
    title: hasTitle ? String(title).trim() : undefined,
    done: hasDone ? done : undefined,
  });

  if (!updated) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  res.json(updated);
});

app.delete('/tasks/:id', async (req, res) => {
  const id = Number(req.params.id);
  const deleted = await tasksRepo.deleteTask(id);

  if (!deleted) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  res.status(204).send();
});

app.listen(port, () => {
  console.log(`CRUD API listening on port ${port}`);
  console.log('Server running and connected to Supabase');
});