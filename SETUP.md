# gCODE-Hub Setup Guide

This guide will help you set up the gCODE-Hub project on your local machine after cloning from GitHub.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **PostgreSQL** (v14 or higher) - [Download here](https://www.postgresql.org/download/)
- **Git** - [Download here](https://git-scm.com/downloads)
- **npm** (comes with Node.js)

## Project Structure

```
gCODE-Hub/
├── backend/      # NestJS API backend
├── frontend/     # React public portal
├── admin/        # React admin panel
└── SETUP.md      # This file
```

## Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd gCODE-Hub
```

## Step 2: Database Setup

### 2.1 Create PostgreSQL Database

Open PostgreSQL and create a new database:

```sql
CREATE DATABASE gcodehub;
```

Or using psql command line:

```bash
psql -U postgres
CREATE DATABASE gcodehub;
\q
```

### 2.2 Set Up Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd backend
```

Create `.env` file with the following content:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/gcodehub"
JWT_SECRET="your_jwt_secret_key_here"
JWT_EXPIRES_IN="7d"
PORT=3002
```

**Important:** Replace `your_password` with your actual PostgreSQL password.

## Step 3: Backend Setup

### 3.1 Install Dependencies

```bash
cd backend
npm install
```

### 3.2 Generate Prisma Client

```bash
npm run prisma:generate
```

### 3.3 Run Database Migrations

```bash
npm run prisma:migrate
```

This will create all the database tables based on the Prisma schema.

### 3.4 Seed the Database

```bash
npm run prisma:seed
```

This will populate the database with:
- Admin user (email: `admin@example.com`, password: `admin123`)
- Sample categories, products, services
- Sample events
- Sample consultation requests

### 3.5 Start the Backend Server

For development:
```bash
npm run start:dev
```

For production:
```bash
npm run build
npm run start:prod
```

The backend will run on `http://localhost:3002`

## Step 4: Frontend Setup

### 4.1 Install Dependencies

```bash
cd ../frontend
npm install
```

### 4.2 Start the Frontend Development Server

```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is occupied)

## Step 5: Admin Panel Setup

### 5.1 Install Dependencies

```bash
cd ../admin
npm install
```

### 5.2 Start the Admin Development Server

```bash
npm run dev
```

The admin panel will run on `http://localhost:5174` (or another port if 5174 is occupied)

## Step 6: Running All Services

To run all services simultaneously, open three separate terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
npm run start:dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

**Terminal 3 (Admin):**
```bash
cd admin
npm run dev
```

## Database Management

### View Database with Prisma Studio

```bash
cd backend
npm run prisma:studio
```

This will open a web-based database viewer at `http://localhost:5555`

### Reset Database (if needed)

```bash
cd backend
npm run prisma:migrate reset
npm run prisma:seed
```

## Default Admin Credentials

After seeding the database, you can log in to the admin panel with:

- **Email:** `admin@example.com`
- **Password:** `admin123`

**Important:** Change this password in production!

## Troubleshooting

### Database Connection Issues

If you get database connection errors:

1. Check that PostgreSQL is running
2. Verify your DATABASE_URL in `backend/.env`
3. Ensure the database `gcodehub` exists
4. Check that your PostgreSQL username and password are correct

### Port Already in Use

If you get "port already in use" errors:

- Backend: Change `PORT` in `backend/.env`
- Frontend/Admin: Vite will automatically use the next available port

### Prisma Issues

If you encounter Prisma-related errors:

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

### Permission Issues (Linux/Mac)

If you get permission errors:

```bash
sudo npm install
```

## Development Workflow

1. Make changes to the code
2. Backend changes auto-reload with `npm run start:dev`
3. Frontend/Admin changes auto-reload with `npm run dev`
4. Database schema changes: 
   - Modify `backend/prisma/schema.prisma`
   - Run `npm run prisma:migrate`
   - Run `npm run prisma:generate`

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in environment variables
2. Use strong JWT secrets
3. Use a production PostgreSQL database
4. Build the frontend and admin:
   ```bash
   cd frontend
   npm run build
   cd ../admin
   npm run build
   ```
5. Build the backend:
   ```bash
   cd backend
   npm run build
   npm run start:prod
   ```

## Additional Resources

- **Backend API Documentation:** Will be available at `http://localhost:3002/api` (when implemented)
- **Database Schema:** See `backend/prisma/schema.prisma`
- **Project Architecture:** See `ARCHITECTURE.md`

## Need Help?

If you encounter issues not covered in this guide:

1. Check the terminal error messages
2. Ensure all prerequisites are installed correctly
3. Verify your environment variables
4. Contact the team lead

---

**Last Updated:** September 2026
