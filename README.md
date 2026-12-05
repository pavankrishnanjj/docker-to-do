# TaskFlow — Full-Stack Todo Application

A clean, beginner-friendly full-stack Todo application built with **React**, **Node.js**, **Express**, and **MongoDB (Mongoose)** using JavaScript only.

---

## 1. Project Overview & Features

TaskFlow lets users manage daily tasks through a responsive dashboard connected to a REST API and MongoDB database.

### Features
- **Full CRUD Operations:** Create, view, edit, toggle completion, and delete todos without reloading the page.
- **Optional Descriptions & Validation:** Required trimmed titles with optional descriptions, validated on both frontend and backend.
- **Delete Confirmation:** Accessible confirmation dialog before permanently deleting a todo.
- **Filtering & Live Summary:** Filter by **All**, **Pending**, and **Completed**, with live counts and a completion progress bar.
- **Responsive Dashboard UI:** Works smoothly on desktop, tablet, and mobile viewports.
- **Loading & Feedback States:** Spinners during API requests, duplicate-submission prevention, and clear success/error notifications.
- **Centralized Error Handling:** Consistent JSON error responses and MongoDB ObjectId validation.

---

## 2. Technology Stack

- **Frontend:** React 18, Vite 5, JavaScript (JSX), Fetch API, Plain CSS
- **Backend:** Node.js, Express.js (CommonJS), Mongoose, `dotenv`, `cors`
- **Database:** MongoDB (local instance or MongoDB Atlas)

---

## 3. Folder Structure

```text
todo-fullstack/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── TodoFilters.jsx
│   │   │   ├── TodoForm.jsx
│   │   │   ├── TodoItem.jsx
│   │   │   ├── TodoList.jsx
│   │   │   └── TodoSummary.jsx
│   │   ├── services/
│   │   │   └── todoService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── todoController.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── models/
│   │   └── Todo.js
│   ├── routes/
│   │   └── todoRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## 4. Prerequisites

- **Node.js:** v18.x or newer (`node -v`)
- **npm:** v9.x or newer (`npm -v`)
- **MongoDB:** Local MongoDB Community Server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

---

## 5. Installation Steps

Install dependencies separately in `server` and `client`:

```bash
# 1. Install backend dependencies
cd server
npm install

# 2. Install frontend dependencies
cd ../client
npm install
```

---

## 6. Environment Variable Setup

Create real `.env` files from the provided `.env.example` templates. Do **not** commit `.env` files to version control.

### Backend (`server/.env`)

```bash
cp server/.env.example server/.env
```

`server/.env` variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/todo_app
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)

```bash
cp client/.env.example client/.env
```

`client/.env` variables:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 7. Configuring MongoDB (Local or Atlas)

### Option A: Local MongoDB
1. Install MongoDB Community Edition for your OS (on macOS with Homebrew: `brew tap mongodb/brew && brew install mongodb-community`).
2. Start the local MongoDB service:
   ```bash
   # macOS (Homebrew)
   brew services start mongodb-community
   ```
   Or run `mongod --dbpath <your-data-dir>` directly.
3. Keep `MONGODB_URI=mongodb://127.0.0.1:27017/todo_app` in `server/.env`.

### Option B: MongoDB Atlas (Cloud)
1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (e.g., your IP address or `0.0.0.0/0` for development).
3. Copy the connection string and set it in `server/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/todo_app?retryWrites=true&w=majority
   ```

---

## 8. Running the Backend

From the `server/` directory:

```bash
# Development mode (auto-restarts on file changes via nodemon)
npm run dev

# Production mode
npm start
```

The API server runs by default at `http://localhost:5000`.
Health check URL: `http://localhost:5000/api/health`

---

## 9. Running the Frontend

From the `client/` directory:

```bash
# Start Vite development server
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

The frontend runs by default at `http://localhost:5173`.

---

## 10. API Endpoint Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
| ------ | -------- | ------- |
| `GET` | `/api/health` | Check API and MongoDB connection status |
| `GET` | `/api/todos` | Get all todos (newest first) |
| `GET` | `/api/todos/:id` | Get a single todo by ID |
| `POST` | `/api/todos` | Create a new todo |
| `PUT` | `/api/todos/:id` | Update a todo's `title` and/or `description` |
| `PATCH` | `/api/todos/:id/toggle` | Toggle a todo's `completed` status |
| `DELETE` | `/api/todos/:id` | Delete a todo by ID |

### Example Request & Responses

**Create Todo (`POST /api/todos`)**
```json
{
  "title": "Learn Express and Mongoose",
  "description": "Build and test the Todo REST API"
}
```

**Success Response (`201 Created`)**
```json
{
  "success": true,
  "message": "Todo created successfully",
  "data": {
    "_id": "674d8f20a1b2c3d4e5f60708",
    "title": "Learn Express and Mongoose",
    "description": "Build and test the Todo REST API",
    "completed": false,
    "createdAt": "2026-12-02T13:50:00.000Z",
    "updatedAt": "2026-12-02T13:50:00.000Z"
  }
}
```

**Update Todo (`PUT /api/todos/:id`)**
```json
{
  "title": "Learn Express and Mongoose",
  "description": "Completed REST endpoints and error middleware"
}
```

**Error Response (`400 Bad Request` / `404 Not Found`)**
```json
{
  "success": false,
  "message": "Todo not found"
}
```

---

## 11. Common Troubleshooting

- **Backend fails to start with `MONGODB_URI is not defined`:**
  Make sure you created `server/.env` from `server/.env.example` and included `MONGODB_URI`.
- **Backend fails with `ECONNREFUSED 127.0.0.1:27017`:**
  Local MongoDB is not running. Start `mongod` / `brew services start mongodb-community`, or switch `MONGODB_URI` to a MongoDB Atlas connection string.
- **CORS error in browser console:**
  Verify `CLIENT_URL` in `server/.env` matches your Vite URL (`http://localhost:5173`) without extra mismatched port numbers.
- **Frontend cannot reach API (`Unable to reach the server`):**
  Confirm the backend is running on port `5000` and `VITE_API_BASE_URL` in `client/.env` points to `http://localhost:5000/api`. Restart Vite after editing `client/.env`.
"# docker-to-do" 
