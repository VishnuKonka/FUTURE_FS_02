# LeadFlow CRM

A production-ready, full-stack Client Lead Management System built with React, Node.js, Express, and MongoDB.

---

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + Framer Motion + Recharts
- **Backend**: Node.js + Express
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (httpOnly cookies)
- **Drag & Drop**: @hello-pangea/dnd (Kanban)

---

## Project Structure

```
crm/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── components/      # Reusable UI components
│       ├── pages/           # Route-level pages
│       ├── hooks/           # Custom React hooks
│       ├── services/        # Axios API layer
│       ├── context/         # Auth + Theme context
│       └── utils/           # Helpers, constants
└── server/                  # Express backend
    ├── controllers/         # Route handlers
    ├── models/              # Mongoose schemas
    ├── routes/              # Express routers
    ├── middleware/          # Auth middleware
    └── config/              # DB connection
```

---

## Environment Variables

### Server (`server/.env`)

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/crm-db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Client (`client/.env`)

```env
VITE_API_URL=http://localhost:5000
```

---

## Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

```bash
# Server
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Client
cd ../client
echo "VITE_API_URL=http://localhost:5000" > .env
```

### 3. Seed Admin User

```bash
cd server
node utils/seed.js
# Creates: admin@crm.com / admin123
```

### 4. Run Development Servers

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## API Endpoints

| Method | Endpoint              | Description          | Auth |
|--------|-----------------------|----------------------|------|
| POST   | /api/auth/register    | Register admin       | No   |
| POST   | /api/auth/login       | Login                | No   |
| POST   | /api/auth/logout      | Logout               | No   |
| GET    | /api/auth/me          | Get current user     | Yes  |
| GET    | /api/leads            | List leads (filters) | Yes  |
| POST   | /api/leads            | Create lead          | Yes  |
| GET    | /api/leads/stats      | Dashboard stats      | Yes  |
| GET    | /api/leads/:id        | Get single lead      | Yes  |
| PUT    | /api/leads/:id        | Update lead          | Yes  |
| DELETE | /api/leads/:id        | Delete lead          | Yes  |
| POST   | /api/leads/:id/notes  | Add note to lead     | Yes  |

### Query Parameters for GET /api/leads
- `search` — Search by name, email, or company
- `status` — Filter by status (New, Contacted, Qualified, Converted, Lost)
- `source` — Filter by source
- `page` — Page number (default: 1)
- `limit` — Results per page (default: 50)

---

## Features

- **Dashboard** — Stats cards, bar & pie charts, recent leads
- **Lead Table** — Search, filter, sort, paginate
- **Lead Detail** — Full info, notes, activity timeline
- **Add / Edit Lead** — Validated form with all fields
- **Kanban Board** — Drag & drop across status columns
- **Dark Mode** — System-aware, persisted to localStorage
- **CSV Export** — Download all filtered leads
- **Quick Actions** — Email (mailto) and WhatsApp (wa.me) links
- **Delete Modal** — Confirmation before deletion
- **Skeleton Loaders** — Smooth loading states
- **Toast Notifications** — Success/error feedback

---

## Deployment

### Frontend → Vercel

```bash
cd client
npm run build
# Deploy /dist to Vercel
# Set env var: VITE_API_URL=https://your-backend.onrender.com
```

### Backend → Render

1. Create a new **Web Service** on Render
2. Connect your GitHub repo, set root to `/server`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add environment variables from `server/.env`

### MongoDB → Atlas

1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Whitelist `0.0.0.0/0` (or your Render IP)
3. Copy the connection string to `MONGO_URI`

---

## Default Credentials

After running `node utils/seed.js`:

```
Email:    admin@crm.com
Password: admin123
```

⚠️ Change these immediately in production.
