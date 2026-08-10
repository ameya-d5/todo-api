# Todo API — with Supabase Authentication

A REST API for managing tasks, backed by PostgreSQL, with authentication and route protection powered by Supabase Auth. Public info is readable by anyone; task data and user-profile routes require a valid JWT.

## What this project is

This started as a plain CRUD task API (in-memory → SQLite → Postgres). This version adds a full authentication layer:

- Users sign up and log in through **Supabase Auth**, which issues JWTs.
- Protected routes verify that JWT via Supabase before allowing access.
- Token verification is centralized in reusable Express middleware, not repeated per-route.
- Swagger UI documents every route, including which ones require a Bearer token.

## Tech stack

- Node.js + Express
- PostgreSQL (task storage)
- Supabase (authentication / JWT issuance and verification)
- Swagger UI (API docs at `/docs`)

## Setup

1. Clone the repo and install dependencies:

git clone https://github.com/ameya-d5/todo-api.git
cd todo-api
npm install

2. Create a `.env` file in the project root:

SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_publishable_key
PORT=3000

Get these values from your own Supabase project under **Project Settings → API**.

3. In your Supabase project, go to **Authentication → Sign In / Providers → Email** and turn **off "Confirm email"** — this lets test signups work immediately without needing real email delivery.

## Running it

node index.js

You should see:

CRUD API listening on port 3000
Server running and connected to Supabase

Swagger docs are available at: `http://localhost:3000/docs`

## API Reference

| Method | Route                  | Auth required | Description                          |
|--------|-------------------------|:--------------:|--------------------------------------|
| POST   | `/auth/signup`           | No             | Create a new user account            |
| POST   | `/auth/login`            | No             | Log in, receive access + refresh token |
| POST   | `/auth/logout`           | **Yes**        | End the current session              |
| GET    | `/public/info`           | No             | Public, unauthenticated info         |
| GET    | `/protected/profile`     | **Yes**        | Get the logged-in user's profile     |
| GET    | `/protected/dashboard`   | **Yes**        | Get the logged-in user's dashboard   |
| GET    | `/tasks`                 | No             | List tasks                           |
| POST   | `/tasks`                 | No             | Create a task                        |
| GET    | `/tasks/{id}`             | No             | Get one task                         |
| PUT    | `/tasks/{id}`             | No             | Update a task                        |
| DELETE | `/tasks/{id}`             | No             | Delete a task                        |
| GET    | `/stats`                  | No             | Task counts                          |
| POST   | `/reset`                  | No             | Reset to seed data                   |

**Auth required** means the request must include:

Authorization: Bearer <access_token>

Missing or invalid tokens return `401`.

## Testing with Swagger

1. Go to `/docs`
2. Use `/auth/login` (via "Try it out") to get a fresh `access_token`
3. Click the **Authorize** button at the top, paste the token, click Authorize
4. Now protected routes (padlock icon) can be tested directly with "Try it out"

Note: Supabase tokens expire — if a protected route suddenly returns `401` after previously working, get a fresh token via `/auth/login` and re-authorize.

## Swagger UI

![Swagger UI showing auth routes with padlock icons](swagger-screenshot.png)

## Status codes used

| Code | Meaning                                    |
|------|---------------------------------------------|
| 200  | Successful read/login                      |
| 201  | Resource created (signup, task creation)   |
| 204  | Successful action with no response body (logout, delete) |
| 400  | Bad request — missing/invalid input        |
| 401  | Missing, invalid, or expired token; bad login credentials |
| 404  | Resource not found                         |