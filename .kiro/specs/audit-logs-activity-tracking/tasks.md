# Implementation Plan: Audit Logs & Activity Tracking

## Overview

This implementation adds a comprehensive audit logging and activity tracking system to the gCODE-Hub admin panel. The feature enables administrators to monitor all user activities, investigate suspicious behavior, and generate compliance reports. The implementation follows a modular approach with clear separation between frontend UI components, data fetching logic, real-time updates, and backend integration points.

## Task Dependency Graph

```
┌─────────────────────────────────────────────────────────────────┐
│ PHASE 1: SIDEBAR & BACKEND SETUP                               │
│ [1.1] Update AdminLayout sidebar → [1.2] Create API contracts  │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ PHASE 2: CORE COMPONENTS                                        │
│ [2.1] AuditLogsPage main container                             │
│ [2.2] AuditLogsTable display component                         │
│ [2.3] Pagination controls                                      │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ PHASE 3: BASIC FILTERS & HOOKS                                 │
│ [3.1] useAuditLogs hook                                        │
│ [3.2] useAuditFilters hook                                     │
│ [3.3] Filter UI components (User, Action, Date, Resource)      │
│ [3.4] Keyword search & outcome filters                         │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ PHASE 4: ADVANCED FEATURES                                      │
│ [4.1] CSV export service & button                              │
│ [4.2] Real-time updates with useRealTimeUpdates               │
│ [4.3] User activity dashboard modal                            │
│ [4.4] Error handling & connection indicators                   │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ PHASE 5: MOBILE & POLISH                                        │
│ [5.1] Responsive design for mobile                             │
│ [5.2] Filter presets & state persistence                       │
└─────────────┬───────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│ PHASE 6: TESTING & VERIFICATION                                │
│ [6.1] Unit tests for filters & utilities                       │
│ [6.2] Property tests for correctness properties                │
│ [6.3] Integration & E2E tests                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Tasks

### Phase 1: Sidebar Integration & Backend Setup

- [ ] 1.1 Add Audit Logs to AdminLayout sidebar
  - Update `admin/src/layouts/AdminLayout.jsx` to include Audit Logs menu item
  - Position after "Sync Logs" and before "Settings" in the links array
  - Use appropriate icon (e.g., `ShieldAlert` or `Activity` from lucide-react)
  - Label: "Audit Logs"
  - Route: `/audit-logs`
  - Ensure mobile sidebar closes when menu item clicked
  - _Requirements: 1.1, 1.2, 1.3, 23.1-23.5_

- [ ] 1.2 Create API route and define backend contracts
  - Document required backend API endpoints and response formats (from design document)
  - Create placeholder backend integration file: `admin/src/services/auditLogsApi.js`
  - Define TypeScript interfaces for ActivityLog data structure
  - Include mock data helper function for testing UI without backend
  - _Requirements: 19.1-19.5, 20.1-20.5_

### Phase 2: Core Page Components

- [ ] 2.1 Create main AuditLogsPage component
  - Create `admin/src/pages/admin/AuditLogsPage.jsx`
  - Set up authentication check and redirect if not authorized
  - Initialize state for filters, logs, pagination, loading, errors
  - Manage real-time connection lifecycle (connect on mount, disconnect on unmount)
  - Implement error boundary for API failures
  - _Requirements: 1.1, 19.1-19.5, 21.1-21.6_

- [ ] 2.2 Create AuditLogsTable component
  - Create `admin/src/components/audit-logs/AuditLogsTable.jsx`
  - Display columns: Action, User, Resource, Timestamp, Status, IP Address
  - Format timestamps as readable format (e.g., "Jan 15, 2024 14:30:45")
  - Display status with visual indicators (green for Success, red for Failure)
  - Sort logs in reverse chronological order (newest first)
  - Include row hover effects for additional details (optional expandable rows)
  - Handle empty state gracefully
  - _Requirements: 2.1-2.10_

- [ ] 2.3 Create PaginationControls component
  - Create `admin/src/components/audit-logs/PaginationControls.jsx`
  - Display 50 logs per page
  - Show Previous button, page indicators, Next button
  - Display "Page X of Y" and total record count
  - Disable Previous on first page, Next on last page
  - Handle page navigation callbacks
  - _Requirements: 10.1-10.9_

### Phase 3: Filter System & Data Hooks

- [ ] 3.1 Create useAuditLogs custom hook
  - Create `admin/src/hooks/useAuditLogs.js`
  - Accept filters object and current page as parameters
  - Fetch logs from API with query parameters
  - Handle loading, error, and success states
  - Support pagination with page offset calculation
  - Cache results to avoid duplicate requests
  - Return: logs, currentPage, totalPages, totalLogs, loading, error, fetchLogs, goToPage
  - _Requirements: 2.1, 20.1-20.5_

- [ ] 3.2 Create useAuditFilters custom hook
  - Create `admin/src/hooks/useAuditFilters.js`
  - Manage filter state: user, actionTypes, dateRange, resourceTypes, keyword, outcome
  - Persist filters to URL query parameters for bookmarking
  - Provide setters for each filter type
  - Include clearAllFilters functionality
  - Return: filters object and all setter methods
  - _Requirements: 4.1-4.5, 5.1-5.5, 6.1-6.7, 7.1-7.5, 8.1-8.7, 9.1-9.6, 18.1-18.5_

- [ ] 3.3 Create User filter component
  - Create `admin/src/components/audit-logs/UserFilter.jsx`
  - Render dropdown showing all users with log entries
  - Fetch user list on component mount or on demand
  - Handle user selection and clearing
  - Display selected user clearly
  - _Requirements: 4.1-4.5_

- [ ] 3.4 Create ActionType filter component
  - Create `admin/src/components/audit-logs/ActionTypeFilter.jsx`
  - Render checkboxes for all action types: Login, Logout, Create, Update, Delete, Bulk Import, Settings Change, Failed Login, Password Reset, Permission Change
  - Support multi-select with OR logic
  - Show selected count
  - Display "Clear" option
  - _Requirements: 5.1-5.5_

- [ ] 3.5 Create DateRange filter component
  - Create `admin/src/components/audit-logs/DateRangeFilter.jsx`
  - Provide preset buttons: Last 24 hours, Last 7 days, Last 30 days, Last 90 days
  - Include Custom range option with date picker
  - Validate that start date is before end date
  - Display error messages for invalid ranges
  - Show currently active filter
  - _Requirements: 6.1-6.7_

- [ ] 3.6 Create ResourceType filter component
  - Create `admin/src/components/audit-logs/ResourceTypeFilter.jsx`
  - Render checkboxes for all resource types: Vacancy, Product, Service, Tender, Internship, Course, News, Event, User, Settings
  - Support multi-select with OR logic
  - Show selected count
  - Display "Clear" option
  - _Requirements: 7.1-7.5_

- [ ] 3.7 Create KeywordSearch filter component
  - Create `admin/src/components/audit-logs/KeywordSearchFilter.jsx`
  - Text input for keyword search
  - Search across: username, resource name, action type, error messages
  - Case-insensitive search
  - Debounce search input by 300ms before API call
  - Display search result count
  - Show "Clear search" option
  - _Requirements: 8.1-8.7_

- [ ] 3.8 Create Outcome filter component
  - Create `admin/src/components/audit-logs/OutcomeFilter.jsx`
  - Render checkboxes for Success and Failure
  - Support independent selection or both selected
  - Show selected state clearly
  - _Requirements: 9.1-9.6_

- [ ] 3.9 Create LogsFilters container component
  - Create `admin/src/components/audit-logs/LogsFilters.jsx`
  - Compose all filter components together
  - Display filter summary when filters are active (e.g., "User=admin, Action=Create")
  - Provide "Clear all filters" button
  - Coordinate filter updates with AND logic
  - Debounce filter changes by 500ms before API call
  - _Requirements: 18.1-18.5_

### Phase 4: Advanced Features

- [ ] 4.1 Create csvExportService
  - Create `admin/src/services/csvExportService.js`
  - Generate CSV from log array with all required columns: timestamp, user, action, resource_type, resource_name, status, ip_address, details
  - Include headers on first row
  - Ensure UTF-8 encoding
  - Create downloadable blob with filename pattern: `audit_logs_YYYY-MM-DD_HH-MM-SS.csv`
  - Export function(s) for converting logs to CSV string
  - _Requirements: 17.1-17.9_

- [ ] 4.2 Create CSVExportButton component
  - Create `admin/src/components/audit-logs/CSVExportButton.jsx`
  - Trigger CSV generation for current filtered logs
  - Show loading indicator during export
  - Display error message if export fails with retry option
  - Handle edge case: too many logs to export (limit 10,000)
  - _Requirements: 17.1-17.9_

- [ ] 4.3 Create useRealTimeUpdates custom hook
  - Create `admin/src/hooks/useRealTimeUpdates.js`
  - Establish WebSocket connection to `/ws/audit-logs` or fallback to polling
  - Send filter state to server after connection
  - Receive new logs from server and filter them based on current filters
  - Update new logs within 5 seconds of action occurring
  - Auto-reconnect on connection loss with exponential backoff (5s, 10s, 20s, 30s+)
  - Display connection status indicator
  - Return: isConnected, newLogs, connect, disconnect, subscribe, unsubscribe
  - Properly clean up connection on component unmount
  - _Requirements: 16.1-16.7_

- [ ] 4.4 Create RealTimeIndicator component
  - Create `admin/src/components/audit-logs/RealTimeIndicator.jsx`
  - Display connection status badge (Connected/Disconnected/Reconnecting)
  - Show indicator color based on connection state (green/red/yellow)
  - Display in page header next to export button
  - _Requirements: 16.5-16.7_

- [ ] 4.5 Create UserActivityDashboard component (optional)
  - Create `admin/src/components/audit-logs/UserActivityDashboard.jsx`
  - Display as modal triggered when user name/ID clicked in table
  - Show user's last 10 actions with timestamps and resource details
  - Display login history (last 5 logins)
  - Display failed login attempts (last 5)
  - Show user permissions and role
  - Display action summary counts (creates, updates, deletes, etc.)
  - _Requirements: 15.1-15.6_

- [ ] 4.6 Implement comprehensive error handling
  - Add try-catch blocks to all API calls
  - Display user-friendly error messages for each failure type
  - Implement retry logic for transient errors
  - Add error boundaries around key components
  - Log errors to console for debugging
  - _Requirements: 21.1-21.6_

### Phase 5: Responsive Design & Polish

- [ ] 5.1 Implement responsive layout for mobile
  - Update all components for mobile viewport (≤600px width)
  - Stack filters vertically on mobile, hide secondary filters behind accordion/collapsible
  - Prioritize table columns: timestamp, user, action, status
  - Make secondary columns (IP address, resource) accessible via row expansion or swipe
  - Keep sticky filter bar or provide back-to-top navigation
  - Ensure export button remains accessible
  - Close sidebar when clicking audit logs menu item on mobile
  - Test on tablet (600px-1024px) breakpoint
  - _Requirements: 24.1-24.6_

- [ ] 5.2 Add filter state persistence & presets
  - Persist selected filters to localStorage (optional enhancement)
  - Allow users to save custom filter presets with names
  - Provide quick-load buttons for saved presets
  - Store preset list in localStorage with ability to manage (save/delete)
  - _Requirements: 18.4, 18.5_

### Phase 6: Testing & Verification

- [ ] 6.1 Write unit tests for filter logic and utilities
  - Create test file: `admin/src/components/audit-logs/__tests__/filters.test.js`
  - Test date range validation (start before end)
  - Test AND logic for combined filters
  - Test keyword search matching (case-insensitive)
  - Test filter state persistence to/from URL params
  - Test CSV generation (column mapping, encoding)
  - Test pagination calculations
  - Test sorting order (reverse chronological)
  - _Requirements: 4.1-4.5, 5.1-5.5, 6.1-6.7, 8.1-8.7, 10.1-10.9_

- [ ]* 6.2 Write property-based tests for correctness properties
  - Create test file: `admin/src/components/audit-logs/__tests__/properties.test.js`
  - **Property 1: Logs Always Sorted Reverse Chronologically** - For any set of logs, verify newest first ordering
  - **Property 2: User Filter Produces Matching Results Only** - For any selected user, all returned logs match that user
  - **Property 3: Action Type Filter Produces Matching Results** - For any selected action types, results match one of the selected types
  - **Property 4: Date Range Filter Produces Temporally Bounded Results** - For any date range, results fall within [start, end]
  - **Property 5: Resource Type Filter Produces Matching Results** - For any selected resource types, results match one of the selected types
  - **Property 6: Keyword Search Matches Across All Fields** - For any keyword, results contain keyword in username, resource name, action type, or error message
  - **Property 7: Outcome Filter Shows Only Matching Statuses** - For any selected outcomes, results match selected outcomes
  - **Property 8: Pagination Displays Exactly 50 Logs Per Page** - For any page, response contains exactly 50 logs (or fewer on last page)
  - **Property 9: Combined Filters Use AND Logic** - For any combination of filters, results satisfy ALL conditions simultaneously
  - **Property 10: Real-time Updates Respect Current Filters** - For any active filters, new logs only appear if matching all filters
  - **Property 11: CSV Export Contains All Filtered Logs** - For any filters, CSV contains all matching logs with required columns
  - **Property 12: Log Data Integrity - Write and Read Consistency** - For any log, retrieved data matches written data exactly
  - Use fast-check or similar PBT library for generating test inputs
  - Each property test should reference its corresponding design property
  - _Requirements: All filter and data integrity requirements_

- [ ]* 6.3 Write integration tests with Cypress
  - Create test file: `cypress/e2e/audit-logs.cy.js`
  - Test audit logs page navigation from sidebar
  - Test page loads with mock data if API available
  - Test each filter works independently (user, action, date, resource, keyword, outcome)
  - Test combined filters work together with AND logic
  - Test pagination navigation
  - Test CSV export triggers and downloads
  - Test real-time connection indicator (mock WebSocket if needed)
  - Test error states and retry functionality
  - Test mobile responsiveness (viewport 600px and 1024px)
  - Test authentication/authorization (redirect if not logged in, 403 if not admin)
  - _Requirements: 1.1, 2.1-2.10, 4.1-4.5, all filter requirements, 17.1-17.9, 19.1-19.5, 24.1-24.6_

- [ ] 6.4 Checkpoint - Ensure all tests pass
  - Run unit tests: verify all pass
  - Run property-based tests: verify all pass with minimum 100 iterations
  - Run integration tests: verify E2E flows work end-to-end
  - Verify no console errors or warnings
  - Verify responsive design on multiple breakpoints
  - Ask user if any questions or issues arise

### Phase 7: Backend Integration & Performance (Parallel with Frontend)

- [ ] 7.1 Backend: Set up audit log database schema
  - Create database table/collection for audit logs with proper indexes
  - Indexes required: (timestamp DESC, userId), (actionType, timestamp DESC), (resourceType, timestamp DESC), (outcome, timestamp DESC), (userId, timestamp DESC)
  - Add full-text search index on: userEmail, resourceName, errorMessage
  - Set up connection retry logic
  - _Requirements: 3.1-3.11, 11.1-11.5, 22.1-22.4_

- [ ] 7.2 Backend: Implement core audit logging middleware/functions
  - Create logging service to record all tracked action types
  - Log Login, Logout, Create, Update, Delete, Bulk Import, Settings Change, Failed Login, Password Reset, Permission Change
  - Capture timestamp (ISO 8601), user ID, action type, resource, outcome, IP address, error message, additional details
  - Ensure append-only writes (no updates to existing logs)
  - Validate all required fields present before storing
  - _Requirements: 3.1-3.11, 22.1-22.4_

- [ ] 7.3 Backend: Implement audit log API endpoints
  - `GET /api/v1/admin/audit-logs` - Paginated logs with filtering (50 per page)
  - `GET /api/v1/admin/audit-logs/users` - List of users with log entries
  - `GET /api/v1/admin/audit-logs/stats` - Summary statistics
  - `POST /api/v1/admin/audit-logs/export/csv` - Generate and return CSV file
  - Implement query parameter validation for filters
  - Verify JWT token on every request
  - Verify user has admin role
  - Apply AND logic for combined filters
  - Return results within 2 seconds (3 seconds for complex filters)
  - _Requirements: 19.1-19.5, 20.1-20.5_

- [ ] 7.4 Backend: Implement email alert service
  - Create alert service for critical actions
  - Bulk import alerts: capture item count, resource type, status, completion time
  - Suspicious login alerts: detect 3+ failed logins within 15 minutes from same IP
  - Admin action alerts: permissions changes, resource deletion, settings changes
  - Send alerts to primary admin account
  - Include relevant details and links to audit logs
  - Prevent duplicate alerts within 1 hour for same user/IP
  - Don't block main actions if email fails
  - _Requirements: 12.1-12.6, 13.1-13.6, 14.1-14.7_

- [ ] 7.5 Backend: Implement real-time updates (WebSocket or polling)
  - Set up WebSocket server at `/ws/audit-logs`
  - Handle client filter subscriptions
  - Broadcast new logs to connected clients that match their filters
  - Or implement polling endpoint: `GET /api/v1/admin/audit-logs/updates` with timestamp parameter
  - Ensure updates delivered within 5 seconds of action occurring
  - _Requirements: 16.1-16.7_

- [ ] 7.6 Backend: Implement log retention and archival
  - Logs retained indefinitely in primary storage
  - Archive logs older than 5 years to secondary storage
  - Ensure archived logs still accessible via API
  - Preserve all data integrity during archival
  - _Requirements: 11.1-11.5_

### Phase 8: Final Integration & Deployment

- [ ] 8.1 Integrate frontend with real backend endpoints
  - Update `admin/src/services/auditLogsApi.js` with real API base URL
  - Remove mock data helpers
  - Test with live data
  - Verify all filter combinations work correctly with real data
  - Test pagination with large datasets
  - _Requirements: All_

- [ ] 8.2 Performance optimization
  - Implement log table virtualization for large datasets
  - Optimize API queries with proper database indexing
  - Add caching strategy for user list and action type options
  - Monitor API response times
  - _Requirements: 20.1-20.5_

- [ ] 8.3 Security audit
  - Verify JWT token validation on all endpoints
  - Verify admin role check on all endpoints
  - Verify unauthenticated users redirected to login
  - Verify non-admin users see 403 error
  - Test with different user roles
  - _Requirements: 19.1-19.5_

- [ ] 8.4 Final checkpoint - All features complete
  - Verify all requirements implemented
  - Run full test suite
  - Verify all properties pass
  - Test on multiple browsers (Chrome, Firefox, Safari, Edge)
  - Test mobile responsiveness
  - Ask user if ready for production deployment

## Notes

- All tasks marked with `*` are optional and can be skipped for MVP delivery
- Optional tasks include: UserActivityDashboard modal, property-based tests, advanced E2E tests, filter presets
- Core implementation (tasks 1.1-5.2) provides full audit logging with all required filters and pagination
- Real-time updates (task 4.3) can be implemented as polling fallback if WebSocket infrastructure unavailable
- Backend tasks (Phase 7) can be developed in parallel with frontend tasks
- Each task should reference specific requirements for traceability
- Testing focuses on correctness properties that validate universal behaviors across inputs
- Mobile responsiveness is critical for admin use on-the-go scenarios
- Error handling and retry logic are essential for reliability in production environments
