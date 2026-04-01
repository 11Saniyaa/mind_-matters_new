# Mind Matters (Simple Local Setup)

This version is configured for **simple local use** so anyone can clone and run it without installing MySQL.

## 1) Clone

```bash
git clone https://github.com/11Saniyaa/mind_matters.git
cd mind_matters
```

## 2) Start backend

```bash
cd mindmatters_backend
npm install
npm start
```

- Backend runs at: `http://localhost:5000`
- Local database file is created automatically at: `mindmatters_backend/data/mindmatters.sqlite`

## 3) Start frontend (new terminal)

```bash
cd mindmatters_frontend
npm install
npm start
```

- Frontend runs at: `http://localhost:3000`
- It connects to backend at `http://localhost:5000` by default.

## Optional env values (backend)

Create `.env` in `mindmatters_backend` only if needed:

```env
PORT=5000
JWT_SECRET=your-secret
DB_DIR=./data
DB_FILE=./data/mindmatters.sqlite
```
