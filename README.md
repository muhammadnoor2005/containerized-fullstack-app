# Podman Practice Stack 🦭

A production-shaped **Podman + systemd** lab for practicing and mastering multi-container application deployment without a daemon.

---

## 🎯 What It Does & Why It Was Built

This project runs a comprehensive microservices-style stack using **Podman Quadlets** — declarative container definitions that systemd manages natively. The stack includes:

- A **Next.js** frontend UI
- An **Express** backend API (with Prisma ORM, Redis, and RabbitMQ integration)
- **PostgreSQL** for relational storage
- **Redis** for fast caching and counters
- **RabbitMQ** as a message broker (with native Prometheus plugin)
- A full **observability layer**: Prometheus, Grafana, and three exporters

**Why it was built:**
This project bridges the gap between basic container tutorials and real-world Linux production deployments. Instead of relying on a Docker daemon or Compose CLI, it uses the Podman + systemd approach — the same pattern used on modern production Linux servers. By working through this stack, developers practice:

- Writing **Podman Quadlets** (`.container`, `.volume`, `.network` unit files)
- Letting **systemd** control container lifecycle, startup ordering, and restart behaviour
- Rootless containers and their security advantages
- Persistent named volumes, custom bridge networks, and health checks
- Database migrations, message queues, caches, and full observability

---

## 🏗️ Architecture

### System Diagram

```mermaid
flowchart LR
    %% Client Layer
    Browser["Browser / Client"] --> Frontend["Next.js Frontend\n:3000"]

    %% App Layer
    Frontend --> Backend["Express Backend API\n:7000"]

    %% Data Layer
    Backend --> Prisma["Prisma ORM"]
    Prisma --> Postgres[("PostgreSQL\n:5432")]
    Backend --> Redis[("Redis Cache\n:6379")]
    Backend --> RabbitMQ[("RabbitMQ\n:5672 / :15672")]

    %% Observability Layer
    Prometheus["Prometheus\n:9090"] --> Backend
    Prometheus --> PostgresExporter["Postgres Exporter"]
    Prometheus --> RedisExporter["Redis Exporter"]
    Prometheus --> RabbitMQExporter["RabbitMQ Prometheus Plugin\n:15692"]
    Prometheus --> NodeExporter["Node Exporter"]

    PostgresExporter --> Postgres
    RedisExporter --> Redis
    RabbitMQExporter --> RabbitMQ

    Grafana["Grafana\n:3001"] --> Prometheus
```

### Quadlet → systemd Relationship

```
quadlets/
├── podman-net.network          →  systemd creates a named Podman bridge network
├── postgres-data.volume        →  systemd creates a named volume for Postgres
├── redis-data.volume           →  systemd creates a named volume for Redis
├── rabbitmq-data.volume        →  systemd creates a named volume for RabbitMQ
├── prometheus-data.volume      →  systemd creates a named volume for Prometheus
├── grafana-data.volume         →  systemd creates a named volume for Grafana
├── postgres.container          →  systemd manages the Postgres container
├── redis.container             →  systemd manages the Redis container
├── rabbitmq.container          →  systemd manages the RabbitMQ container
├── postgres-exporter.container →  systemd manages the Postgres exporter
├── redis-exporter.container    →  systemd manages the Redis exporter
├── node-exporter.container     →  systemd manages the Node exporter
├── backend.container           →  systemd manages the Express API
├── frontend.container          →  systemd manages the Next.js app
├── prometheus.container        →  systemd manages Prometheus
└── grafana.container           →  systemd manages Grafana
```

Each `.container` file is a declarative unit file read by `podman-systemd-generator` and translated into a real systemd service. Startup ordering and dependency management are expressed using `Wants=` / `After=` directives — no Compose CLI required.

### Services Overview

| Service | Port(s) | Image | Purpose |
| --- | ---: | --- | --- |
| **frontend** | `3000` | `localhost/practice-frontend:latest` | Next.js UI — stack status and test events |
| **backend** | `7000` | `localhost/practice-backend:latest` | Express API — Prisma, Redis, RabbitMQ, metrics |
| **postgres** | `5432` | `postgres:18-alpine` | Relational storage, persisted via named volume |
| **redis** | `6379` | `redis:8-alpine` | In-memory cache and counters, persisted via AOF |
| **rabbitmq** | `5672`, `15672`, `15692` | `rabbitmq:4-management-alpine` | Message broker, management UI, Prometheus plugin |
| **prometheus** | `9090` | `prom/prometheus:v3` | Centralised metrics scraping and storage |
| **grafana** | `3001` | `grafana/grafana` | Interactive dashboards, pre-provisioned |
| **postgres-exporter** | — | `bitnami/postgres-exporter` | Exposes Postgres metrics to Prometheus |
| **redis-exporter** | — | `oliver006/redis_exporter` | Exposes Redis metrics to Prometheus |
| **node-exporter** | — | `prom/node-exporter` | Exposes host OS metrics to Prometheus |

