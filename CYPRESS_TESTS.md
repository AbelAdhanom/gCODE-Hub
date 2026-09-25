# Cypress E2E Testing Guide

## Overview
This document describes the end-to-end test suite for gCODE Hub using Cypress. The tests cover both public-facing pages and admin management interfaces.

## Setup

### Installation
```bash
npm install cypress --save-dev
```

### Configuration
- **cypress.config.js** - Main Cypress configuration
- **cypress/support/e2e.js** - Custom commands and hooks
- **cypress/e2e/** - Test specifications

## Test Files

### 1. public-pages.cy.js
Tests for all public-facing pages with search and filter functionality.

**Pages Tested:**
- ✅ InternshipsPage - Search, department filter, duration filter
- ✅ ConsultationsPage - Search, category filter
- ✅ EventsPage - Search, category filter
- ✅ NewsPage - Search, category filter
- ✅ CoursesPage - Search, level filter, category filter, price filter
- ✅ ServicesPage - Search, category filter
- ✅ TendersPage - Search, category filter, urgency filter, budget filter
- ✅ ProductsPage - Search, category filter, hover animations

**Test Cases:**
- Filter displays correctly
- Search functionality works
- Filter dropdowns work
- Item counts display
- Pagination displays (where applicable)
- Clear filters resets state

### 2. admin-pages.cy.js
Tests for admin management pages with pagination and filters.

**Pages Tested:**
- ✅ AdminVacancyListPage - 3 items per page pagination
- ✅ AdminProductListPage - Pagination with filters
- ✅ AdminTenderListPage - Pagination
- ✅ InternshipManagementPage - Pagination, status filter, department filter
- ✅ EventManagementPage - Pagination, filters
- ✅ NewsManagementPage - Pagination, filters

**Test Cases:**
- Pagination displays (Previous/Next buttons, page numbers)
- Modern filter container styling (background, rounded corners, padding)
- Dropdown sizing (minWidth: 200px)
- Search bar sizing (maxWidth: 280px)
- Filter functionality works
- Page navigation works
- Filters reset on reload
- Proper number of rows per page (3 items max)

### 3. end-to-end-workflows.cy.js
Complete user journeys testing realistic workflows.

**Public Site Workflows:**
- Browse internships with search and filters
- Browse events with search and category filter
- Browse courses with advanced filters
- Browse tenders with sidebar filters
- Apply multiple filters on same page
- Clear all filters and see full list

**Admin Site Workflows:**
- Navigate through paginated vacancies
- Filter and paginate products
- Filter internships by status and department
- Navigate through all management pages
- Use filters and navigate pages in sequence

**Cross-Site & Performance:**
- Navigation between all public pages
- Search and filter functionality across pages
- Page loading performance
- Pagination loading performance
- Filter responsiveness

## Running Tests

### Interactive Mode (Cypress UI)
```bash
npm run test:cypress
```
Opens Cypress Test Runner for interactive testing.

### Headless Mode (CLI)
```bash
npm run test:cypress:run
```
Runs all tests in headless mode (no UI).

### Run Specific Test Suite

**Public Pages Only:**
```bash
npm run test:cypress:public
```

**Admin Pages Only:**
```bash
npm run test:cypress:admin
```

**End-to-End Workflows:**
```bash
npm run test:cypress:e2e
```

**All Tests:**
```bash
npm run test:cypress:all
```

## Prerequisites

Before running tests, ensure:

1. **Backend Server** is running on `http://localhost:3002`
   ```bash
   cd backend
   npm run start:dev
   ```

2. **Admin Dev Server** is running on `http://localhost:5174`
   ```bash
   cd admin
   npm run dev
   ```

3. **Frontend Dev Server** is running on `http://localhost:5173`
   ```bash
   cd frontend
   npm run dev
   ```

4. **Database** is properly seeded with test data

## Test Structure

### Common Test Patterns

**Page Load Test:**
```javascript
cy.visit('/internships');
cy.get('[class*="s3-page"]', { timeout: 5000 }).should('be.visible');
```

**Filter Test:**
```javascript
cy.get('select').first().select('Technology');
cy.wait(500);
cy.get('span').contains(/Showing \d+ of \d+/).should('exist');
```

**Search Test:**
```javascript
cy.get('input[placeholder*="Search"]').type('Software');
cy.wait(500);
cy.get('[class*="s3-grid"]').should('exist');
```

**Pagination Test:**
```javascript
cy.contains('Next').click();
cy.wait(500);
cy.get('[class*="pagination"]').should('exist');
```

## Custom Commands

### login(email, password)
Logs in a user on the public site.
```javascript
cy.login('user@example.com', 'password');
```

### adminLogin(email, password)
Logs in to the admin dashboard.
```javascript
cy.adminLogin('admin@example.com', 'password');
```

### waitForApi()
Waits for API calls to complete.
```javascript
cy.waitForApi();
```

## Test Coverage

### Public Pages
- ✅ 8 pages tested
- ✅ Search functionality
- ✅ Filter dropdowns
- ✅ Item count display
- ✅ Clear filters
- ✅ Hover animations
- ✅ Responsive design

### Admin Pages
- ✅ 6 management pages tested
- ✅ Pagination (3 items per page)
- ✅ Previous/Next navigation
- ✅ Page number buttons
- ✅ Filter functionality
- ✅ Modern styling (background, padding, border-radius)
- ✅ Dropdown sizing (minWidth: 200px)
- ✅ Search bar sizing (maxWidth: 280px)

### End-to-End Workflows
- ✅ Multi-filter workflows
- ✅ Cross-page navigation
- ✅ Filter reset behavior
- ✅ Pagination with filters
- ✅ Performance metrics

## Expected Test Results

When all tests pass, you should see:

```
✓ Public Pages - Search & Filters E2E Tests (X tests)
✓ Admin Pages - Pagination & Filters E2E Tests (X tests)
✓ End-to-End Workflow Tests (X tests)

All tests passed!
```

## Debugging Failed Tests

### Check Server Status
```bash
netstat -ano | findstr "3002"  # Backend
netstat -ano | findstr "5173"  # Frontend
netstat -ano | findstr "5174"  # Admin
```

### View Test Output
```bash
npm run test:cypress:run -- --headed  # Run with browser visible
```

### Check Screenshots
Failed tests create screenshots in `cypress/screenshots/`

### Check Videos
Test runs create videos in `cypress/videos/`

## CI/CD Integration

For GitHub Actions or other CI/CD systems:

```yaml
- name: Run E2E Tests
  run: npm run test:cypress:run
```

## Troubleshooting

### Tests Timeout
- Increase timeout in cypress.config.js
- Check if servers are running
- Check network connectivity

### Element Not Found
- Verify CSS selectors are correct
- Check if page has fully loaded (use cy.wait)
- Use cy.debug() to pause and inspect

### Flaky Tests
- Add explicit waits (cy.wait())
- Use cy.intercept() for API mocking
- Avoid hard-coded delays

## Best Practices

1. **Use Data Attributes** for test selectors (not class names)
2. **Wait for Elements** with explicit waits
3. **Use Meaningful Names** for test cases
4. **Test User Behavior** not implementation
5. **Keep Tests Independent** - no test dependencies
6. **Use Custom Commands** for common operations
7. **Mock External APIs** when needed
8. **Screenshot on Failure** for debugging

## Future Enhancements

- [ ] API mocking with cy.intercept()
- [ ] Database fixtures for consistent test data
- [ ] Performance benchmarking
- [ ] Visual regression testing
- [ ] Accessibility testing (axe-core)
- [ ] Mobile viewport testing
- [ ] Login workflow automation
- [ ] Form submission testing

## Resources

- [Cypress Documentation](https://docs.cypress.io)
- [Best Practices](https://docs.cypress.io/guides/references/best-practices)
- [Debugging](https://docs.cypress.io/guides/guides/debugging)

