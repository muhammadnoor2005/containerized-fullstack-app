# Docker Practice Stack 🐳

Welcome to the **Docker Practice Stack**, a production-shaped Docker Compose lab designed for practicing and mastering multi-container application development. 

## 🎯 What it does and Why it was built

This project runs a comprehensive microservices-style stack locally, including a minimal Next.js frontend, an Express backend API, PostgreSQL with Prisma ORM, Redis, RabbitMQ, Prometheus, Grafana, and various service exporters on a dedicated bridge network. 

**Why it was built:**  
This project exists to make Docker and modern deployment fundamentals concrete. It bridges the gap between basic tutorials and real-world production environments. By using this stack, developers can practice and experiment with:
- Docker images and multi-stage builds.
- Container health checks and service discovery.
- Persistent volumes and data management.
- App-to-app networking and environment variable configuration.
- Database migrations, queues, caches, and comprehensive observability.

## 🏗️ Architecture

Below is the architectural diagram of the system showing how the services interact with each other and the observability layer.

```mermaid
flowchart LR
    %% Core App
    Browser[Browser / Client] --> Frontend[Next.js Frontend]
    Frontend --> Backend[Express Backend API]
    
    %% Databases & Queues
    Backend --> Prisma[Prisma ORM]
    Prisma --> Postgres[(PostgreSQL)]
    Backend --> Redis[(Redis Cache)]
    Backend --> RabbitMQ[(RabbitMQ Queue)]

    %% Observability Stack
    Prometheus[Prometheus] --> Backend
    Prometheus --> PostgresExporter[Postgres Exporter]
    Prometheus --> RedisExporter[Redis Exporter]
    Prometheus --> RabbitMQExporter[RabbitMQ Prometheus Plugin]
    Prometheus --> NodeExporter[Node Exporter]
    
    PostgresExporter --> Postgres
    RedisExporter --> Redis
    RabbitMQExporter --> RabbitMQ
    
    Grafana[Grafana] --> Prometheus
```

### Services Overview

| Service | Port | Purpose |
| --- | ---: | --- |
| **frontend** | `3000` | Next.js UI for viewing the stack status and creating test events. |
| **backend** | `7000` | Express API utilizing Prisma, Redis, RabbitMQ, and exposing Prometheus metrics. |
| **postgres** | `5432` | Relational storage. Data is persisted in a `postgres_data` volume. |
| **redis** | `6379` | Fast cache/counter storage. Data is persisted in a `redis_data` volume. |
| **rabbitmq** | `5672`, `15672` | Message broker, management UI, and Prometheus metrics. |
| **prometheus**| `9090` | Centralized metrics collection. Data is persisted in a `prometheus_data` volume. |
| **grafana** | `3001` | Interactive metrics dashboards. Data is persisted in a `grafana_data` volume. |

---

## 🚀 Running the Project (Local Development)

Follow these step-by-step instructions to get the project running on your local machine:

