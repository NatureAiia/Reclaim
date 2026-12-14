# RECLAIM — Production Deployment & DevOps Architecture

## 1. Deployment Topology
RECLAIM is architected for zero-downtime, containerized deployment using Docker, Docker Compose, Nginx reverse proxy, and PostgreSQL.

```
                    Internet (HTTPS 443)
                             │
                             ▼
                    ┌──────────────────┐
                    │  Nginx Gateway   │
                    │  TLS Termination │
                    └────────┬─────────┘
                             │
             ┌───────────────┴───────────────┐
             ▼                               ▼
    ┌─────────────────┐             ┌─────────────────┐
    │  Frontend Web   │             │  FastAPI Server │
    │  (Static/Vite)  │             │  (Port 8000)    │
    └─────────────────┘             └────────┬────────┘
                                             │
                                             ▼
                                    ┌─────────────────┐
                                    │ PostgreSQL 16   │
                                    │ Primary Cluster │
                                    └─────────────────┘
```

---

## 2. Docker Compose Configuration (`docker-compose.yml`)

```yaml
version: '3.8'

services:
  db:
    image: postgres:16-alpine
    container_name: reclaim_postgres
    restart: always
    environment:
      POSTGRES_USER: reclaim_admin
      POSTGRES_PASSWORD: ${DB_PASSWORD:-secure_recovery_password_2026}
      POSTGRES_DB: reclaim_db
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - reclaim_net
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U reclaim_admin -d reclaim_db"]
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: .
      dockerfile: backend.Dockerfile
    container_name: reclaim_api
    restart: always
    environment:
      DATABASE_URL: postgresql+asyncpg://reclaim_admin:${DB_PASSWORD:-secure_recovery_password_2026}@db:5432/reclaim_db
      SECRET_KEY: ${SECRET_KEY}
      ENVIRONMENT: production
      PORT: 8000
    depends_on:
      db:
        condition: service_healthy
    networks:
      - reclaim_net
    expose:
      - "8000"

  frontend:
    build:
      context: .
      dockerfile: frontend.Dockerfile
    container_name: reclaim_web
    restart: always
    networks:
      - reclaim_net
    expose:
      - "80"

  nginx:
    image: nginx:alpine
    container_name: reclaim_gateway
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./deployment/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./certbot/conf:/etc/letsencrypt:ro
      - ./certbot/www:/var/www/certbot:ro
    depends_on:
      - backend
      - frontend
    networks:
      - reclaim_net

volumes:
  pgdata:

networks:
  reclaim_net:
    driver: bridge
```

---

## 3. Nginx Reverse Proxy Configuration (`nginx.conf`)

```nginx
events { worker_connections 1024; }

http {
    include       mime.types;
    default_type  application/octet-stream;
    sendfile      on;
    keepalive_timeout 65;

    # Rate limiting zone for auth endpoints
    limit_req_zone $binary_remote_addr zone=auth_limit:10m rate=5r/m;
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=30r/s;

    server {
        listen 80;
        server_name reclaim.yourdomain.com;
        return 301 https://$host$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name reclaim.yourdomain.com;

        ssl_certificate /etc/letsencrypt/live/reclaim.yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/reclaim.yourdomain.com/privkey.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        # Security Headers
        add_header X-Frame-Options "DENY" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "no-referrer-when-downgrade" always;
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # API Proxy
        location /api/ {
            limit_req zone=api_limit burst=20 nodelay;
            proxy_pass http://backend:8000;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Auth Rate Limiting
        location /api/v1/auth/login {
            limit_req zone=auth_limit burst=3 nodelay;
            proxy_pass http://backend:8000;
        }

        # Static Frontend & PWA
        location / {
            proxy_pass http://frontend:80;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }
    }
}
```

---

## 4. Environment Variables Specification (`.env.example`)

