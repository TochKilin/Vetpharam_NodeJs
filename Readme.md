# VetPharma

VetPharma is organized as two separate applications:

- `frontend/` — React + Vite web app
- `backend/` — Node.js + Express API and database seed

## Start the API

```powershell
cd backend
npm install
npm run dev
```

The API listens on `http://localhost:3000` by default. Configure database and JWT values in `backend/.env`.

## Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. See the README in each application folder for more details.

Password recovery requires applying `backend/migrations/001_password_resets.sql`. For local development without email, the API prints a reset link in its terminal; production email delivery uses the SMTP settings listed in `backend/.env.example`.
