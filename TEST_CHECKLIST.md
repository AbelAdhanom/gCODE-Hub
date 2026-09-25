# E2E Test Checklist

Use this checklist to manually verify that all features work correctly before and after running automated tests.

## Pre-Test Setup ✓

- [ ] Backend server running on `http://localhost:3002`
- [ ] Frontend dev server running on `http://localhost:5173`
- [ ] Admin dev server running on `http://localhost:5174`
- [ ] All servers show no error messages
- [ ] Database is seeded with test data
- [ ] Network connectivity is stable

## Public Pages - Manual Testing

### InternshipsPage (`http://localhost:5173/internships`)
- [ ] Page loads without errors
- [ ] Search bar is visible and responsive
- [ ] "All Departments" dropdown shows departments
- [ ] "All Durations" dropdown shows durations
- [ ] Typing in search updates results
- [ ] Selecting department updates results
- [ ] Selecting duration updates results
- [ ] Item count shows "Showing X of Y"
- [ ] Item count updates when filters change
- [ ] Results display as cards
- [ ] Can click on results to view details

### EventsPage (`http://localhost:5173/events`)
- [ ] Page loads successfully
- [ ] Search bar exists and works
- [ ] Category filter dropdown exists
- [ ] Typing in search filters results
- [ ] Selecting category filters results
- [ ] Item count displays and updates
- [ ] Cards animate on hover
- [ ] "View Event" buttons are clickable

### NewsPage (`http://localhost:5173/news`)
- [ ] Page loads with articles
- [ ] Search bar filters by title
- [ ] Category filter works
- [ ] Item count shows correct number
- [ ] Article cards display properly
- [ ] "Read Article" buttons work

### CoursesPage (`http://localhost:5173/courses`)
- [ ] Page loads with "Professional Course Catalog" title
- [ ] Search bar is visible
- [ ] Level filter dropdown works
- [ ] Category filter dropdown works
- [ ] Availability filter works
- [ ] Price tier filter works
- [ ] Multiple filters can be applied together
- [ ] Item count updates with all filters
- [ ] "Clear all" button resets all filters
- [ ] Filtered results display correctly

### ConsultationsPage (`http://localhost:5173/services?cat=consultations`)
- [ ] Page loads with consultations
- [ ] Search bar works
- [ ] Category filter works
- [ ] Item count displays
- [ ] Results show consultation cards

### ServicesPage (`http://localhost:5173/services`)
- [ ] Page loads with services
- [ ] Search bar works for services
- [ ] Category tabs (All, Training, Consultations) work
- [ ] Results update when switching categories
- [ ] Item count is accurate

### TendersPage (`http://localhost:5173/tenders`)
- [ ] Page loads with tender list
- [ ] Search bar is visible and works
- [ ] Filter sidebar appears on left
- [ ] Category filter works
- [ ] Urgency filter works
- [ ] Budget tier filter works
- [ ] Sort dropdown works
- [ ] Grid/List view toggle works
- [ ] Item count displays correctly
- [ ] All filters can be combined

### ProductsPage (`http://localhost:5173/products`)
- [ ] Page loads with products
- [ ] Search bar filters results
- [ ] Category filter works
- [ ] Item count updates
- [ ] Cards show hover animation (lift effect)
- [ ] "Enquire" buttons are functional

## Admin Pages - Manual Testing