```ini
# Application Core
ENVIRONMENT=production
DEBUG=false
APP_NAME=RECLAIM
APP_URL=https://reclaim.yourdomain.com

# Database Connection
# PostgreSQL for production, or SQLite fallback for local quick-start:
DATABASE_URL=postgresql://reclaim_admin:secure_password@localhost:5432/reclaim_db

# Security & Sessions
SECRET_KEY=generate_with_openssl_rand_hex_32
TOKEN_EXPIRE_DAYS=30

# External AI Service (Optional - system includes built-in offline recovery engine)
AI_PROVIDER=built-in # or openai, anthropic, groq, ollama
AI_API_KEY=your_api_key_here
AI_MODEL_NAME=default
```

---

## 5. Local Development Execution Guide
1. **Backend:**
   ```bash
   python -m uvicorn backend:app --host 127.0.0.1 --port 8000 --reload
   ```
2. **Frontend:**
   ```bash
   npm run dev
   ```
3. Open `http://127.0.0.1:5173` in your browser.

## 6. Vercel Full-Stack Deployment (Frontend + API on one origin)

This is the supported single-deployment setup: both the Vite frontend and the
FastAPI backend run on Vercel, so there is no CORS and cookies work normally.

- **Entry point:** `api/index.py` exports the ASGI `app` from `backend.py`.
- **Routing:** `vercel.json` sends `/api/*` to the function and everything else
  to the Vite SPA. Rewrites preserve the original path, so FastAPI still sees
  `/api/v1/...`.
- **Frontend API base:** `.env.production` sets `VITE_API_BASE_URL=` (empty),
  which makes the client call `/api/v1/...` on its own origin. Do **not** set
  `VITE_API_BASE_URL` to an external host in Vercel - if it is set in the
  dashboard it overrides `.env.production`.

### Required Vercel environment variables

| Variable | Value | Notes |
| --- | --- | --- |
| `SUPABASE_DB_URL` | `postgresql://...` | Persistent storage; the function filesystem is read-only |
| `RECLAIM_COOKIE_SECURE` | `true` | Session cookie over HTTPS |
| `RECLAIM_COOKIE_SAMESITE` | `strict` | Default is fine for same-origin |
| `FRONTEND_ORIGINS` | *(optional)* | Only needed for extra origins; same-origin requests are already allowed |

Vercel does not read the repository `.env` for the Python function, so set
these in the project dashboard (Settings → Environment Variables) and redeploy.

### Deploy

```bash
vercel --prod
```

After the first deploy, open the deployment URL: the public site loads, and
"Enter Demo" signs in to the shared admin demo account.

## 7. Split Deployment: Frontend on Vercel + API on Railway

The frontend can stay on Vercel while the FastAPI backend runs on Railway
(`railway.toml` + `Dockerfile`). In that topology the two are different
origins, so three things must line up:

1. **The Railway service needs a public domain.**
   Railway dashboard → the Reclaim service → Settings → Networking →
   *Generate Domain*. Without it the service is "Unexposed" and every API
   call from the browser fails (the UI shows its generic error message).

2. **The frontend must know the API URL.**
   Set this in Vercel → Settings → Environment Variables, then redeploy:
   ```
   VITE_API_BASE_URL=https://<your-service>.up.railway.app
   ```
   Never leave it at `http://127.0.0.1:8000` for a deployed site.

3. **The backend must accept the Vercel origin and cross-site cookies.**
   Set these on the Railway service:
   ```
   FRONTEND_ORIGINS=https://<your-app>.vercel.app
   RECLAIM_COOKIE_SECURE=true
   RECLAIM_COOKIE_SAMESITE=none
   SUPABASE_DB_URL=postgresql://...
   ```
   `SameSite=None` (with `Secure`) is required for the session cookie to be
   sent between two different domains. Requests from origins not listed in
   `FRONTEND_ORIGINS` are rejected with 403.

4. **The database URL must be IPv4-reachable.**
   Supabase's direct host (`db.<project-ref>.supabase.co`) can resolve to an
   IPv6 address only, which Railway and other IPv4-only hosts cannot reach
   ("Network is unreachable"). Use the **Session Pooler** connection string
   (Supabase dashboard → Connect → Session pooler):
   ```
   SUPABASE_DB_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres
   ```

After changing them, redeploy both services and check the browser console:
the app logs the exact API URL and HTTP status of any failure.