**Step 1: Prerequisites**
- Install [Docker Engine](https://docs.docker.com/engine/install/) or [Docker Desktop](https://www.docker.com/products/docker-desktop/). Ensure Docker Compose v2 is available.

**Step 2: Environment Configuration**
- Review the `.env.example` files located in the `frontend`, `backend`, and the root directory.
- Create `.env` files based on these templates to customize passwords and settings if necessary.

**Step 3: Start the Stack**
- Build the images and start the containers in detached mode:
```bash
docker compose up --build -d
```

**Step 4: Access the Services**
Once the containers are running and healthy, you can access the applications via the following URLs:
- **Frontend App:** [http://localhost:3000](http://localhost:3000)
- **Backend Health Check:** [http://localhost:7000/health](http://localhost:7000/health)
- **RabbitMQ Dashboard:** [http://localhost:15672](http://localhost:15672) *(Credentials from `.env`)*
- **Prometheus Dashboard:** [http://localhost:9090](http://localhost:9090)
- **Grafana Dashboards:** [http://localhost:3001](http://localhost:3001) *(Credentials from `.env`)*

**Managing the Stack:**
- To view logs: `docker compose logs -f`
- To stop containers while keeping your data intact: `docker compose down`
- To stop containers and **wipe all persisted data** (factory reset): `docker compose down -v`

### Testing the Backend API
You can interact with the backend API directly using `curl`:
```bash
# Check service health
curl http://localhost:7000/health

# Get current system status
curl http://localhost:7000/status

# Create a practice event
curl -X POST http://localhost:7000/practice \
  -H 'Content-Type: application/json' \
  -d '{"message":"hello docker"}'

# View raw Prometheus metrics
curl http://localhost:7000/metrics
```
*Note: The `POST /practice` endpoint creates a `PracticeEvent` in Postgres via Prisma, increments a Redis counter, publishes a message to RabbitMQ, and updates Prometheus metrics.*

---

## 🌐 Deployment Instructions

For a single VM or learning server deployment:

**Step 1: Code Transfer**
- Clone or securely copy the repository to your production server.

**Step 2: Secure Secrets**
- Replace all default credentials in the three `.env` files with strong, secure passwords. Do not use the defaults in production!

**Step 3: Network Security**
- Restrict public ports using a firewall (e.g., UFW) or a reverse proxy. In a production environment, you should only expose the frontend and the intended API routes. Internal services (Databases, Prometheus) should not be publicly accessible.

**Step 4: Launch**
- Run the stack in detached mode:
```bash
docker compose up --build -d
docker compose ps
```

**Step 5: Data Backups**
- Implement an automated backup strategy for Docker named volumes, particularly `postgres_data`, `rabbitmq_data`, and `grafana_data`.

*For orchestration platforms (Kubernetes, ECS): Treat this Compose file as a learning baseline. Move secrets into a Secret Manager, utilize managed cloud databases (RDS, ElastiCache) where possible, and execute application database migrations as an independent deployment step.*

---

## 🧠 Technical Decisions & Rationale

- **Pinned Image Tags:** Used major or exact image tags instead of floating `latest` (verified May 2026). This prevents the stack from unexpectedly breaking due to major upstream upgrades. *(Note: Grafana uses `13.0.1-ubuntu` as newer `13.1.0-*` tags were pre-release builds).*
- **Multi-Stage Builds & Alpine:** Utilized multi-stage builds and Alpine Linux base images for the frontend and backend to drastically reduce the final runtime image sizes and minimize the security attack surface.
- **Dedicated Bridge Network:** Implemented a custom bridge network to enable reliable container-to-container communication using Compose DNS names (e.g., `postgres`, `backend`).
- **Robust Health Checks:** Configured health checks on stateful services. The backend is instructed to wait for database and message queue dependencies to become perfectly healthy before starting.
- **Automated Prisma Migrations:** Prisma migrations are triggered automatically on the backend container's start. This is a beginner-friendly approach for this lab. *(In a strict production environment, migrations should be isolated to a separate release job).*
- **Native RabbitMQ Metrics:** Utilized the built-in `rabbitmq_prometheus` plugin to export metrics, avoiding the need for an additional, potentially stale standalone exporter container.
- **Pre-provisioned Observability:** Prometheus and Grafana are configured via file provisioning so dashboards and data sources are immediately available without any manual UI setup.

---

## 🚀 Potential Improvements

With further development, this stack could be enhanced by:
- **Testing:** Adding integration tests utilizing Testcontainers.
- **Background Processing:** Introducing a dedicated backend worker container to actively consume and process RabbitMQ messages.
- **Enhanced Monitoring:** Adding robust alert rules (e.g., Alertmanager) and richer Grafana dashboards.
- **Reverse Proxy & TLS:** Implementing TLS and a reverse proxy such as Traefik, Nginx, or Caddy for secure routing and automatic SSL certificates.
- **Secret Management:** Replacing `.env` demo passwords with native Docker Secrets or integrating an external Secret Manager (like HashiCorp Vault).
- **CI/CD Pipelines:** Adding Continuous Integration checks for code linting, automated builds, image vulnerability scanning, and Docker Compose syntax validation.
