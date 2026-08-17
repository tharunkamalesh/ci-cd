# ShopZen Platform - Production-Grade Full-Stack E-Commerce

ShopZen is a high-performance, Amazon-style full-stack e-commerce marketplace built with React, TypeScript, Tailwind CSS, Express, and PostgreSQL. It is containerized with multi-stage production Dockerfiles and orchestrated with Docker Compose for seamless local development and AWS CI/CD cloud deployment (ECR, EC2, RDS).

---

## 🏗️ Project & Docker Architecture

```text
                               ┌────────────────────────┐
                               │   Client Web Browser   │
                               └───────────┬────────────┘
                                           │ (Port 3000)
                                           ▼
                       ┌───────────────────────────────────────┐
                       │  Frontend Container (Nginx Alpine)    │
                       │  - Serves React/Vite SPA              │
                       │  - Reverse-proxies /api/ to backend   │
                       └───────────────────┬───────────────────┘
                                           │ (Internal: port 5000)
                                           ▼
                       ┌───────────────────────────────────────┐
                       │  Backend Container (Node.js Alpine)   │
                       │  - Express REST API with TypeScript   │
                       │  - JWT & Zod Validation               │
                       └───────────────────┬───────────────────┘
                                           │ (Internal: port 5432)
                                           ▼
                       ┌───────────────────────────────────────┐
                       │  Database Container (PostgreSQL 16)   │
                       │  - Named Persistent Volume            │
                       │  - Auto-Init Schema                   │
                       └───────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

* **Frontend**: React 18, TypeScript, Tailwind CSS, Vite, Lucide React, Axios, React Router DOM, Nginx
* **Backend**: Node.js, Express.js, TypeScript, PostgreSQL (`pg`), Zod validation, JWT authentication, bcryptjs
* **Database**: PostgreSQL 16 with 13 relational tables, foreign key cascades, and performance indexes
* **DevOps**: Docker, Multi-Stage Builds, Nginx Reverse Proxy, Docker Compose, AWS ECR/EC2/RDS-ready

---

## 🚀 Quick Start with Docker Compose

### Prerequisites
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
* Git

### 1. Clone & Setup Environment
```bash
git clone https://github.com/tharunkamalesh/ci-cd.git
cd ci-cd

# Copy environment variables
cp .env.example .env
```

### 2. Build & Start All Services
```bash
docker compose up --build -d
```

### 3. Verify Container Status & Health
```bash
docker compose ps
```

All 3 containers should be running:
* `shopzen-frontend` $\rightarrow$ `http://localhost:3000`
* `shopzen-backend` $\rightarrow$ `http://localhost:5000`
* `shopzen-postgres` $\rightarrow$ `localhost:5432`

### 4. Seed Database with Sample Catalog (44+ Products)
To populate the 10 departments, 44+ flagship items, seed reviews, and demo users inside the Docker database:

```bash
docker compose exec backend npm run db:seed
```

---

## 🔑 Demo Accounts

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@shopzen.com` | `Admin@123456` | Storefront & Admin Portal (`/admin`) |
| **Customer** | `customer@shopzen.com` | `Customer@123456` | Storefront, Cart, Orders, Checkout |

---

## 🌐 Application URLs

* **Storefront (Frontend)**: [http://localhost:3000](http://localhost:3000)
* **API Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)
* **API Products Endpoint**: [http://localhost:5000/api/products](http://localhost:5000/api/products)
* **Admin Management Portal**: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 📦 Docker Commands Reference

| Action | Command |
| :--- | :--- |
| **Build images** | `docker compose build` |
| **Start in background** | `docker compose up -d` |
| **View real-time logs** | `docker compose logs -f` |
| **View service logs** | `docker compose logs -f backend` or `docker compose logs -f frontend` |
| **Stop all containers** | `docker compose stop` |
| **Stop and remove containers** | `docker compose down` |
| **Reset DB volume & containers** | `docker compose down -v` |
| **Run DB Seed inside container** | `docker compose exec backend npm run db:seed` |

---

## 🔒 Security & Production Best Practices

* **Multi-Stage Builds**: Build tools and dev dependencies are strictly separated from production runtime images, keeping container sizes lightweight.
* **Non-Root Execution**: Backend runs under the non-privileged `node` user.
* **Nginx Reverse Proxy**: Single point of entry for the browser, preventing direct port exposure and eliminating browser CORS issues.
* **Secrets Isolation**: Passwords and JWT keys are supplied exclusively via environment variables and `.env` (which is excluded from Git via `.gitignore`).
* **Volume Persistence**: PostgreSQL data is stored in the named Docker volume `shopzen_postgres_data` and is preserved across container restarts.

---

## ☁️ AWS CI/CD Deployment Architecture

This project is structured for seamless integration with AWS:
1. **GitHub Actions**: Triggers on push to `main` $\rightarrow$ runs test & build stages.
2. **Amazon ECR**: Frontend and Backend multi-stage images are built and pushed to separate ECR repositories.
3. **AWS EC2 / ECS**: Runs the containerized Frontend (Nginx) and Backend (Node.js).
4. **AWS RDS (PostgreSQL)**: Production managed PostgreSQL instance connected via `DATABASE_URL`.

---

## 📄 License
ISC License.
