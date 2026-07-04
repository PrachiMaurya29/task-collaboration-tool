# TaskFlow — Task Collaboration Tool

A full-stack task management and collaboration web application built with **Node.js, Express, MongoDB, and Bootstrap 5**. Multiple users can register, create and assign tasks, track status/priority, comment on tasks, and monitor progress from a live dashboard.

---

## Features

- **Authentication**: Register, login, logout, JWT-based sessions, bcrypt password hashing, protected API routes.
- **Dashboard**: Total / Pending / In Progress / Completed task counts, plus the 5 most recent tasks.
- **Task management**: Create, edit, delete, view details, assign to a registered user, set priority (High/Medium/Low), set due date, update status (To Do / In Progress / Completed).
- **Collaboration**: Comment threads on every task, showing author name and timestamp.
- **Search & filter**: Search by title, filter by priority, status, and assigned user — all combinable.
- **UI**: Responsive Bootstrap 5 interface with a collapsible sidebar, dashboard stat cards, modal forms, toast notifications, and loading indicators.

---

## Tech Stack

| Layer       | Technology                                  |
|-------------|----------------------------------------------|
| Frontend    | HTML5, CSS3, vanilla JavaScript, Bootstrap 5 |
| Backend     | Node.js, Express.js                          |
| Database    | MongoDB + Mongoose                           |
| Auth        | JWT (jsonwebtoken) + bcryptjs                |

---

## Project Structure

```
task-collaboration-tool/
│
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection setup
│   ├── controllers/
│   │   ├── authController.js      # register / login logic
│   │   ├── userController.js      # list users (for assignment)
│   │   ├── taskController.js      # task CRUD + dashboard stats
│   │   └── commentController.js   # add / list comments
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification (protect routes)
│   │   ├── errorMiddleware.js     # centralized error handling
│   │   └── asyncHandler.js        # async/await error wrapper
│   ├── models/
│   │   ├── User.js
│   │   ├── Task.js
│   │   └── Comment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── taskRoutes.js
│   │   └── commentRoutes.js
│   ├── seed.js                    # sample data seeder
│   ├── server.js                  # app entry point
│   ├── package.json
│   └── .env.example                # copy to .env and fill in your values
│
├── frontend/
│   ├── css/
│   │   └── style.css              # custom design tokens + component styles
│   ├── js/
│   │   ├── api.js                 # fetch wrapper + JWT handling
│   │   ├── auth.js                # route guarding, session helpers
│   │   ├── toast.js               # Bootstrap toast notifications
│   │   ├── layout.js              # shared sidebar injector
│   │   ├── taskModal.js           # create/edit task modal
│   │   └── taskDetail.js          # task detail + comments modal
│   ├── pages/
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── dashboard.html
│   │   └── tasks.html
│   └── index.html                 # redirects to login or dashboard
│
└── README.md
```

The Express server (`backend/server.js`) also serves the `frontend/` folder as static files, so **one server runs the entire app** — you don't need a separate frontend server.

---

## Prerequisites

