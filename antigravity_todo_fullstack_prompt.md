# Antigravity Prompt: Full-Stack Todo Application

## Role

Act as a senior full-stack JavaScript developer and build a complete,
beginner-friendly Todo application.

Build a working application with: - **Frontend:** React + JavaScript -
**Backend:** Node.js + Express.js - **Database:** MongoDB with
Mongoose - **Language:** JavaScript only - **Node.js module system:**
CommonJS (`require` / `module.exports`)

## Strict requirements

1.  Do not use TypeScript anywhere. Do not create `.ts` or `.tsx` files.
2.  Use JavaScript (`.js` / `.jsx`) for all application code.
3.  Use CommonJS in the backend. Do not set `"type": "module"` in the
    backend `package.json`.
4.  Use React functional components and React Hooks.
5.  Use MongoDB for persistent storage through Mongoose.
6.  Create a clean, maintainable folder structure with clear separation
    of concerns.
7.  Do not leave placeholder functions, TODO comments, or non-working
    buttons.
8.  Implement and test the complete CRUD flow: create, read, update, and
    delete todos.
9.  Keep frontend and backend in separate folders inside one project
    root.
10. Provide clear setup instructions in the root `README.md`.

## Application features

Create a modern, responsive Todo application with the following
features:

### Todo management

-   Add a todo with a title (required).
-   Optionally add a description.
-   View all todos.
-   Edit a todo's title and description.
-   Mark a todo as completed or pending.
-   Delete a todo.
-   Show a confirmation before deleting.
-   Display a useful empty state when there are no todos.

### Filtering and summary

-   Filter todos by:
    -   All
    -   Pending
    -   Completed
-   Show summary counts:
    -   Total todos
    -   Pending todos
    -   Completed todos
-   Update the visible list and counts after every successful operation.

### User experience

-   Build a clean, simple dashboard-style interface.
-   Make the layout responsive for desktop, tablet, and mobile.
-   Show loading indicators while API requests are running.
-   Show clear success and error feedback.
-   Validate required fields on the frontend and backend.
-   Prevent duplicate submissions while a request is in progress.
-   Use accessible labels and sensible keyboard navigation.

Authentication is not required for this version. Do not add login,
registration, roles, or user management.

## Suggested technology choices

### Frontend

-   React with Vite
-   JavaScript and JSX
-   React Hooks (`useState`, `useEffect`)
-   Fetch API or Axios for HTTP requests
-   Plain CSS or CSS modules

Choose one styling approach and use it consistently. Avoid adding a
large UI framework unless it is genuinely needed.

### Backend

-   Node.js
-   Express.js
-   Mongoose
-   `dotenv` for environment variables
-   `cors` for frontend/backend communication
-   `express.json()` for JSON request parsing

Use CommonJS syntax throughout the backend:

``` js
const express = require("express");
const mongoose = require("mongoose");

module.exports = router;
```

Do not use ES module syntax in the backend:

``` js
// Do not use:
import express from "express";
export default router;
```

## Project structure

Create a structure similar to the following. You may add files when
needed, but keep responsibilities separated.

``` text
todo-fullstack/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TodoForm.jsx
│   │   │   ├── TodoItem.jsx
│   │   │   ├── TodoList.jsx
│   │   │   ├── TodoFilters.jsx
│   │   │   └── TodoSummary.jsx
│   │   ├── services/
│   │   │   └── todoService.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── todoController.js
│   ├── models/
│   │   └── Todo.js
│   ├── routes/
│   │   └── todoRoutes.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## MongoDB model

Create a Mongoose model named `Todo` with these fields:

  Field           Type      Rules
  --------------- --------- --------------------------------
  `title`         String    Required, trimmed
  `description`   String    Optional, default empty string
  `completed`     Boolean   Default `false`
  `createdAt`     Date      Automatically managed
  `updatedAt`     Date      Automatically managed

Use Mongoose timestamps so `createdAt` and `updatedAt` are maintained
automatically.

## Backend API requirements

Use the base route `/api/todos`.

Implement these endpoints:

  Method   Endpoint                  Purpose
  -------- ------------------------- ----------------------------------
  GET      `/api/health`             Check whether the API is running
  GET      `/api/todos`              Get all todos
  GET      `/api/todos/:id`          Get one todo
  POST     `/api/todos`              Create a todo
  PUT      `/api/todos/:id`          Update title and/or description
  PATCH    `/api/todos/:id/toggle`   Toggle completed status
  DELETE   `/api/todos/:id`          Delete a todo

### API implementation details

-   Keep route definitions in `routes/`.
-   Keep request handling and business logic in `controllers/`.
-   Keep the Mongoose schema in `models/`.
-   Keep database connection logic in `config/db.js`.
-   Validate MongoDB IDs before querying.
-   Return appropriate HTTP status codes.
-   Return consistent JSON responses.
-   Handle missing records with `404`.
-   Handle invalid input with `400`.
-   Handle unexpected server errors with `500`.
-   Do not expose database credentials or stack traces in production
    responses.

Example success response:

``` json
{
  "success": true,
  "message": "Todo created successfully",
  "data": {
    "_id": "example-id",
    "title": "Learn React",
    "description": "Build a Todo application",
    "completed": false
  }
}
```

Example error response:

``` json
{
  "success": false,
  "message": "Todo not found"
}
```

## Environment configuration

Create `server/.env.example`:

``` env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/todo_app
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Create `client/.env.example`:

