# ☁️ CloudCraft

A microservices-based marketplace for digital products. Partners publish products, customers buy them through Razorpay, and admins manage partners and payouts. Partners also get AI-generated sales analytics.

## ✨ Features

| Role | What they can do |
|---|---|
| **Customer** | Browse partners and products, pay with Razorpay, download files, receive an email confirmation |
| **Partner** | Google/Firebase sign-in, public profile, create and edit products, dashboard, AI analytics |
| **Admin** | Activate or deactivate partners, view orders, record partner payouts |

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Redux Toolkit, Tailwind CSS, shadcn, Recharts |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB (Mongoose) |
| Cache, sessions, queue | Redis (ioredis, BullMQ) |
| Auth | Firebase Authentication with Redis-backed sessions |
| Payments | Razorpay |
| Email | Nodemailer (Gmail) |
| AI | LangChain with Groq (`openai/gpt-oss-120b`) |
| Containers | Docker |

## 🏗️ Architecture

```mermaid
flowchart TB
    UI["React frontend"] -->|HTTP with session cookie| GW["API Gateway :8000"]
    GW --> AUTH["Auth service :8001"]
    GW --> PROD["Product service :8002"]
    GW --> ORD["Order service :8003"]
    GW --> AI["AI service :8004"]

    AUTH --> DB[("MongoDB")]
    PROD --> DB
    ORD --> DB

    GW --> R[("Redis")]
    AUTH --> R
    PROD --> R
    ORD --> R
    AI --> R

    AUTH --> FB["Firebase"]
    ORD --> RP["Razorpay"]
    ORD --> MAIL["Gmail SMTP"]
    AI --> GROQ["Groq LLM"]
```

The frontend talks only to the gateway. The gateway applies CORS and rate limiting, then proxies each request to a service.

### Gateway routes

| Path | Forwards to | Session check at gateway |
|---|---|---|
| `/api/me` | Handled by gateway | Yes |
| `/api/auth/*` | Auth service | No |
| `/api/product/*` | Product service | Yes |
| `/api/public-product/*` | Product service | No |
| `/api/order/*` | Order service | No |
| `/api/ai/*` | AI service | Yes |

### Rate limits (per 60 seconds)

| Auth | Product | Order | AI | Other |
|---|---|---|---|---|
| 20 | 100 | 20 | 5 | 60 |

## 🔐 Login Flow

```mermaid
sequenceDiagram
    participant U as Browser
    participant F as Firebase
    participant G as Gateway
    participant A as Auth service
    participant R as Redis
    participant M as MongoDB

    U->>F: Sign in
    F-->>U: ID token
    U->>G: POST /api/auth/login
    G->>A: Forward token
    A->>F: Verify token
    A->>M: Find or create user
    A->>R: Save session for 7 days
    A-->>U: Session cookie (via gateway)
```

## 💳 Payment Flow

```mermaid
sequenceDiagram
    participant C as Browser
    participant O as Order service
    participant RP as Razorpay
    participant Q as BullMQ (Redis)
    participant E as Email worker

    C->>O: Create order
    O->>RP: Create Razorpay order
    O-->>C: Order ID and key
    C->>RP: Pay
    RP-->>C: Payment ID and signature
    C->>O: Verify payment
    O->>O: Check HMAC signature
    O->>Q: Add email job
    O-->>C: Payment verified
    C->>C: Request partner and product sales updates
    Q->>E: Process job
    E-->>C: Confirmation email
```

All requests from the browser pass through the gateway. Revenue is split **95% partner, 5% platform**. A payout needs a minimum of ₹10,000 and is recorded in the app with an email notification; it does not transfer money.

## 🤖 AI Analytics

```mermaid
flowchart LR
    A["Partner requests analytics"] --> B{"Cached in Redis?"}
    B -->|Yes| C["Return cached report"]
    B -->|No| D["Ask Groq LLM"]
    D --> E["Build charts data"]
    E --> F["Cache for 10 minutes"]
    F --> C
```

## 📁 Project Structure

```
CloudCraft/
├── backend/
│   ├── gateway/            # API gateway
│   ├── services/
│   │   ├── auth/           # login, partners, admin
│   │   ├── product/        # products, downloads
│   │   ├── order/          # payments, payouts, emails
│   │   └── ai/             # analytics
│   ├── shared/redis/       # shared Redis client
│   └── docker-compose.yml  # Redis
└── frontend/               # React app
```

## 🚀 Getting Started

### Requirements

Node.js, Docker Desktop, MongoDB, and accounts for Firebase, Razorpay and Groq, plus a Gmail app password.

### 1. Clone and start Redis

```bash
git clone https://github.com/Pratyushhirawat/CloudCraft.git
cd CloudCraft/backend
docker compose up -d
npm install
```

### 2. Environment variables

Create a `.env` file in each folder. Never commit these files.

| Folder | Variables |
|---|---|
| `backend/gateway` | `PORT`, `FRONTEND_URL`, `AUTH_SERVICE_URL`, `PRODUCT_SERVICE_URL`, `ORDER_SERVICE_URL`, `AI_SERVICE_URL` |
| `backend/services/auth` | `PORT`, `MONGODB_URI`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` |
| `backend/services/product` | `PORT`, `MONGODB_URI` |
| `backend/services/order` | `PORT`, `MONGODB_URI`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `USER_EMAIL`, `USER_PASS` |
| `backend/services/ai` | `PORT`, `GROQ_API_KEY` |
| `frontend` | `VITE_BACKEND_URL`, `VITE_FIREBASE_API_KEY` |

`REDIS_URL` is optional and defaults to `redis://localhost:6379`.

### 3. Run the backend

Open a separate terminal for each of these folders under `backend/`: `gateway`, `services/auth`, `services/product`, `services/order`, `services/ai`.

```bash
npm install
npm run dev
```

### 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

## 🐳 Docker

Each service has its own Dockerfile. Build from the `backend/` folder:

```bash
docker build -f gateway/Dockerfile -t gateway .
docker run -p 8000:8000 --env-file gateway/.env gateway
```

Inside a container, `localhost` means the container itself. Set `REDIS_URL=redis://host.docker.internal:6379` and use `host.docker.internal` in service URLs.

## 👤 Author

[Pratyushhirawat](https://github.com/Pratyushhirawat)
