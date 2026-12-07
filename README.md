# webdev-server — Kambaz Node.js HTTP server (A5 – A6 + Final Project)

Weijian Zhao

Express 5 + TypeScript (run directly with `tsx`) for CS5610. Branch `a5` keeps data in memory (Chapter 5). Branch `ch6` stores Kambaz data in MongoDB with Mongoose (Chapter 6); Lab 5 routes stay in memory.

Client: https://github.com/zhaowj1107/webdev-client

## Running

```bash
npm install
cp .env.example .env   # then edit SESSION_SECRET
npm run dev            # nodemon + tsx, http://localhost:4000
npm start              # tsx index.ts (what Render runs)
npm run seed           # import Kambaz/Database/*.json into empty collections
npm run seed -- --reset   # wipe and re-import
```

## Environment variables

| Name | Local | Render |
| --- | --- | --- |
| `SERVER_ENV` | `development` | `production` (turns on `sameSite: "none"`, `secure` cookies, trust proxy) |
| `CLIENT_URL` | `http://localhost:3000` | Vercel origin, no trailing slash (comma-separate several). `https://webdev-client*.vercel.app` previews are also allowed. |
| `SERVER_URL` | `localhost:4000` | Render hostname |
| `SESSION_SECRET` | any phrase | a long private value |
| `DATABASE_CONNECTION_STRING` | `mongodb://127.0.0.1:27017/kambaz` | Atlas URI ending in `/kambaz` (keep it private) |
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

### Lab 6 (MongoDB)

| Method | URL | Response |
| --- | --- | --- |
| GET | `/lab6/status` | `{ mongo, connected, state, database, DATABASE_CONNECTION_STRING: "set" \| "not set", note? }` |
| GET | `/lab6/todos`, `/lab6/todos?completed=true`, `/lab6/todos/:id` | todos from the `todos` collection |
| POST | `/lab6/todos` | created todo |
| PUT / DELETE | `/lab6/todos/:id` | updated todo / delete result (404 if missing) |

### Kambaz

| Method | URL | Notes |
| --- | --- | --- |
| POST | `/api/users/signin`, `/signup`, `/signout` | session based (`connect.sid` cookie) |
| GET | `/api/users/profile` | 401 when signed out |
| GET | `/api/users` (`?role=STUDENT`, `?name=part`), `/api/users/:userId` | passwords are never returned |
| POST | `/api/users` | create a user (Users screen) |
| DELETE | `/api/users/:userId` | also removes the user's enrollments |
| PUT | `/api/users/:userId` | refreshes the session user |
| GET | `/api/courses`, `/api/courses/:courseId` | |
| GET | `/api/users/:userId/courses` | `current` = session user |
| POST | `/api/users/current/courses` | create + enroll the session user |
| POST | `/api/courses` | create (enrolls the session user when signed in) |
| PUT / DELETE | `/api/courses/:courseId` | delete also removes its enrollments, modules, and assignments |
| POST / DELETE | `/api/users/:userId/courses/:courseId` | enroll / unenroll |
| GET | `/api/courses/:courseId/users` | people enrolled |
| GET / POST | `/api/courses/:courseId/modules` | |
| PUT / DELETE | `/api/modules/:moduleId` | |
| GET / POST | `/api/courses/:courseId/assignments` | |
| GET / PUT / DELETE | `/api/assignments/:assignmentId` | |

## Deploying to Render

New Web Service from this repo → Build `npm install`, Start `npm start`, Free instance. Set the Render variables above. `tsx` is in `dependencies` on purpose because Render skips devDependencies.

## Data model (ch6)

Collections `courses`, `modules` (with embedded `lessons`, `course` foreign key), `assignments` (`course` foreign key), `users`, `enrollments` (`user` + `course`, `_id` = `userId-courseId`), and `todos` (Lab 6). Every `_id` is a string; new documents get a UUID. When the server connects it fills any **empty** collection from `Kambaz/Database/*.json`, so a fresh Atlas cluster works without a manual import. The duplicate `nick_fury` from the course data was renamed: `nick_fury` is the ADMIN, `nick_fury_faculty` the faculty member.

## Deploying ch6 to Render

Create a **new** Web Service (keep the A5 one) from branch `ch6`, same build/start commands, and add `DATABASE_CONNECTION_STRING` (Atlas) next to the A5 variables. Atlas Network Access must allow `0.0.0.0/0`.

## Final project: Quizzes (branch `project`)

Collections `quizzes` (settings + embedded `questions` with `choices` / `correctAnswer` / `blanks`) and `quizAttempts` (one document per submitted attempt per student, with graded answers and score). Grading happens on the server (`Kambaz/Quizzes/grading.ts`).

| Method | URL | Notes |
| --- | --- | --- |
| GET | `/api/courses/:cid/quizzes` | faculty: all; students: published only, without answers, plus `attemptsUsed` / `lastScore` |
| POST | `/api/courses/:cid/quizzes` | faculty: new unpublished quiz with defaults |
| GET / PUT / DELETE | `/api/quizzes/:qid` | students get the quiz without answers; PUT recomputes points |
| PUT | `/api/quizzes/:qid/publish` | `{ published }` |
| POST | `/api/quizzes/:qid/copy` | `{ courseId }` copy to another course |
| POST | `/api/quizzes/:qid/preview` | faculty: grade without storing |
| GET | `/api/quizzes/:qid/attempts/current` | the student's attempts, last attempt, whether correct answers may be shown |
| POST | `/api/quizzes/:qid/attempts` | submit; checks published, available dates, access code, attempt limit |

Course, module, assignment, and quiz writes require a FACULTY / TA / ADMIN session (`Kambaz/auth.ts`). Signup accepts `role` STUDENT or FACULTY.

Deploy as its own Render service from branch `project`; using a separate database name (e.g. `/kambaz-project` in the Atlas URI) keeps the A6 data untouched.
