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

## Running with Docker (recommended)

The whole stack — app + Postgres — starts with one command:

\`\`\`
docker compose up
\`\`\`

This builds the app image, starts Postgres with a persistent volume, and starts the API on port 3000.

**First-time setup:** the `tasks` table needs to be created once inside the container:
\`\`\`
docker exec -it todo-api-db-1 psql -U postgres -c "CREATE TABLE IF NOT EXISTS tasks (id SERIAL PRIMARY KEY, title TEXT NOT NULL, done BOOLEAN NOT NULL DEFAULT false);"
\`\`\`

## Database migration notes

This project originally used an in-memory array, then SQLite (see commit history), and now uses PostgreSQL running in Docker.

**Honest note on architecture:** the Postgres repository (`tasksRepository.postgres.js`) implements the same functions as the previous SQLite version. The Express routes and business logic in `index.js` did not need to change — only `await` was added to each route, since Postgres queries happen over a network connection rather than reading a local file instantly. This is the "repository pattern" in action: the API is a stable contract, and the storage underneath it is a swappable implementation detail.

**How persistence was verified:** created several tasks via the API, then ran `docker compose down` (which removes the containers entirely) followed by `docker compose up` (which recreates them from scratch). The Postgres logs showed `"appears to contain a database; Skipping initialization"`, confirming the volume — not the container — is what holds the actual data. A `GET /tasks` afterward confirmed all previously created tasks were still present.

## Environment setup

Copy `.env.example` to `.env` and fill in real values:
\`\`\`
DATABASE_URL=postgres://postgres:yourpassword@localhost:5432/postgres
\`\`\`

`.env` is gitignored and never committed.