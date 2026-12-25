# 🚀 gCODE-Hub

<div align="center">

**A comprehensive digital platform for training, consultancy, products, services, and career opportunities**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)](https://reactjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11.1.28-E0234E?logo=nestjs)](https://nestjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql)](https://www.mysql.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0-2D3748?logo=prisma)](https://www.prisma.io/)

[Features](#-features) • [Tech Stack](#-tech-stack) • [Getting Started](#-getting-started) • [Documentation](#-documentation) • [Screenshots](#-screenshots)

</div>

---

## 📋 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Setup](#environment-setup)
  - [Database Setup](#database-setup)
  - [Running the Application](#running-the-application)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)

---

## 🎯 About

**gCODE-Hub** is a full-stack enterprise platform designed to provide comprehensive digital services including:

- 📚 **Training Programs** - Professional courses, workshops, and bootcamps
- 💼 **Consultancy Services** - Expert business and technology consulting
- 🛍️ **Products & Services** - Digital solutions and software development
- 💻 **Career Opportunities** - Job vacancies and internship programs
- 🤝 **Partnership Management** - Business collaboration and tenders
- 📰 **Events & News** - Community engagement and updates

Built with modern technologies, gCODE-Hub offers a seamless experience for both end-users and administrators, with robust authentication, role-based access control, analytics, and multi-language support (English & Amharic).

---

## ✨ Features

### 🌐 Public Portal (Frontend)
- **Multi-language Support** - English and Amharic (አማርኛ)
- **Service Discovery** - Browse training, consultancy, and products
- **Event Management** - RSVP and register for events
- **Career Portal** - Apply for jobs and internships
- **Consultation Booking** - Schedule professional consultations
- **News & Updates** - Stay informed with latest announcements
- **Responsive Design** - Mobile-first, works on all devices
- **Dark/Light Mode** - User preference support

### 🔐 Admin Panel
- **Dashboard Analytics** - Real-time insights and metrics with Recharts
- **User Management** - Role-based access control (Admin, Staff, Trainer, Learner, etc.)
- **Content Management** - CRUD operations for all content types
- **Application Tracking** - Manage job applications with Kanban board
- **Communication Hub** - Handle support tickets and inquiries
- **Audit Logs** - Complete activity tracking and security monitoring
- **Bulk Operations** - Import/export and bulk actions
- **Global Search** - Quick navigation across all entities
- **Notification System** - In-app and email notifications

### 🔧 Backend API
- **RESTful API** - Clean, documented endpoints
- **JWT Authentication** - Secure token-based auth with Google OAuth support
- **Rate Limiting** - API protection with @nestjs/throttler
- **Email Services** - Nodemailer integration for notifications
- **File Upload** - Support for images, documents, and videos
- **Database Optimization** - Efficient queries with Prisma ORM
- **Error Handling** - Comprehensive error management
- **Validation** - Request validation with class-validator

---

## 🛠️ Tech Stack

### Frontend (Public Portal)
- **Framework:** React 18.2.0
- **Build Tool:** Vite 5.1.0
- **Routing:** React Router DOM 6.22.0
- **Styling:** Custom CSS with responsive design
- **Icons:** Lucide React 0.344.0
- **Animations:** Framer Motion 13.5.0
- **Forms:** React Hook Form 7.51.0
- **Internationalization:** i18next 26.4.2 & react-i18next 17.0.15

### Admin Panel
- **Framework:** React 18.2.0
- **Build Tool:** Vite 5.1.0
- **Routing:** React Router DOM 6.22.0
- **Charts:** Recharts 2.10.3
- **Icons:** Lucide React 0.344.0
- **Forms:** React Hook Form 7.51.0
- **Internationalization:** i18next & react-i18next

### Backend
- **Framework:** NestJS 11.1.28
- **Language:** TypeScript 5.1.3
- **ORM:** Prisma 5.0.0
- **Database:** MySQL 8.0+
- **Authentication:** JWT (@nestjs/jwt 11.0.2) + Passport
- **Password Hashing:** bcrypt 6.0.0
- **Email:** Nodemailer 9.0.5
- **Validation:** class-validator 0.15.1 & class-transformer 0.5.1
- **Security:** @nestjs/throttler 6.5.0

### Development Tools
- **Testing:** Jest 29.5.0
- **Linting:** ESLint 8.57.1
- **Code Formatting:** Prettier 3.0.0
- **API Testing:** Supertest 6.3.3

---

## 🏗️ Architecture

```
gCODE-Hub/
├── frontend/          # Public-facing React application (Port: 5173)
├── admin/             # Admin dashboard React application (Port: 5174)
├── backend/           # NestJS API server (Port: 3002)
├── deploy/            # Deployment configurations and scripts
└── DATABASE_SETUP.md  # Comprehensive database setup guide
```

**Monorepo Structure:**
- Each application is independently runnable
- Shared environment configurations
- Centralized database management
- Common deployment scripts

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 20.x or higher ([Download](https://nodejs.org/))
- **npm** 10.x or higher (comes with Node.js)
- **MySQL** 8.0 or higher ([Download](https://dev.mysql.com/downloads/))
  - Alternative: XAMPP for Windows ([Download](https://www.apachefriends.org/))
- **Git** ([Download](https://git-scm.com/))

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/AbelAdhanom/gCODE-Hub.git
cd gCODE-Hub
```

2. **Install dependencies for all applications**

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Install admin dependencies
cd ../admin
npm install

# Return to root
cd ..
```

### Environment Setup

1. **Backend Environment Variables**

Create a `.env` file in the `backend/` directory:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
NODE_ENV=development
PORT=3002

# Database Configuration (MySQL)
DATABASE_URL="mysql://root:@localhost:3306/gcode_hub_db"

# JWT Secret (Change in production!)
JWT_SECRET="your-super-secret-jwt-key-change-in-production"

# Email Configuration (Optional - for password reset)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
PUBLIC_APP_URL="http://localhost:5173"
ADMIN_APP_URL="http://localhost:5174"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=
```

2. **Frontend Environment Variables**

Create `.env` files in both `frontend/` and `admin/` directories:

```bash
# Frontend
cd ../frontend
cp .env.example .env

# Admin
cd ../admin
cp .env.example .env
```

Edit both `.env` files:

```env
VITE_API_BASE_URL=http://localhost:3002/api/v1
VITE_GOOGLE_CLIENT_ID=
```

### Database Setup

Follow the detailed guide in [DATABASE_SETUP.md](./DATABASE_SETUP.md) or use these quick steps:

1. **Start MySQL Server**
   - If using XAMPP: Open XAMPP Control Panel and start MySQL
   - If using standalone MySQL: Ensure the service is running

2. **Create Database**

```sql
CREATE DATABASE gcode_hub_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

3. **Generate Prisma Client & Push Schema**

```bash
cd backend
npm run prisma:generate
npm run prisma:push
```

4. **Seed Initial Data**

```bash
npm run prisma:seed
```

This will create:
- Admin roles and permissions
- Sample products, services, events, and FAQs
- Default admin accounts:
  - **Email:** `amanualegezahegne2066@gmail.com` | **Password:** `Aman20663551@`
  - **Email:** `admin@example.com` | **Password:** `admin123`

5. **View Database (Optional)**

```bash
npm run prisma:studio
```

Opens Prisma Studio at [http://localhost:5555](http://localhost:5555)

### Running the Application

You have two options:

#### Option 1: Run All Services Together (Recommended)

From the root directory:

```bash
# This will start backend, frontend, and admin simultaneously
npm run dev:all
```

#### Option 2: Run Services Separately

Open 3 terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```
Backend runs at: [http://localhost:3002/api](http://localhost:3002/api)

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs at: [http://localhost:5173](http://localhost:5173)

**Terminal 3 - Admin:**
```bash
cd admin
npm run dev
```
Admin panel runs at: [http://localhost:5174](http://localhost:5174)

### 🎉 Access the Applications

- **Public Portal:** [http://localhost:5173](http://localhost:5173)
- **Admin Panel:** [http://localhost:5174/login](http://localhost:5174/login)
- **API Documentation:** [http://localhost:3002/api](http://localhost:3002/api)
- **Prisma Studio:** [http://localhost:5555](http://localhost:5555) (run `npm run prisma:studio` in backend)

---

## 📁 Project Structure

```
gCODE-Hub/
│
├── backend/                      # NestJS Backend API
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   └── seed.ts              # Database seeding script
│   ├── src/
│   │   ├── auth/                # Authentication module
│   │   ├── users/               # User management
│   │   ├── products/            # Products module
│   │   ├── services/            # Services module
│   │   ├── courses/             # Courses module
│   │   ├── vacancies/           # Job vacancies
│   │   ├── tenders/             # Tenders management
│   │   ├── events/              # Events module
│   │   ├── consultations/       # Consultancy requests
│   │   ├── communications/      # Support tickets
│   │   ├── partnerships/        # Partnership management
│   │   ├── analytics/           # Analytics & reporting
│   │   ├── audit-logs/          # Activity logging
│   │   └── main.ts              # Application entry point
│   ├── .env                     # Environment variables
│   └── package.json
│
├── frontend/                     # Public-facing React App
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── components/          # Reusable components
│   │   ├── pages/               # Page components
│   │   │   ├── home/            # Homepage
│   │   │   ├── services/        # Services pages
│   │   │   ├── products/        # Products pages
│   │   │   ├── courses/         # Courses pages
│   │   │   ├── careers/         # Job & internship pages
│   │   │   └── events/          # Events pages
│   │   ├── hooks/               # Custom React hooks
│   │   ├── services/            # API service layer
│   │   ├── i18n/                # Internationalization
│   │   │   └── locales/         # EN & AM translations
│   │   ├── App.jsx              # Main app component
│   │   └── main.jsx             # Entry point
│   ├── .env                     # Environment variables
│   └── package.json
│
├── admin/                        # Admin Dashboard React App
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/           # Admin-specific components
│   │   │   ├── analytics/       # Analytics components
│   │   │   ├── auth/            # Auth components
│   │   │   └── common/          # Shared components
│   │   ├── pages/
│   │   │   └── admin/           # Admin page components
│   │   ├── hooks/               # Custom React hooks
│   │   ├── context/             # React Context providers
│   │   ├── layouts/             # Layout components
│   │   ├── i18n/                # Internationalization
│   │   └── App.jsx
│   ├── .env                     # Environment variables
│   └── package.json
│
├── deploy/                       # Deployment configurations
│   └── database/                # Database migration scripts
│
├── DATABASE_SETUP.md            # Database setup documentation
├── package.json                 # Root package.json
└── README.md                    # This file
```

---

## 📚 API Documentation

### Base URL
```
http://localhost:3002/api/v1
```

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | User login |
| POST | `/auth/logout` | User logout |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Reset password with token |
| POST | `/auth/google` | Google OAuth login |

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/faqs` | Get all FAQs |
| GET | `/public/events` | Get all public events |
| GET | `/public/events/:id` | Get event by ID |
| POST | `/public/events/:id/rsvp` | RSVP to an event |
| GET | `/public/news` | Get news articles |
| GET | `/public/consultations` | Get available consultations |
| POST | `/public/communications` | Submit contact form |

### Admin Endpoints (Requires Authentication)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/users` | List all users |
| GET | `/admin/analytics/products` | Get product analytics |
| GET | `/admin/audit-logs` | Get audit logs |
| GET | `/admin/communications` | Get support tickets |
| PATCH | `/admin/communications/:id/status` | Update ticket status |
| GET | `/admin/partnerships` | List partnerships |
| POST | `/admin/faqs` | Create new FAQ |
| PATCH | `/admin/faqs/:id` | Update FAQ |
| DELETE | `/admin/faqs/:id` | Delete FAQ |

For complete API documentation, run the backend and visit the API endpoints with tools like Postman or Insomnia.

---

## 📸 Screenshots

### Public Portal
<div align="center">

**Homepage**
![Homepage](./frontend/public/screenshot-home.png)

**Services Page**
![Services](./frontend/public/screenshot-services.png)

**Training Application**
![Training Application](./frontend/public/screenshot-training.png)

</div>

### Admin Dashboard
<div align="center">

**Admin Dashboard**
![Admin Dashboard](./admin/public/screenshot-dashboard.png)

**Analytics**
![Analytics](./admin/public/screenshot-analytics.png)

**User Management**
![User Management](./admin/public/screenshot-users.png)

</div>

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/AmazingFeature`)
3. **Commit your changes** (`git commit -m 'Add some AmazingFeature'`)
4. **Push to the branch** (`git push origin feature/AmazingFeature`)
5. **Open a Pull Request**

### Coding Standards

- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Development Credits

### Frontend Development
**Abel Adhanom** - Lead Frontend Developer

As a **Frontend Developer**, I designed and built the complete user interfaces for this project:

#### 🎨 Public Portal (Frontend)
- ✨ **Complete UI/UX Design** - From wireframes to fully responsive implementation
- 🌐 **Multi-language System** - Built bilingual support (English & Amharic) using i18next
- 📱 **Responsive Design** - Mobile-first approach ensuring perfect experience across all devices
- 🎭 **Component Architecture** - Reusable React components with clean, maintainable code
- 🔄 **State Management** - Efficient data flow with React hooks and context
- 🎯 **User Experience** - Intuitive navigation, smooth animations with Framer Motion
- 🖼️ **Custom Styling** - Hand-crafted CSS with modern design principles
- ♿ **Accessibility** - WCAG compliant, keyboard navigation, screen reader support

#### 🔐 Admin Dashboard
- 📊 **Analytics Visualizations** - Interactive charts and graphs using Recharts
- 🎛️ **Complex Forms** - Form validation and handling with React Hook Form
- 📋 **Data Tables** - Sortable, filterable, and searchable data displays
- 🎨 **Admin Components** - Custom UI components for content management
- 🔍 **Global Search** - Real-time search across all entities
- 📱 **Responsive Admin Panel** - Full admin functionality on mobile devices
- 🎨 **Consistent Design System** - Unified component library across admin portal

#### 🛠️ Technical Implementation
- ⚡ **Vite Configuration** - Optimized build setup for fast development
- 🔌 **API Integration** - RESTful API consumption with error handling
- 🎣 **Custom Hooks** - Reusable React hooks for common functionalities
- 🌍 **i18n Implementation** - Translation keys, language switching, RTL support
- 🎨 **CSS Architecture** - Modular, scalable CSS structure
- 📦 **Component Library** - Well-documented, reusable component system

### Technologies I Used
- **React 18** - Modern hooks, concurrent rendering
- **Vite** - Lightning-fast development and builds
- **React Router** - SPA navigation and routing
- **Framer Motion** - Smooth animations and transitions
- **Recharts** - Data visualization and analytics
- **i18next** - Internationalization framework
- **React Hook Form** - Form state management
- **Lucide React** - Beautiful, consistent iconography
- **Custom CSS** - Responsive, mobile-first styling

### Key Features I Built
- 🏠 Dynamic homepage with hero sections and feature highlights
- 📚 Service catalog with filtering and search
- 📝 Multi-step application forms
- 🎫 Event RSVP and registration system
- 💼 Job application portal
- 📊 Real-time analytics dashboard
- 🔔 Notification system
- 👤 User profile management
- 🎨 Dark/Light theme switching
- 🌐 Language switcher (EN/አማርኛ)

---

## 📧 Contact

**Abel Adhanom** - Frontend Developer

- GitHub: [@AbelAdhanom](https://github.com/AbelAdhanom)
- Email: abeloneday1412@gmail.com
- Portfolio: [Your Portfolio URL]

**Project Link:** [https://github.com/AbelAdhanom/gCODE-Hub](https://github.com/AbelAdhanom/gCODE-Hub)

---

## 🙏 Acknowledgments

- [NestJS](https://nestjs.com/) - Progressive Node.js framework
- [React](https://reactjs.org/) - UI library
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [Vite](https://vitejs.dev/) - Fast build tool
- [Lucide Icons](https://lucide.dev/) - Beautiful icons
- [Recharts](https://recharts.org/) - Chart library
- [i18next](https://www.i18next.com/) - Internationalization framework

---

<div align="center">

**Frontend Development by Abel Adhanom** 🎨

**Made with ❤️ and ⚛️ React**

⭐ Star this repository if you find it helpful!

</div>
