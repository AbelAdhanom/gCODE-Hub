# Quick Start Guide for E2E Testing

## 30-Second Setup

### Step 1: Open 3 Terminal Windows

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```
Wait for: `🚀 Backend server running on http://localhost:3002/api`

**Terminal 2 - Admin:**
```bash
cd admin
npm run dev
```
Wait for: `VITE v5.4.21 ready in XXX ms`

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```
Wait for: `VITE v5.4.21 ready in XXX ms`

### Step 2: Run Tests

In a **4th Terminal**, at the root directory:

```bash
# Interactive mode (opens Cypress UI)
npm run test:cypress

# OR run all tests headlessly
npm run test:cypress:run

# OR run specific test suite
npm run test:cypress:public      # Public pages only
npm run test:cypress:admin       # Admin pages only  
npm run test:cypress:e2e         # End-to-end workflows
```

## What Gets Tested

### Public Site (5173)
- ✅ Search functionality on all pages
- ✅ Filter dropdowns work correctly
- ✅ Item counts update properly
- ✅ Clear filters resets state
- ✅ Pages load without errors
- ✅ Responsive design

**Pages Tested:**
- Internships (search + 2 filters)
- Events (search + category filter)
- News (search + category filter)
- Courses (search + 4 filters)
- Consultations (search + category filter)
- Services (search + category filter)
- Tenders (search + advanced filters)
- Products (search + category filter)

### Admin Site (5174)
- ✅ Pagination displays (3 items per page)
- ✅ Previous/Next buttons work
- ✅ Page numbers work
- ✅ Filters apply correctly
- ✅ Modern styling applied
- ✅ Dropdown sizing correct (minWidth: 200px)
- ✅ Search bar sizing correct (maxWidth: 280px)

**Pages Tested:**
- Admin Vacancies
- Admin Products
- Admin Tenders
- Internship Management
- Event Management
- News Management

### Complete Workflows
- ✅ Multi-page navigation
- ✅ Combining search + filters
- ✅ Pagination with filters
- ✅ Filter reset behavior
- ✅ Loading performance

## Expected Output

When you run `npm run test:cypress:run`, you should see:

```
====================================
  Cypress Test Run Summary
====================================

  ✓ public-pages.cy.js       (30+ tests)
  ✓ admin-pages.cy.js         (25+ tests)
  ✓ end-to-end-workflows.cy.js (15+ tests)

  70+ tests passed
  0 failed
  Duration: 2-5 minutes

====================================
```

## Troubleshooting

### "Cannot find modules: cypress"
```bash
npm install cypress --save-dev
```

### "Connection refused" on port 3002/5173/5174
Make sure all 3 servers are running in separate terminals.

### Tests timing out
Check if backend is fully initialized. Look for:
```
✓ Nest application successfully started
🚀 Backend server running on http://localhost:3002/api
```

### Some tests fail
Common issues:
1. Database not seeded with test data
2. API endpoints not responding
3. Frontend/Admin not fully loaded

Try these checks:
```bash
# Check if backend is running
curl http://localhost:3002/api/health

# Check if frontend is running  
curl http://localhost:5173

# Check if admin is running
curl http://localhost:5174
```

## Test Files Overview

### `cypress/e2e/public-pages.cy.js` (30+ tests)
Tests all public pages:
- Page loads with filters visible
- Search works on each page
- Filter dropdowns function
- Item counts display
- Clear filters button works

### `cypress/e2e/admin-pages.cy.js` (25+ tests)
Tests all admin pages:
- Pagination displays correctly
- 3 items per page enforcement
- Filter containers styled properly
- Dropdown sizing correct
- Previous/Next navigation works

### `cypress/e2e/end-to-end-workflows.cy.js` (15+ tests)
Tests realistic user journeys:
- Browse > Search > Filter > Navigate workflow
- Multi-filter combined searches
- Admin filter + paginate workflow
- Cross-page navigation
- Performance under realistic usage

## What to Look For

When tests pass, verify:

1. **Public Site Pages**
   - All pages load without errors
   - Search bars are responsive
   - Filter dropdowns have values
   - Results update when filtering
   - Item counts are accurate

2. **Admin Site Pages**
   - Tables show 3 rows maximum
   - Pagination buttons are visible
   - Filters have proper styling
   - Next/Previous buttons navigate correctly
   - Page numbers work

3. **Performance**
   - Pages load in < 10 seconds
   - Filters respond immediately
   - Pagination is quick
   - No console errors

## Running Individual Tests

```bash
# Only test public pages
npm run test:cypress:public

# Only test admin pages  
npm run test:cypress:admin

# Only test end-to-end workflows
npm run test:cypress:e2e

# Open interactive Cypress UI to run manually
npm run test:cypress
```

## Interactive Mode Features

When you run `npm run test:cypress`, you can:

1. **See live preview** of each test
2. **Click on any test** to see what it does
3. **Pause and inspect** elements
4. **Replay individual tests** as needed
5. **See network requests** in detail
6. **Take screenshots** manually
7. **Test different viewports** (mobile, tablet, desktop)

## File Structure

```
gCODE-Hub/
├── cypress/
│   ├── support/
│   │   └── e2e.js              # Custom commands & hooks
│   └── e2e/
│       ├── public-pages.cy.js   # Public site tests
│       ├── admin-pages.cy.js    # Admin site tests
│       └── end-to-end-workflows.cy.js  # Full workflows
├── cypress.config.js           # Cypress configuration
├── CYPRESS_TESTS.md            # Full documentation
└── TESTING_QUICK_START.md      # This file
```

## Common Commands

```bash
# Install dependencies (one-time)
npm install cypress --save-dev

# Interactive Cypress UI
npm run test:cypress

# Run all tests headlessly
npm run test:cypress:run

# Run specific suite
npm run test:cypress:public
npm run test:cypress:admin
npm run test:cypress:e2e

# Run with specific browser
npm run test:cypress:run -- --browser chrome
npm run test:cypress:run -- --browser firefox
```

## Next Steps

1. ✅ Start all 3 servers (backend, admin, frontend)
2. ✅ Run tests with `npm run test:cypress:run`
3. ✅ Check that all tests pass (70+ total)
4. ✅ Review test output for any warnings
5. ✅ Make code changes and re-run tests
6. ✅ Use interactive mode for debugging

## Success Criteria

Tests are successful when:
- ✅ All 70+ tests pass
- ✅ No error messages in console
- ✅ Pages load without timeouts
- ✅ Filters work on every page
- ✅ Pagination works on admin pages
- ✅ Search is responsive
- ✅ Navigation between pages works
- ✅ No uncaught exceptions

---

**Happy Testing! 🧪**
