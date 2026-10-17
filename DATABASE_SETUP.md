# 🗄️ gCODE-Hub Database Setup & Collaboration Guide

This document explains how any teammate, collaborator, or developer can set up, populate, and view the **gCODE-Hub** database from scratch on their local machine.

---

## 📋 Overview
- **Database Engine**: MySQL (v8.0+ or MariaDB)
- **Default Database Name**: `gcode_hub_db`
- **Default Port**: `3306`
- **ORM / Migrations**: [Prisma ORM](https://www.prisma.io/)
- **Visual GUI**: Prisma Studio (built-in) or phpMyAdmin / TablePlus / DBeaver

---

## 🚀 Quick Setup (5 Steps)

### 1. Install & Start MySQL
Make sure you have a MySQL server running locally on port `3306`:
- **Option A (Recommended for beginners - XAMPP):**
  1. Download and install [XAMPP](https://www.apachefriends.org/).
  2. Open the XAMPP Control Panel and click **Start** next to **MySQL**.
  3. Default credentials: User is `root`, Password is empty (`""`).
- **Option B (Docker):**
  ```bash
  docker run --name gcode-mysql -e MYSQL_ALLOW_EMPTY_PASSWORD=yes -e MYSQL_DATABASE=gcode_hub_db -p 3306:3306 -d mysql:8
  ```
- **Option C (Standalone MySQL Server):**
  Start your MySQL service via Windows Services or your terminal.

---

### 2. Create the Database
Open MySQL terminal, MySQL Workbench, or phpMyAdmin (`http://localhost/phpmyadmin`), and run:

```sql
CREATE DATABASE gcode_hub_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### 3. Setup the Backend Environment File
Navigate to the `backend/` folder and create a `.env` file (you can copy `.env.example`):

```bash
cd backend
cp .env.example .env
```

Ensure the `DATABASE_URL` matches your local MySQL credentials:

```env
NODE_ENV=development
DATABASE_URL="mysql://root:@localhost:3306/gcode_hub_db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

> **Note on Passwords:**
> - If your `root` user has **no password** (common in XAMPP):
>   `DATABASE_URL="mysql://root:@localhost:3306/gcode_hub_db"`
> - If your `root` user has a **password** (e.g. `secret123`):
>   `DATABASE_URL="mysql://root:secret123@localhost:3306/gcode_hub_db"`

---

#### Optional Authentication Provider Setup

For password reset emails, set real SMTP provider values in `backend/.env`:

```env
SMTP_HOST=your-smtp-host
SMTP_PORT=587
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
SMTP_FROM=your-verified-sender-address
PUBLIC_APP_URL=http://localhost:5173
ADMIN_APP_URL=http://localhost:5174
```

Google sign-in requires a Web OAuth client ID from Google Cloud. Set the same client ID as `GOOGLE_CLIENT_ID` in `backend/.env`, and `VITE_GOOGLE_CLIENT_ID` in both `frontend/.env` and `admin/.env`. Add `http://localhost:5173` and `http://localhost:5174` as authorized JavaScript origins in Google Cloud. Google accounts need an existing admin/staff role to access the admin portal.

New passwords must be at least 12 characters and include uppercase and lowercase letters, a number, and a symbol. Password reset links are single-use and expire after 30 minutes. Password reset emails will not send until valid SMTP settings are configured.

Administrators can change their password in **Account Settings → Security** after entering the current password. The backend verifies the current password before saving the new one; an incorrect current password does not change the account.

### 4. Push Schema & Generate Client
Inside the `backend/` directory, run:

```bash
# 1. Install dependencies (if not done yet)
npm install

# 2. Generate Prisma Client bindings
npm run prisma:generate

# 3. Push schema to MySQL (automatically builds all 40+ tables, indexes, and relations)
npm run prisma:push
```

*(Optional raw SQL alternative: If you prefer using pure SQL instead of Prisma, you can import the file `deploy/database/mysql_schema.sql` into phpMyAdmin or MySQL CLI).*

---

### 5. Seed Initial Data & Default Admin
Populate the database with default roles, categories, services, products, events, FAQs, and the initial Administrator account:

```bash
npm run prisma:seed
```

#### 🔑 Default Administrator Credentials:

> **Local development only:** These seed credentials are public and intentionally weak. Change the administrator password immediately after local setup. Never use this password or seed account on a deployed or shared database.

| Field | Value |
| :--- | :--- |
| **Email** | `admin@example.com` |
| **Password** | `admin123` |
| **Role** | Administrator (`admin`) |

*(Optional) Seed extended FAQs:*
```bash
npx ts-node scripts/addFaqs.ts
```

---

## 🔍 How to View and Manage the Database

### 🌟 1. Prisma Studio (Built-in Web GUI - Recommended)
The fastest way to view, search, and edit records without installing external tools:
```bash
cd backend
npm run prisma:studio
```
Then open **[http://localhost:5555](http://localhost:5555)** in your browser. You can inspect all models (`User`, `Course`, `Tender`, `Event`, `Profile`, etc.), add rows, edit values, and filter data.

### 🐬 2. phpMyAdmin (For XAMPP users)
- Open: `http://localhost/phpmyadmin`
- Select `gcode_hub_db` from the left sidebar to view the raw tables and run SQL queries.

### 💻 3. External GUI Clients
You can also connect any SQL tool (DBeaver, TablePlus, DataGrip, MySQL Workbench):
- **Host**: `localhost` / `127.0.0.1`
- **Port**: `3306`
- **Database**: `gcode_hub_db`
- **Username**: `root` (or your configured user)
- **Password**: *(your password or blank)*

---

## 🛠️ Common Troubleshooting

### Error: `Can't connect to MySQL server on 'localhost:3306'`
- Check if your MySQL server/XAMPP service is running.
- Ensure no other service (like MariaDB or another container) is occupying port 3306.

### Error: `Access denied for user 'root'@'localhost'`
- Check your password in `backend/.env`. If you set a root password during MySQL installation, specify it after `root:` (e.g. `root:your_pass@localhost:3306/gcode_hub_db`).

### Error: `Unknown database 'gcode_hub_db'`
- You forgot Step 2. Create the database first: `CREATE DATABASE gcode_hub_db;`

### Resetting / Clearing Data
If you ever want to wipe the local database clean and re-seed from scratch:
```bash
cd backend
npx prisma migrate reset
# or
npm run prisma:push -- --force-reset
npm run prisma:seed
```
