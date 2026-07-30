# Task API

A simple CRUD API for managing a to-do list, built with Express.

## How to run

1. Install dependencies: `npm install`
2. Start the server: `node index.js`
3. Visit `http://localhost:3000/docs` for interactive API documentation

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | / | API info |
| GET | /health | Health check |
| GET | /tasks | List all tasks (supports ?done= and ?search= filters) |
| GET | /tasks/:id | Get one task |
| POST | /tasks | Create a task |
| PUT | /tasks/:id | Update a task |
| DELETE | /tasks/:id | Delete a task |
| GET | /stats | Task counts |
| POST | /reset | Restore seed data |

## Example request

    curl.exe -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{\"title\": \"Test task\"}'

Response:

    {"id":5,"title":"Test task","done":false}

## Swagger UI

(screenshot goes here — see step 2)

## Notes

Data is stored in memory only — restarting the server resets tasks back to the 3 seed examples.

## Database

This project now uses SQLite instead of an in-memory array, so data survives server restarts.

- **Why SQLite:** it requires no separate database server — just a single file (`tasks.db`) that Node reads and writes directly, making it ideal for learning and small projects.
- **Where the database lives:** `tasks.db` in the project root. It's automatically created (with the `tasks` table and 3 seed rows) the first time the app runs.
- **Viewing the database directly:** you can open `tasks.db` with [DB Browser for SQLite](https://sqlitebrowser.org/) to inspect or manually edit the data.

Example SQL query run directly against the database:

\`\`\`sql
SELECT * FROM tasks WHERE done = 1;
\`\`\`

### Database viewer screenshot![alt text](<Tasks in DB.jpg>)

[drag your DB Browser screenshot here]