### AdminVacancyListPage (`http://localhost:5174/admin/vacancies`)
- [ ] Page loads with table
- [ ] Filter section displays with proper styling (#f8fafc background)
- [ ] Search dropdown has minWidth: 200px
- [ ] Filters work correctly
- [ ] Table shows items
- [ ] Pagination controls visible (Previous, Next, page numbers)
- [ ] Only 3 items per page maximum
- [ ] Can navigate between pages
- [ ] Current page indicator shows
- [ ] Page resets to 1 when filter changes

### AdminProductListPage (`http://localhost:5174/admin/products`)
- [ ] Page loads with table
- [ ] Modern filter styling applied
- [ ] Pagination displays
- [ ] 3 items per page enforced
- [ ] Dropdowns properly sized
- [ ] Search bar properly sized (maxWidth: 280px)
- [ ] Previous/Next buttons work
- [ ] Page number buttons work

### AdminTenderListPage (`http://localhost:5174/admin/tenders`)
- [ ] Page loads with table
- [ ] Pagination visible and working
- [ ] 3 items per page
- [ ] Filter container styled properly
- [ ] Can navigate pages

### InternshipManagementPage (`http://localhost:5174/admin/internships`)
- [ ] Page loads with internship list
- [ ] Status filter dropdown exists
- [ ] Department filter dropdown exists
- [ ] Pagination displays
- [ ] 3 items per page shown
- [ ] Filters work independently
- [ ] Filters work together
- [ ] Item count displays

### EventManagementPage (`http://localhost:5174/admin/events`)
- [ ] Page loads with event table
- [ ] Filter section visible
- [ ] Pagination controls present
- [ ] 3 items per page
- [ ] Filters apply correctly
- [ ] Can navigate between pages

### NewsManagementPage (`http://localhost:5174/admin/news`)
- [ ] Page loads with news table
- [ ] Pagination visible
- [ ] 3 items per page
- [ ] Filters work
- [ ] Modern styling applied

## Filter Container Styling - Verification

For all admin pages, verify:
- [ ] Background color is #f8fafc (light blue-gray)
- [ ] Border-radius is 8px (rounded corners)
- [ ] Padding is 16px 20px (proper spacing)
- [ ] Border is 1px solid #e2e8f0 (light gray)
- [ ] Display is flex with wrap
- [ ] Gap between elements is 12px
- [ ] Items are centered vertically (align-items: center)

## Dropdown & Search Bar Sizing - Verification

For all admin pages, verify:
- [ ] Dropdowns have `minWidth: 200px`
- [ ] Text in dropdowns doesn't overlap labels
- [ ] Search bars have `maxWidth: 280px`
- [ ] Search bars don't expand too wide
- [ ] All dropdowns have consistent sizing

## Pagination - Verification

For all admin pages with pagination:
- [ ] "Previous" button disabled on page 1
- [ ] "Next" button disabled on last page
- [ ] Page numbers show all available pages
- [ ] Current page is highlighted
- [ ] Clicking Previous goes back one page
- [ ] Clicking Next goes forward one page
- [ ] Clicking page number goes to that page
- [ ] Table rows update when page changes
- [ ] Pagination controls visible above table
- [ ] Pagination padding top is 28px
- [ ] Pagination padding bottom is 16px

## Filter Functionality - Verification

For all pages:
- [ ] Filters update results immediately
- [ ] Multiple filters can be applied
- [ ] Filter state persists while viewing same page
- [ ] Filters reset when navigating away and back
- [ ] Item count updates with filters
- [ ] "Showing X of Y" text is accurate
- [ ] Empty state shows when no results

## Animation & Styling - Verification

For public pages:
- [ ] Cards animate on hover (slide up effect)
- [ ] Card shadows enhance on hover
- [ ] Titles change color on hover
- [ ] Images have zoom effect on hover
- [ ] Pill badges scale on hover
- [ ] Animations are smooth (not jerky)

## Responsive Design - Verification

- [ ] All pages work on desktop (1280x720)
- [ ] Filters stack properly on smaller screens
- [ ] Tables are readable on mobile
- [ ] Dropdowns open without going off screen
- [ ] Pagination buttons are touchable

## Performance - Verification

- [ ] Pages load in under 10 seconds
- [ ] Filters respond immediately (< 500ms)
- [ ] Pagination loads new data quickly
- [ ] Search updates results smoothly
- [ ] No lag when typing in search
- [ ] No console errors or warnings
- [ ] Network requests complete successfully

## Cross-Site Navigation - Verification

- [ ] Can navigate from home to all pages
- [ ] Can navigate between public pages
- [ ] Can navigate between admin pages
- [ ] Navigation doesn't break pages
- [ ] URLs update correctly
- [ ] Back button works correctly

## API Integration - Verification

- [ ] Search results come from API
- [ ] Filters communicate with API
- [ ] Pagination requests correct page from API
- [ ] Error handling works (shows error if API fails)
- [ ] Loading states show (if applicable)
- [ ] API responses are valid JSON

## Error Handling - Verification

- [ ] Empty results show user-friendly message
- [ ] Network errors are handled gracefully
- [ ] Missing data doesn't crash page
- [ ] All error messages are clear
- [ ] No raw error codes shown to user

## Accessibility - Verification

- [ ] All buttons are keyboard accessible
- [ ] Form inputs are properly labeled
- [ ] Dropdowns open with keyboard
- [ ] Tab order makes sense
- [ ] Focus indicators are visible
- [ ] Color contrast is sufficient
- [ ] Screen readers can navigate

## Automated Test Results

When running automated tests:

### Public Pages Tests
```
✓ InternshipsPage (5 tests)
✓ ConsultationsPage (3 tests)
✓ EventsPage (4 tests)
✓ NewsPage (3 tests)
✓ CoursesPage (4 tests)
✓ ServicesPage (3 tests)
✓ TendersPage (2 tests)
✓ ProductsPage (3 tests)
Total: 27 tests passing
```

### Admin Pages Tests
```
✓ AdminVacancyListPage (6 tests)
✓ AdminProductListPage (6 tests)
✓ AdminTenderListPage (3 tests)
✓ InternshipManagementPage (5 tests)
✓ EventManagementPage (3 tests)
✓ NewsManagementPage (3 tests)
✓ Filter Styling (3 tests)
Total: 29 tests passing
```

### Workflow Tests
```
✓ Public Site User Journeys (5 tests)
✓ Admin Site Workflows (5 tests)
✓ Cross-Site Navigation (2 tests)
✓ Performance & Loading (3 tests)
Total: 15 tests passing
```

**Overall: 70+ tests passing** ✅

## Sign-Off

- [ ] All manual tests completed
- [ ] All automated tests passing
- [ ] No errors in console
- [ ] No warnings in console
- [ ] All features working as expected
- [ ] Performance is acceptable
- [ ] Accessibility is verified
- [ ] Ready for production

---

**Test Date:** _______________  
**Tester Name:** _______________  
**Notes:** _______________________________________________