---

## 🚀 Running the Project (Local Development)

### Prerequisites

- **Podman** ≥ 4.4 (Quadlets require Podman 4.4+) — [install guide](https://podman.io/docs/installation)
- **systemd** user session enabled (`loginctl enable-linger $USER`)
- Podman socket enabled for your user:
  ```bash
  systemctl --user enable --now podman.socket
  ```

### Step 1 — Build the Application Images

The frontend and backend use local multi-stage Dockerfiles. Build them with Podman before deploying:

```bash
# Build the backend image
podman build -t localhost/practice-backend:latest ./backend

# Build the frontend image
podman build -t localhost/practice-frontend:latest ./frontend
```

### Step 2 — Configure Environment Variables

Review and populate the `.env` files before starting any services:

```bash
# Root .env — shared by Postgres, Redis, RabbitMQ, Grafana
cp .env.example .env && nano .env

# Backend .env — DATABASE_URL, Redis URL, RabbitMQ URL, etc.
cp backend/.env.example backend/.env && nano backend/.env

# Frontend .env — NEXT_PUBLIC_API_BASE_URL
cp frontend/.env.example frontend/.env && nano frontend/.env
```

> **Important:** The `EnvironmentFile=` paths in the quadlet files reference absolute paths under `%h` (your home directory). Verify the paths inside `quadlets/*.container` match your actual project location if you cloned it somewhere different.

### Step 3 — Deploy the Stack

Run the provided deploy script to install Quadlets into systemd and start all services:

```bash
chmod +x deploy.sh
./deploy.sh
```

The script:
1. Copies all files from `quadlets/` → `~/.config/containers/systemd/`
2. Runs `systemctl --user daemon-reload` (triggers `podman-systemd-generator`)
3. Starts all 10 services in dependency order

### Step 4 — Verify the Stack

```bash
# View all running Podman containers
podman ps

# Check the status of a specific service
systemctl --user status backend.service

# Follow logs from any container
podman logs -f practice-backend

# Or via systemd journal
journalctl --user -u backend.service -f
```

### Step 5 — Access the Services

| Interface | URL |
| --- | --- |
| **Frontend App** | [http://localhost:3000](http://localhost:3000) |
| **Backend Health** | [http://localhost:7000/health](http://localhost:7000/health) |
| **RabbitMQ Dashboard** | [http://localhost:15672](http://localhost:15672) *(creds from `.env`)* |
| **Prometheus** | [http://localhost:9090](http://localhost:9090) |
| **Grafana** | [http://localhost:3001](http://localhost:3001) *(creds from `.env`)* |

---

## 🌐 Deployment Instructions (Linux Server)

### Step 1 — Transfer the Repository

```bash
git clone <your-repo-url> ~/podman-stack
cd ~/podman-stack
```

### Step 2 — Harden Secrets

Replace all default credentials in the three `.env` files with strong, unique passwords. Never use the example defaults on a server.

### Step 3 — Enable Lingering (Run Without a Login Session)

For containers to survive logout and start at boot, enable lingering for your user:

```bash
loginctl enable-linger $USER
```

### Step 4 — Build Images on the Server

```bash
podman build -t localhost/practice-backend:latest ./backend
podman build -t localhost/practice-frontend:latest ./frontend
```

### Step 5 — Deploy

```bash
chmod +x deploy.sh
./deploy.sh
```

Systemd will now manage the containers as user services, auto-restarting them on failure and bringing them up at every boot — no daemon, no root privileges required.

### Step 6 — Network Security

Use a firewall (`ufw`, `firewalld`) or a reverse proxy (Nginx, Caddy) to limit public exposure. Only the frontend (`3000`) and backend (`7000`) should be reachable externally. Internal services — Postgres, Redis, RabbitMQ, Prometheus — should be firewall-blocked from the public interface.

### Step 7 — Data Persistence & Backups

Named volumes are stored under `~/.local/share/containers/storage/volumes/`. Schedule regular backups using `podman volume export` for critical volumes:

```bash
podman volume export postgres-data > postgres_backup_$(date +%F).tar
```

---

## 🛑 Tearing Down the Stack

```bash
chmod +x teardown.sh
./teardown.sh
```

The teardown script:
1. Stops all 10 systemd user services
2. Removes all Quadlet files from `~/.config/containers/systemd/`
3. Reloads the systemd daemon

> **Note:** Volumes are **not** deleted by the teardown script. Your persisted data (Postgres, Redis, etc.) is safe. To also wipe volumes:
> ```bash
> podman volume rm postgres-data redis-data rabbitmq-data prometheus-data grafana-data
> ```

---

## 🔬 Testing the Backend API

```bash
# Health check
curl http://localhost:7000/health

# System status (Postgres, Redis, RabbitMQ connectivity)
curl http://localhost:7000/status

# Create a practice event (writes to Postgres, Redis, and RabbitMQ)
curl -X POST http://localhost:7000/practice \
  -H 'Content-Type: application/json' \
  -d '{"message":"hello podman"}'

# Raw Prometheus metrics
curl http://localhost:7000/metrics
```

The `POST /practice` endpoint exercises the entire data layer in one request: it creates a `PracticeEvent` in Postgres via Prisma, increments a Redis counter, publishes a message to RabbitMQ, and updates Prometheus counters.

---

## 🧠 Technical Decisions & Rationale

| Decision | Rationale |
| --- | --- |
| **Podman Quadlets over Compose** | Quadlets integrate directly with systemd — no separate daemon process. Containers become real systemd units with `Restart=`, `After=`, journald logging, and `systemctl enable` boot behaviour out of the box. |
| **Rootless Podman** | All containers run as your non-root user. A compromised container cannot escalate to root on the host. This is the recommended production posture for single-server deployments. |
| **`Wants=` / `After=` for startup ordering** | Systemd natively handles dependency ordering. The backend declares `Wants=postgres.service redis.service rabbitmq.service` so systemd starts them first and restarts the backend if a dependency fails. |
| **`Restart=on-failure` for the backend** | If Postgres isn't fully ready when the backend starts, the container exits and systemd immediately retries. This is a clean alternative to `healthcheck` + `depends_on: condition: service_healthy` from Compose. |
| **`Restart=always` for stateful services** | Postgres, Redis, and RabbitMQ use `Restart=always` to guarantee they survive transient failures without manual intervention. |
| **`:Z` SELinux volume labels** | All volume mounts use the `:Z` relabelling flag so SELinux (on Fedora/RHEL systems) grants the container the correct context to read/write the volume. Omitting this causes silent permission errors. |
| **Named volumes over bind mounts** | Named volumes are managed by Podman, portable via `podman volume export`, and not exposed to accidental host-side modification. |
| **Pinned image tags** | Major or specific tags are used instead of `:latest` to prevent silent upstream breakage between deploys. |
| **Multi-stage builds** | The frontend and backend Dockerfiles use multi-stage builds with Alpine base images to produce small, minimal runtime images with a reduced attack surface. |
| **Native RabbitMQ Prometheus plugin** | The built-in `rabbitmq_prometheus` plugin is enabled at startup, eliminating the need for an extra third-party exporter container. |
| **Pre-provisioned Grafana** | Prometheus data sources and dashboards are provisioned via config files mounted into Grafana, so the observability stack is ready immediately after `./deploy.sh` with no manual UI setup. |
| **Automated Prisma migrations** | Migrations run automatically when the backend container starts. This is pragmatic for a learning stack. *(In strict production, migrations should run as a separate, ordered release step before the application starts.)* |

---

## 🚀 Potential Improvements

| Area | Improvement |
| --- | --- |
| **Secret Management** | Replace `.env` files with `podman secret` or an external secret manager (e.g. HashiCorp Vault) to avoid storing credentials in flat files. |
| **Quadlet `HealthCmd=`** | Add `HealthCmd=` entries to Redis and RabbitMQ quadlets for richer health-check semantics visible via `podman healthcheck run`. |
| **Background Worker** | Add a dedicated backend worker Quadlet that consumes and processes RabbitMQ messages, separating queue consumption from the API process. |
| **Alerting** | Integrate Alertmanager with Prometheus and wire up alert rules for service downtime, high error rates, and queue depth. |
| **Reverse Proxy + TLS** | Deploy Caddy or Nginx as a quadlet in front of the frontend and backend, with automatic TLS via Let's Encrypt for a proper HTTPS setup. |
| **Image Registry** | Push built images to a private registry (e.g. GitHub Container Registry) so the server can pull images via `podman pull` instead of building locally. |
| **CI/CD Pipeline** | Add a GitHub Actions workflow for linting, building, image vulnerability scanning (Trivy), and automatic image pushes on merge. |
| **Integration Tests** | Write integration tests using Testcontainers to spin up ephemeral Podman containers and validate the full data path in CI. |
| **Pod Grouping** | Consider grouping tightly coupled containers (e.g. backend + its exporters) into a Podman **Pod** Quadlet for shared network namespace and simpler lifecycle management. |
