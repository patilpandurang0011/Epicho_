# EpiCho Deployment & Ubuntu Operations Guide

## 1. Ubuntu 24.04 / 22.04 Setup & Operations (12-Step Checklist)

1. **Check existing dependencies:**
   ```bash
   python3 --version   # Python 3.12+
   node --version      # Node.js 20+
   npm --version
   docker --version
   docker compose version
   psql --version      # PostgreSQL 16+
   ```
   Install missing OS packages:
   ```bash
   sudo apt update && sudo apt install -y python3-venv python3-dev libpq-dev postgresql postgresql-contrib redis-server ffmpeg nginx
   ```

2. **Clone or update the repository:**
   ```bash
   git clone https://github.com/patilpandurang0011/Epicho_.git
   # Or inside an existing clone:
   git pull origin main
   ```

3. **Enter the repository root:**
   ```bash
   cd Epicho_   # or your actual repository root directory
   ```

4. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Generate strong secrets for POSTGRES_PASSWORD, JWT_SECRET, and FIELD_ENCRYPTION_KEY:
   openssl rand -hex 32
   ```
   Replace all placeholder values in `.env`. Keep `.env` private; it is excluded from Git.

5. **Start Docker services:**
   ```bash
   docker compose config
   docker compose up -d --build
   ```

6. **Run database migrations:**
   ```bash
   docker compose exec backend alembic upgrade head
   ```
   (Or locally with venv: `cd backend && ./venv/bin/alembic upgrade head`.)

7. **Create a development admin account safely:**
   Register a user via `/register` or `POST /api/v1/auth/register`, then promote/assign the admin role in PostgreSQL or via an existing Super Admin invitation (`/api/v1/admin/users/{user_id}/roles`). Never hardcode admin credentials in source files or use development seed accounts in production.

8. **Start the frontend and backend (non-Docker local dev):**
   - Backend: `cd backend && ./venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload`
   - Frontend: `cd frontend && npm run dev`

9. **Check application health:**
   ```bash
   curl -s http://127.0.0.1:8000/health
   curl -I http://127.0.0.1:3000
   ```

10. **View logs:**
    ```bash
    docker compose logs -f backend frontend postgres redis
    ```

11. **Stop services:**
    ```bash
    docker compose down
    ```

12. **Update the application:**
    ```bash
    git pull origin main
    docker compose up -d --build
    docker compose exec backend alembic upgrade head
    ```

---

## 2. Production Security, Reverse Proxy & Recovery

1. **Domain & Reverse Proxy (Nginx + HTTPS):**
   - Use `infrastructure/nginx/epicho.conf` as the Nginx reverse proxy template in front of ports `3000` (frontend) and `8000` (backend).
   - Provision TLS certificates with Certbot / Let's Encrypt (`certbot --nginx -d yourdomain.com`).
   - Do not expose development servers or database/Redis ports directly to the public internet (`docker-compose.yml` binds ports to `127.0.0.1` only).

2. **Firewall Configuration (UFW):**
   ```bash
   sudo ufw default deny incoming
   sudo ufw default allow outgoing
   sudo ufw allow OpenSSH
   sudo ufw allow 'Nginx Full'
   sudo ufw enable
   ```

3. **Secret & Environment Hardening:**
   - Set `ENVIRONMENT=production` and `ALLOW_SANDBOX_PAYMENTS=false`.
   - Set `CORS_ALLOWED_ORIGINS` and `FRONTEND_BASE_URL` to explicit `https://` origins.
   - Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` for cryptographic payment & webhook verification.
   - Generate strong `JWT_SECRET` and `FIELD_ENCRYPTION_KEY` (32+ chars) for DPDP-compliant encryption of `allergies_encrypted` and `health_conditions_encrypted`.
   - Configure `SMTP_HOST`, `SMTP_FROM`, and SMTP credentials for transactional verification and password-recovery emails.
   - Enable TOTP MFA for all administrative staff roles via `/settings` or `/api/v1/auth/mfa/setup`.

4. **Database Backups & Recovery:**
   - Schedule automated daily backups:
     ```bash
     pg_dump -U epicho -h 127.0.0.1 epicho | gzip > /var/backups/epicho/epicho_$(date +%F).sql.gz
     ```
   - Back up the database before applying Alembic migrations to an existing installation.
   - To restore from backup:
     ```bash
     gunzip -c /var/backups/epicho/epicho_YYYY-MM-DD.sql.gz | psql -U epicho -h 127.0.0.1 epicho
     ```

5. **Monitoring:**
   - Poll `GET /health` to monitor API, PostgreSQL (`database: connected`), and Redis status.
   - Retain structured Nginx access/error logs and `docker compose logs` with logrotate.