``` env
VITE_API_BASE_URL=http://localhost:5000/api
```

-   Load backend environment variables with `dotenv`.
-   Never commit real `.env` files.
-   Add `.env` files to `.gitignore`.
-   Explain how to configure a local MongoDB instance or MongoDB Atlas.
-   Do not hardcode credentials in source files.

## Frontend implementation

Create reusable React components: - `TodoForm`: create and edit a
todo. - `TodoItem`: display one todo with edit, complete, and delete
actions. - `TodoList`: render the filtered todos. - `TodoFilters`:
switch between All, Pending, and Completed. - `TodoSummary`: display
total, pending, and completed counts.

### Frontend behavior

-   Fetch todos when the application loads.
-   Use a service file (`services/todoService.js`) for all API calls.
-   Keep API communication out of presentation components where
    practical.
-   Store todos and UI state using React Hooks.
-   Refresh or update local state after successful API operations.
-   Display API errors in a user-friendly way.
-   Make sure edit mode is easy to understand and can be cancelled.
-   Ensure the completed state is visually distinct.
-   Do not reload the entire browser page after CRUD operations.

## Backend quality and security

-   Use `express.json()` and configure CORS for the frontend origin.
-   Use environment variables for configuration.
-   Connect to MongoDB before accepting normal API traffic.
-   Add a health endpoint that reports API and database status.
-   Use centralized error-handling middleware.
-   Avoid returning sensitive internal error details to the client.
-   Validate and trim user input.
-   Do not accept arbitrary fields from update requests; allow only the
    intended todo fields.
-   Use async/await consistently and handle rejected promises.

## Development scripts

Provide useful scripts in each `package.json`.

Backend scripts should include: - `npm run dev` --- start the server
with a development watcher such as Nodemon. - `npm start` --- start the
server normally.

Frontend scripts should include: - `npm run dev` --- start the Vite
development server. - `npm run build` --- create a production build. -
`npm run preview` --- preview the production build.

Use compatible package versions and include all required dependencies.

## README requirements

Write a complete root `README.md` containing:

1.  Project overview and features.
2.  Technology stack.
3.  Folder structure.
4.  Prerequisites (Node.js, npm, MongoDB).
5.  Installation steps for backend and frontend.
6.  Environment variable setup.
7.  How to start MongoDB locally or configure MongoDB Atlas.
8.  How to run the backend.
9.  How to run the frontend.
10. API endpoint documentation with methods and example request bodies.
11. Common troubleshooting steps.

The README must use the actual scripts, ports, and environment variable
names implemented in the project.

## Build and verification steps

After implementing the application:

1.  Install dependencies in both `server` and `client`.
2.  Verify the backend starts without errors.
3.  Verify the MongoDB connection works.
4.  Test the health endpoint.
5.  Test every Todo API endpoint.
6.  Verify create, list, edit, complete, filter, and delete behavior in
    the browser.
7.  Verify validation and error states.
8.  Run the frontend production build and fix any build errors.
9.  Check the browser console and backend terminal for errors.
10. Fix all issues found before declaring the work complete.

If MongoDB is not available in the environment, still implement the
complete database integration and clearly document how to configure it.
Do not pretend that database tests passed.

## Final response expected from you

When finished, provide:

-   A brief summary of what was built.
-   The final project folder structure.
-   Exact commands to install and run the backend and frontend.
-   The local frontend and backend URLs.
-   The health-check URL and an example API request.
-   Any setup steps the user must complete, especially MongoDB
    configuration.
-   A clear list of tests or build checks that were actually run,
    including any that could not be run.

## Important execution instruction

Do not merely explain how to build the application. Create the actual
project files in the current workspace, implement the working
application, and verify it. Make sensible decisions without asking
unnecessary questions. Keep the code beginner-friendly, readable, and
consistently JavaScript-only.
