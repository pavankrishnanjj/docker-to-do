# Deployment: GitHub Actions → Amazon ECR → EC2

Every push to `main` (or a manual **Run workflow**) runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml):

1. **build**: builds `client/` and `server/` images in parallel and pushes them to ECR as
   `todo-frontend` / `todo-backend`, tagged with the commit SHA and `latest`.
   The ECR repositories are created automatically if they don't exist.
2. **deploy**: copies [docker-compose.prod.yml](docker-compose.prod.yml) to the EC2 instance over SSH,
   logs Docker in to ECR with a short-lived token, pulls the SHA-tagged images, restarts the stack,
   waits for healthchecks and smoke-tests `/api/health`.

```
Browser ──:80──▶ host Nginx ──▶ 127.0.0.1:3000 frontend container (React app, proxies /api)
                                    ──▶ backend :3001 ──▶ mongodb :27017   (private Docker network)
```

## One-time setup

### 1. IAM user for GitHub Actions

Create an IAM user (programmatic access only) with this policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["ecr:GetAuthorizationToken", "sts:GetCallerIdentity"], "Resource": "*" },
    {
      "Effect": "Allow",
      "Action": [
        "ecr:DescribeRepositories", "ecr:CreateRepository",
        "ecr:BatchCheckLayerAvailability", "ecr:BatchGetImage", "ecr:GetDownloadUrlForLayer",
        "ecr:InitiateLayerUpload", "ecr:UploadLayerPart", "ecr:CompleteLayerUpload", "ecr:PutImage"
      ],
      "Resource": "arn:aws:ecr:*:*:repository/todo-*"
    }
  ]
}
```

The EC2 instance needs **no** IAM role or AWS keys: the workflow passes it a 12-hour ECR login token.

### 2. EC2 instance

- **AMI:** Ubuntu 22.04 or 24.04 (the workflow installs Docker + Compose on first deploy).
  t3.small or larger is recommended (MongoDB + the Node build-free stack fit in 2 GB).
- **Security group inbound:** `22` (SSH, ideally from your IP only; GitHub-hosted runners use
  changing IPs, so SSH must be reachable from them) and `80` (HTTP) from anywhere.
  Do **not** open 3001 or 27017.
- Use an **Elastic IP** so the address doesn't change on reboot.
  Nothing else needs to be created on the server: the workflow writes all config on each deploy.

- **Host Nginx** (port 80) proxies to the frontend container on `127.0.0.1:3000`. Create
  `/etc/nginx/sites-available/todo-app`:

  ```nginx
  server {
      listen 80 default_server;
      listen [::]:80 default_server;
      server_name _;            # or your domain

      client_max_body_size 1m;

      location / {
          proxy_pass http://127.0.0.1:3000;
          proxy_http_version 1.1;
          proxy_set_header Host $host;
          proxy_set_header X-Real-IP $remote_addr;
          proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
          proxy_set_header X-Forwarded-Proto $scheme;
      }
  }
  ```

  ```bash
  sudo rm -f /etc/nginx/sites-enabled/default
  sudo ln -s /etc/nginx/sites-available/todo-app /etc/nginx/sites-enabled/todo-app
  sudo nginx -t && sudo systemctl reload nginx
  ```

  Until the first deploy finishes, this returns `502 Bad Gateway`; that is expected.

### 3. GitHub repository secrets

*Settings → Secrets and variables → Actions → New repository secret*

| Secret                  | Value                                                     |
| ----------------------- | --------------------------------------------------------- |
| `AWS_ACCESS_KEY_ID`     | IAM user access key                                       |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret key                                       |
| `AWS_REGION`            | e.g. `ap-south-1`                                         |
| `EC2_HOST`              | EC2 public IP / DNS (Elastic IP)                          |
| `EC2_SSH_KEY`           | Full contents of the instance's `.pem` private key        |
| `EC2_USERNAME`          | *(optional)* defaults to `ubuntu`                         |
| `CLIENT_URL`            | Exact URL users open, e.g. `http://<Elastic IP>` (comma-separate several). Must match, or the backend's CORS check rejects create/update/delete |
| `MONGODB_URI`           | *(optional)* defaults to the bundled container `mongodb://mongodb:27017/todo_app`; set a MongoDB Atlas URI to use a managed DB |

`CLIENT_URL` and `MONGODB_URI` are written to `~/todo-app/.env` (mode 600) on every deploy, so changing a secret takes effect on the next run.

The deploy job uses a `production` environment. GitHub creates it on first run. To require a
manual approval before each deploy, add **Required reviewers** under *Settings → Environments → production*.

## Operations

```bash
# On the server
cd ~/todo-app
sudo docker compose -f docker-compose.prod.yml ps
sudo docker compose -f docker-compose.prod.yml logs -f backend
```

**Rollback:** re-run an earlier successful workflow run (*Actions → run → Re-run jobs*); it redeploys
that commit's SHA-tagged images.

**Data:** MongoDB data lives in the `todo-fullstack_mongo_data` Docker volume on the instance.
Back it up (e.g. EBS snapshots or `mongodump`), or set the `MONGODB_URI` secret to a MongoDB Atlas URI.

**HTTPS:** point a domain at the Elastic IP, set `server_name` in the host Nginx config, run
`sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d your.domain`, open port 443,
then change the `CLIENT_URL` secret to the `https://` URL and re-run the workflow.
