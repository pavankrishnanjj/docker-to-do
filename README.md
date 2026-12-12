# TaskFlow: Dockerised Full-Stack Todo App on AWS

A React, Express and MongoDB todo app, containerised with Docker and deployed to AWS EC2 through a GitHub Actions pipeline. Built during the Industry Immersion Program on DevOps at NeST Digital Academy (December 2026).

The app itself is simple on purpose. This project is about getting it from a laptop to a running server reliably: containers, private networking, an automated pipeline and a locked-down AWS setup.

---

## Architecture

```
                 GitHub (push to main)
                          │
                          ▼
        GitHub Actions: build images in parallel
                          │
                          ▼
     Amazon ECR (todo-frontend, todo-backend, tagged by commit SHA)
                          │  pull
                          ▼
EC2 (security group allows only 22 and 80)
┌──────────────────────────────────────────────────────────────┐
│  host Nginx :80                                              │
│      │                                                       │
│      ▼                                                       │
│  frontend container (127.0.0.1:3000)                         │
│  Nginx serves the React build and proxies /api               │
│      │          private Docker network "todo-net"            │
│      ▼                                                       │
│  backend container :3001  ──▶  mongodb container :27017      │
│  (Express, non-root user)      (data in a named volume)      │
└──────────────────────────────────────────────────────────────┘
```

Only the frontend container publishes a port, and only on `127.0.0.1`. The API and the database have no published ports in production.

---

## DevOps highlights

**Docker**
- Multi-stage frontend build: Node builds the Vite app, and only the static files ship in an `nginx:alpine` image.
- The backend image installs production dependencies only (`npm ci --omit=dev`) and runs as the non-root `node` user.
- Healthchecks control startup order: MongoDB, then the API, then the frontend. `/api/health` returns `503` until the database is connected.
- MongoDB data lives in a named volume, so it survives restarts and redeploys.

**Networking**
- The frontend's Nginx reverse-proxies `/api` to the backend, so the browser talks to a single origin.
- The backend and MongoDB are reachable only on the private Docker network.

**CI/CD** ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml))
- Every push to `main` builds both images in parallel, with layer caching.
- Images are pushed to ECR tagged with the commit SHA and scanned for vulnerabilities on push.
- The deploy job copies the production compose file to EC2, pulls the images, waits for healthchecks and smoke-tests `/api/health`.
- A concurrency lock prevents overlapping deploys. Rollback means re-running an earlier successful workflow run.

**AWS security**
- The pipeline uses an IAM user with a least-privilege policy limited to the `todo-*` ECR repositories.
- The EC2 instance stores no AWS keys. The pipeline passes it a short-lived ECR login token on each deploy.
- Runtime configuration comes from GitHub Secrets and is written to the server with `600` permissions.

Full setup steps (IAM policy, EC2, host Nginx, secrets, rollback, backups, HTTPS) are in [DEPLOYMENT.md](DEPLOYMENT.md).

---

## Run it locally with Docker

Requires Docker with the Compose plugin.

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- API: http://localhost:3001/api (health check: `/api/health`)
- MongoDB: bound to `127.0.0.1:27017` only, for tools like MongoDB Compass

Ports can be changed with `FRONTEND_PORT`, `BACKEND_PORT` and `MONGO_PORT`, e.g. `FRONTEND_PORT=8080 docker compose up --build`.

## Run it without Docker

Requires Node.js 18+ and a MongoDB instance (local or Atlas).

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env

cd server && npm install && npm run dev     # API on http://localhost:5000
cd client && npm install && npm run dev     # app on http://localhost:5173
```

---

## Tech stack

- **Frontend:** React 18, Vite 5, plain CSS, served by Nginx
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB 8
- **DevOps:** Docker, Docker Compose, GitHub Actions, Amazon ECR, Amazon EC2, VPC and security groups

## App features

- Create, edit, complete and delete todos, with a confirmation before delete
- Filter by all, pending and completed, with live counts and a progress bar
- Validation on both frontend and backend, and consistent JSON error responses

## API

| Method   | Endpoint                | Purpose                                   |
| -------- | ----------------------- | ----------------------------------------- |
| `GET`    | `/api/health`           | API and database status                   |
| `GET`    | `/api/todos`            | List todos (newest first)                 |
| `GET`    | `/api/todos/:id`        | Get one todo                              |
| `POST`   | `/api/todos`            | Create a todo (`title`, `description`)    |
| `PUT`    | `/api/todos/:id`        | Update `title` and/or `description`       |
| `PATCH`  | `/api/todos/:id/toggle` | Toggle `completed`                        |
| `DELETE` | `/api/todos/:id`        | Delete a todo                             |

## Project structure

```text
.
├── .github/workflows/deploy.yml   # CI/CD: build, push to ECR, deploy to EC2
├── docker-compose.yml             # local stack (builds images)
├── docker-compose.prod.yml        # production stack (pulls images from ECR)
├── DEPLOYMENT.md                  # AWS and pipeline setup guide
├── client/                        # React app, Dockerfile, nginx.conf
└── server/                        # Express API, Dockerfile
```

## Acknowledgements

Thanks to Tijo T Joseph for his guidance through the program, and to NeST Digital Academy for the opportunity.
