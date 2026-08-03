const pool = require('./db');

async function getAllTasks({ done, search } = {}) {
  let sql = 'SELECT * FROM tasks WHERE 1=1';
  const params = [];

  if (done !== undefined) {
    params.push(done);
    sql += ` AND done = $${params.length}`;
  }

  if (search !== undefined) {
    params.push(`%${search}%`);
    sql += ` AND title ILIKE $${params.length}`;
  }

  const result = await pool.query(sql, params);
  return result.rows;
}

async function getTaskById(id) {
  const result = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
  return result.rows[0];
}

async function createTask(title) {
  const result = await pool.query(
    'INSERT INTO tasks (title, done) VALUES ($1, false) RETURNING *',
    [title]
  );
  return result.rows[0];
}

async function updateTask(id, { title, done }) {
  const existing = await getTaskById(id);
  if (!existing) return null;

  const newTitle = title !== undefined ? title : existing.title;
  const newDone = done !== undefined ? done : existing.done;

  const result = await pool.query(
    'UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING *',
    [newTitle, newDone, id]
  );
  return result.rows[0];
}

async function deleteTask(id) {
  const result = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
  return result.rowCount > 0;
}

async function getStats() {
  const totalResult = await pool.query('SELECT COUNT(*) FROM tasks');
  const doneResult = await pool.query('SELECT COUNT(*) FROM tasks WHERE done = true');
  const total = parseInt(totalResult.rows[0].count);
  const done = parseInt(doneResult.rows[0].count);
  return { total, done, open: total - done };
}

async function resetTasks() {
  await pool.query('DELETE FROM tasks');
  await pool.query(
    "INSERT INTO tasks (title, done) VALUES ('Buy groceries', false), ('Walk the dog', true), ('Read a book', false)"
  );
  const result = await pool.query('SELECT * FROM tasks');
  return result.rows;
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getStats,
  resetTasks,
};