- [Node.js](https://nodejs.org/) v16 or higher
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, **or** a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster
- npm (comes with Node.js)

---

## Setup Instructions

### 1. Get the code onto your machine

Place the `task-collaboration-tool` folder anywhere on your computer (e.g. your Desktop or a `projects` folder).

### 2. Install backend dependencies

Open a terminal in the `backend` folder:

```bash
cd task-collaboration-tool/backend
npm install
```

This installs Express, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv, and nodemon (dev dependency).

### 3. Configure environment variables

Copy the example env file and edit it:

```bash
cp .env.example .env
```

Open `.env` and set:

```env
MONGO_URI=mongodb://127.0.0.1:27017/task-collaboration-tool
PORT=5000
NODE_ENV=development
JWT_SECRET=replace_this_with_a_long_random_string
JWT_EXPIRE=7d
```

- **Local MongoDB**: the default `MONGO_URI` above works if you have `mongod` running locally on the default port.
- **MongoDB Atlas**: replace `MONGO_URI` with your Atlas connection string, e.g.
  `mongodb+srv://<username>:<password>@cluster0.mongodb.net/task-collaboration-tool`
- **JWT_SECRET**: use any long, random string. Never reuse this in production — generate a fresh one (e.g. `openssl rand -hex 32`).

### 4. Start MongoDB (if running locally)

```bash
mongod
```

Leave this running in its own terminal window/tab. (Skip this step if you're using MongoDB Atlas.)

### 5. (Optional) Seed sample data

From the `backend` folder, run:

```bash
npm run seed
```

This wipes the Users/Tasks/Comments collections and inserts 3 sample users, 6 sample tasks, and a few sample comments. All seeded users share the password `password123`:

- `alice@example.com`
- `bob@example.com`
- `carol@example.com`

### 6. Start the server

For development (auto-restarts on file changes):

```bash
npm run dev
```

Or for a standard run:

```bash
npm start
```

You should see:

```
MongoDB Connected: <your-host>
Server running in development mode on port 5000
```

### 7. Open the app

Go to **http://localhost:5000** in your browser. You'll be redirected to the login page. Register a new account, or log in with one of the seeded demo accounts above.

---

## API Endpoints Reference

All endpoints are prefixed with `/api`. Routes marked 🔒 require a `Authorization: Bearer <token>` header.

### Auth
| Method | Endpoint             | Description          |
|--------|-----------------------|-----------------------|
| POST   | `/auth/register`      | Register a new user  |
| POST   | `/auth/login`         | Log in, get a JWT     |

### Users
| Method | Endpoint   | Description                         |
|--------|------------|---------------------------------------|
| GET 🔒 | `/users`   | List all registered users (for assignment dropdowns) |

### Tasks
| Method  | Endpoint                | Description                                              |
|---------|--------------------------|-----------------------------------------------------------|
| GET 🔒  | `/tasks`                 | List tasks. Supports query params: `search`, `priority`, `status`, `assignedTo` |
| GET 🔒  | `/tasks/stats/summary`   | Dashboard stats: total / todo / inProgress / completed / recentTasks |
| GET 🔒  | `/tasks/:id`             | Get a single task by ID                                   |
| POST 🔒 | `/tasks`                 | Create a new task                                          |
| PUT 🔒  | `/tasks/:id`             | Update an existing task                                    |
| DELETE 🔒 | `/tasks/:id`           | Delete a task (also deletes its comments)                  |

### Comments
| Method | Endpoint            | Description                          |
|--------|----------------------|----------------------------------------|
| POST 🔒| `/comments`          | Add a comment. Body: `{ taskId, comment }` |
| GET 🔒 | `/comments/:taskId`  | Get all comments for a task, oldest first |

---

## Sample Data

Running `npm run seed` inserts:

- **3 users**: Alice Johnson, Bob Smith, Carol Davis (password: `password123`)
- **6 tasks** spanning all priorities and statuses, assigned across the three users
- **4 comments** distributed across a few of those tasks

You can inspect/reset this at any time by re-running `npm run seed` (it clears existing data first).

---

## Notes on Design Decisions

- **Single server**: Express serves both the REST API (`/api/*`) and the static frontend, so there's no CORS configuration needed in normal use and only one process to run. `cors` is still enabled in case you want to split the frontend onto a different origin later.
- **Password security**: passwords are hashed with bcrypt (10 salt rounds) before being stored; the raw password is never persisted or returned by the API (`select: false` on the schema field).
- **JWT expiry**: tokens expire after 7 days by default (`JWT_EXPIRE` in `.env`). After expiry, the frontend automatically detects the 401 response and redirects to the login page.
- **Cascade delete**: deleting a task also deletes all of its associated comments to avoid orphaned data.

---

## Troubleshooting

- **"MongoDB Connected" never appears / connection error**: Make sure `mongod` is running locally, or that your Atlas `MONGO_URI` (including username, password, and database name) is correct, and that your IP is whitelisted in Atlas's Network Access settings.
- **Login/Register button does nothing**: Open your browser's developer console for errors; ensure the server is running on the port you're visiting (default `http://localhost:5000`).
- **"Not authorized" errors after a while**: Your JWT has expired — just log in again.
- **Port already in use**: change `PORT` in `.env` to a free port (e.g. `5050`).

---

## License

MIT — feel free to use and modify this project for learning or production purposes.
