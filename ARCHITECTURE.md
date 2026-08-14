# gCODE-Hub Project Structure

## New Architecture Overview

Your project now has a clean **three-tier architecture** with independent applications:

```
gCODE-Hub/
├── backend/              # NestJS API Server (Port 3000/3002)
├── frontend/             # User-facing React App (Port 5173)
└── admin/                # Admin Dashboard (Port 5174) ← NEW!
```

## Running the Applications

### 1. Backend
```bash
cd backend
npm install
npm run start
# Runs on http://localhost:3000 or http://localhost:3002
```

### 2. User Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### 3. Admin Dashboard (NEW)
```bash
cd admin
npm install
npm run dev
# Runs on http://localhost:5174
```

## Project Structure Details

### Backend (`backend/`)
- NestJS application
- API endpoints for all business logic
- Database integration via Prisma
- Authentication & Authorization

### Frontend (`frontend/`)
- User-facing React application
- Public pages: Home, About, Services, Products, Vacancies, Tenders, Courses
- Authentication: Login & Registration
- No admin pages (redirects to admin portal)
- Communicates with Backend API

### Admin (`admin/`)
- Standalone React application
- Admin dashboard and management panels
- Protected routes (requires admin authentication)
- Manages:
  - Courses (list, create, edit)
  - Vacancies (list, create, edit, applicant tracking)
  - Tenders (list, create, edit, proposal management)
  - Sync Logs and Settings
- Communicates with Backend API
- Can be deployed independently

## Environment Configuration

### Frontend `.env.local`
```
VITE_USE_MOCK=true
VITE_API_BASE_URL=http://localhost:3002/api
VITE_ADMIN_URL=http://localhost:5174
```

### Admin `.env.local`
```
VITE_API_BASE_URL=http://localhost:3002/api
```

## Integration Flow

1. **User accesses frontend** → http://localhost:5173
2. **User clicks "Admin"** → Redirected to http://localhost:5174
3. **Admin logs in** → Authenticates with Backend API
4. **Admin manages content** → CRUD operations via Backend API
5. **Frontend displays content** → Fetches data from Backend API

## Key Files Structure

### Frontend
```
frontend/src/
├── pages/                 # User pages only
├── components/            # Shared components
├── hooks/useAuth.jsx      # Auth context
├── services/              # API services
└── routes/AppRoutes.jsx   # Routes (no admin)
```

### Admin
```
admin/src/
├── pages/admin/           # Admin pages
├── layouts/AdminLayout.jsx
├── components/            # Admin components (shared via npm modules)
├── hooks/useAuth.jsx      # Auth context (copy from frontend)
├── services/              # API services (copy from frontend)
└── routes/AppRoutes.jsx   # Admin-only routes
```

## Deployment Strategy

### Development
- Run all three applications locally
- Frontend on 5173, Admin on 5174, Backend on 3000

### Production
- **Backend**: Deploy to server/cloud
- **Frontend**: Deploy to CDN/static hosting (public site)
- **Admin**: Deploy to separate domain/subdomain (internal access only)
  - Can use authentication middleware
  - Can restrict IP access
  - Separate from public frontend

## Benefits of This Architecture

✅ **Separation of Concerns**: Admin and user interfaces are completely separate
✅ **Independent Scaling**: Admin can be scaled independently from public site
✅ **Security**: Admin can have stricter access controls
✅ **Maintainability**: Clear division of code and responsibilities
✅ **Flexibility**: Each app can be updated independently
✅ **Deployment**: Deploy frontend and admin separately, at different times

## Next Steps

1. ✅ Admin structure created
2. ⏳ Copy necessary shared files to admin:
   - `/src/pages/admin/` - Admin pages
   - `/src/layouts/AdminLayout.jsx` - Admin layout
   - `/src/hooks/useAuth.jsx` - Auth hook
   - `/src/services/` - API services
   - `/src/utils/` - Utility functions
   - `/src/data/mockData.js` - Mock data
   - `/src/styles/global.css` - Global styles
   - `/src/components/` - Shared components (as needed)

3. Run `npm install` in admin folder
4. Test integration between all three applications

