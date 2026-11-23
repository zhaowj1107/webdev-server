# webdev-server — Kambaz Node.js HTTP server (A5)

Weijian Zhao

Express 5 + TypeScript (run directly with `tsx`) for CS5610 Chapter 5. Data lives in memory (seeded from `Kambaz/Database/*.json`) and resets when the server restarts.

Client: https://github.com/zhaowj1107/webdev-client

## Running

```bash
npm install
cp .env.example .env   # then edit SESSION_SECRET
npm run dev            # nodemon + tsx, http://localhost:4000
npm start              # tsx index.ts (what Render runs)
```

## Environment variables

| Name | Local | Render |
| --- | --- | --- |
| `SERVER_ENV` | `development` | `production` (turns on `sameSite: "none"`, `secure` cookies, trust proxy) |
| `CLIENT_URL` | `http://localhost:3000` | Vercel origin, no trailing slash (comma-separate several). `https://webdev-client*.vercel.app` previews are also allowed. |
| `SERVER_URL` | `localhost:4000` | Render hostname |
| `SESSION_SECRET` | any phrase | a long private value |
| `PORT` | 4000 (default) | set by Render |

## Routes

### Hello and Lab 5

| Method | URL | Response |
| --- | --- | --- |
| GET | `/` | `Welcome to Full Stack Development!` |
| GET | `/hello` | `Life is good!` |
| GET | `/lab5/welcome` | `Welcome to Lab 5` |
| GET | `/lab5/add/:a/:b`, `/subtract`, `/multiply`, `/divide` | result as text (`/lab5/add/12/30` → `42`) |
| GET | `/lab5/calculator?operation=add\|subtract\|multiply\|divide&a=&b=` | result as text |
| GET | `/lab5/assignment`, `/lab5/assignment/title` | object / title |
| GET | `/lab5/assignment/title/:newTitle`, `/score/:newScore`, `/completed/:completed` | updated object |
| GET | `/lab5/module`, `/lab5/module/name` | object / name |
| GET | `/lab5/module/name/:newName`, `/lab5/module/description/:newDescription` | updated object |
| GET | `/lab5/todos`, `/lab5/todos?completed=true`, `/lab5/todos/:id` | array / filtered / one |
| GET | `/lab5/todos/create`, `/:id/delete`, `/:id/title/:title`, `/:id/completed/:completed`, `/:id/description/:description` | whole array |
| POST | `/lab5/todos` | new todo |
| PUT / DELETE | `/lab5/todos/:id` | 200, or 404 `{ message }` |

### Kambaz

| Method | URL | Notes |
| --- | --- | --- |
| POST | `/api/users/signin`, `/signup`, `/signout` | session based (`connect.sid` cookie) |
| GET | `/api/users/profile` | 401 when signed out |
| GET | `/api/users`, `/api/users/:userId` | |
| PUT | `/api/users/:userId` | refreshes the session user |
| GET | `/api/courses`, `/api/courses/:courseId` | |
| GET | `/api/users/:userId/courses` | `current` = session user |
| POST | `/api/users/current/courses` | create + enroll the session user |
| PUT / DELETE | `/api/courses/:courseId` | delete also removes enrollments |
| POST / DELETE | `/api/users/:userId/courses/:courseId` | enroll / unenroll |
| GET | `/api/courses/:courseId/users` | people enrolled |
| GET / POST | `/api/courses/:courseId/modules` | |
| PUT / DELETE | `/api/modules/:moduleId` | |
| GET / POST | `/api/courses/:courseId/assignments` | |
| GET / PUT / DELETE | `/api/assignments/:assignmentId` | |

## Deploying to Render

New Web Service from this repo → Build `npm install`, Start `npm start`, Free instance. Set the Render variables above. `tsx` is in `dependencies` on purpose because Render skips devDependencies.
