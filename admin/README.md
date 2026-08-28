# gCODE-Hub Admin Dashboard

Standalone admin dashboard for gCODE-Hub. This is an independent React application that integrates with the main backend API.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` from `.env.example`:
```bash
Copy-Item .env.example .env.local
```

3. Run the development server:
```bash
npm run dev
```

The admin will run on `http://localhost:5174`

The backend must be running at `http://localhost:3002` for API requests.

## Building for Production

```bash
npm run build
```

## Integration

- The admin dashboard connects to the backend API at `http://localhost:3002/api` (configurable via `.env.local`)
- Authentication tokens are stored in localStorage
- The admin can be deployed independently or alongside the user frontend

## Project Structure

```
admin/
├── src/
│   ├── pages/
│   │   └── admin/        (Admin pages)
│   ├── layouts/          (Admin layout)
│   ├── components/       (Shared components)
│   ├── hooks/            (Custom hooks including useAuth)
│   ├── services/         (API services)
│   ├── data/             (Mock data)
│   ├── utils/            (Utilities)
│   ├── styles/           (CSS)
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```
