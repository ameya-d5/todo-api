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