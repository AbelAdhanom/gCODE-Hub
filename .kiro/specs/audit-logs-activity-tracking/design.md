# Design Document: Audit Logs & Activity Tracking

## Architecture Overview

The Audit Logs & Activity Tracking system is a full-stack feature consisting of:

1. **Frontend (React/Vite Admin)**: Audit logs page with advanced filtering, real-time updates, and CSV export
2. **Backend (Node.js API)**: RESTful endpoints for log retrieval, filtering, and searching
3. **Database Layer**: Audit log persistence with indexing for efficient querying
4. **Real-time Communication**: WebSocket or polling for live activity feed updates
5. **Email Alert Service**: Notification system for critical actions

This design focuses primarily on the frontend implementation with clear API contracts for backend integration.

## Frontend Architecture

### Component Structure

```
src/
├── pages/
│   └── admin/
│       └── AuditLogsPage.jsx           # Main audit logs page
├── components/
│   └── audit-logs/
│       ├── AuditLogsTable.jsx          # Logs table display
│       ├── LogsFilters.jsx             # Filter controls container
│       ├── FilterBar.jsx               # Individual filter UI
│       ├── UserFilter.jsx              # User dropdown filter
│       ├── ActionTypeFilter.jsx        # Action type checkboxes
│       ├── DateRangeFilter.jsx         # Date range picker
│       ├── ResourceTypeFilter.jsx      # Resource type checkboxes
│       ├── KeywordSearchFilter.jsx     # Keyword search input
│       ├── OutcomeFilter.jsx           # Success/Failure checkboxes
│       ├── PaginationControls.jsx      # Page navigation
│       ├── CSVExportButton.jsx         # CSV export trigger
│       ├── UserActivityDashboard.jsx   # Optional user summary modal
│       └── RealTimeIndicator.jsx       # Connection status indicator
├── hooks/
│   ├── useAuditLogs.js                # Log fetching hook
│   ├── useAuditFilters.js             # Filter state management
│   └── useRealTimeUpdates.js          # WebSocket/polling hook
├── services/
│   ├── auditLogsApi.js                # API calls for logs
│   ├── csvExportService.js            # CSV generation
│   └── realtimeService.js             # WebSocket management
└── types/
    └── auditLogs.ts                    # TypeScript interfaces
```

### Component Details

#### AuditLogsPage.jsx (Main Container)
- Integrates with AdminLayout sidebar
- Manages overall page state and layout
- Handles authentication and authorization checks
- Coordinates between filters and log display
- Manages real-time connection lifecycle

**State Management:**
```javascript
{
  filters: {
    user: string | null,
    actionTypes: string[],
    dateRange: { start: Date, end: Date },
    resourceTypes: string[],
    keyword: string,
    outcome: string[] // ['Success', 'Failure']
  },
  logs: ActivityLog[],
  currentPage: number,
  totalPages: number,
  totalLogs: number,
  loading: boolean,
  error: string | null,
  realtimeConnected: boolean,
  csvExporting: boolean
}
```

#### AuditLogsTable.jsx
- Displays logs in a table format with columns: Action, User, Resource, Timestamp, Status, IP Address
- Reverse chronological ordering (newest first)
- Handles hover interactions for additional details (optional)
- Formats timestamps in readable format: "Jan 15, 2024 14:30:45"
- Visual status indicators (green for Success, red for Failure)

#### LogsFilters.jsx
- Container component managing all filter controls
- Displays filter summary when active
- Provides "Clear all filters" functionality
- Applies AND logic when multiple filters are used
- Auto-updates logs on filter change (debounced)

#### Individual Filter Components
- **UserFilter.jsx**: Dropdown with all users who have log entries
- **ActionTypeFilter.jsx**: Checkboxes for all action types (Login, Logout, Create, Update, Delete, Bulk Import, Settings Change, Failed Login, Password Reset, Permission Change)
- **DateRangeFilter.jsx**: Presets (Last 24h, 7d, 30d, 90d) + custom date picker
- **ResourceTypeFilter.jsx**: Checkboxes for resource types (Vacancy, Product, Service, Tender, Internship, Course, News, Event, User, Settings)
- **KeywordSearchFilter.jsx**: Search input for username, resource name, action type, error messages
- **OutcomeFilter.jsx**: Checkboxes for Success and Failure

#### PaginationControls.jsx
- Displays 50 logs per page
- Shows: Previous button, page numbers, Next button
- Displays "Page X of Y" indicator
- Previous/Next disabled appropriately
- Direct page navigation via numbered buttons

#### CSVExportButton.jsx
- Triggers CSV generation for filtered logs
- Shows loading indicator during export
- Displays filename: `audit_logs_YYYY-MM-DD_HH-MM-SS.csv`
- Includes error handling and retry option

#### UserActivityDashboard.jsx (Optional)
- Modal or side panel showing user summary
- Last 10 actions, last 5 logins, last 5 failed login attempts
- User permissions and role display
- Action summary counts (creates, updates, deletes, etc.)

#### RealTimeIndicator.jsx
- Connection status badge (Connected/Disconnected)
- Shows when connection is lost
- Triggers reconnection attempts

### Custom Hooks

#### useAuditLogs.js
```javascript
const {
  logs,
  currentPage,
  totalPages,
  totalLogs,
  loading,
  error,
  fetchLogs,
  goToPage
} = useAuditLogs(filters, page)
```
- Fetches logs from backend API
- Handles pagination
- Applies filters via query parameters
- Caches results appropriately

#### useAuditFilters.js
```javascript
const {
  filters,
  setUserFilter,
  setActionTypeFilter,
  setDateRangeFilter,
  setResourceTypeFilter,
  setKeywordSearch,
  setOutcomeFilter,
  clearAllFilters,
  getFilterSummary
} = useAuditFilters()
```
- Manages filter state
- Persists filters to URL query params
- Provides filter application methods

#### useRealTimeUpdates.js
```javascript
const {
  isConnected,
  newLogs,
  connect,
  disconnect,
  subscribe,
  unsubscribe
} = useRealTimeUpdates(filters, onNewLog)
```
- Manages WebSocket or polling connection
- Filters real-time updates based on current filters
- Notifies UI of new logs within 5 seconds
- Handles reconnection on connection loss

### Services

#### auditLogsApi.js
**API Endpoints:**
- `GET /api/v1/admin/audit-logs` - Fetch paginated logs
- `GET /api/v1/admin/audit-logs/users` - Get list of users with logs
- `GET /api/v1/admin/audit-logs/stats` - Get summary statistics
- `POST /api/v1/admin/audit-logs/export/csv` - Trigger CSV export

**Query Parameters:**
```
page: number (default: 1)
limit: number (default: 50)
user: string (optional)
actionTypes: string[] (optional)
resourceTypes: string[] (optional)
keyword: string (optional)
outcome: string[] (optional) - 'Success' | 'Failure'
startDate: ISO8601 (optional)
endDate: ISO8601 (optional)
```

**Response Format:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "timestamp": "2024-01-15T14:30:45Z",
      "user": "admin@example.com",
      "actionType": "Create",
      "resource": "Product #123",
      "resourceType": "Product",
      "outcome": "Success",
      "ipAddress": "192.168.1.1",
      "details": {}
    }
  ],
  "pagination": {
    "current": 1,
    "total": 5,
    "perPage": 50,
    "total_records": 215
  }
}
```

#### csvExportService.js
- Generates CSV from log array
- Columns: timestamp, user, action, resource_type, resource_name, status, ip_address, details
- Handles UTF-8 encoding
- Creates downloadable blob with timestamp filename

#### realtimeService.js
- Establishes WebSocket connection to `/ws/audit-logs`
- Falls back to polling on `/api/v1/admin/audit-logs/updates`
- Sends filter state to server for filtered updates
- Reconnects automatically with exponential backoff
- Closes connection when page unmounts

## Backend API Design

### Data Model: ActivityLog
```javascript
{
  id: UUID,
  timestamp: ISO8601,
  userId: UUID,
  userEmail: string,
  actionType: enum (Login, Logout, Create, Update, Delete, Bulk Import, Settings Change, Failed Login, Password Reset, Permission Change),
  resourceType: enum (Vacancy, Product, Service, Tender, Internship, Course, News, Event, User, Settings),
  resourceId: UUID | null,
  resourceName: string | null,
  outcome: enum (Success, Failure),
  ipAddress: string (IPv4 or IPv6),
  errorMessage: string | null,
  details: JSON (additional context),
  createdAt: ISO8601,
  // For audit integrity:
  checksum: string (optional, for sensitive logs)
}
```

### Database Schema Considerations

**Indexes Required:**
- `(timestamp DESC, userId)` - For reverse chronological filtering by user
- `(actionType, timestamp DESC)` - For action type filtering
- `(resourceType, timestamp DESC)` - For resource type filtering
- `(outcome, timestamp DESC)` - For outcome filtering
- `(userId, timestamp DESC)` - For user activity analysis
- Full-text index on: `userEmail, resourceName, errorMessage` for keyword search

**Partitioning Strategy:**
- Consider monthly partitioning by timestamp for performance with large datasets
- Archive logs older than 5 years to secondary storage (cold tier)

### API Endpoints

**GET /api/v1/admin/audit-logs**
- Fetch paginated logs with optional filters
- Performance SLA: < 2 seconds for first page, < 3 seconds for filtered queries
- Query parameters support AND logic (all conditions must match)

**GET /api/v1/admin/audit-logs/users**
- Return list of users with active log entries
- Used for populating user filter dropdown
- Response: `{ success: true, data: [{ id: UUID, email: string }] }`

**GET /api/v1/admin/audit-logs/stats**
- Summary statistics for dashboard
- Response: `{ totalLogs, todayLogs, criticalActionsCount, suspiciousActivitiesCount }`

**POST /api/v1/admin/audit-logs/export/csv**
- Generate and return CSV file
- Request body includes current filters
- Response: `{ success: true, downloadUrl: string, filename: string }`

**WebSocket /ws/audit-logs**
- Establishes connection for real-time updates
- Client sends filter state after connection
- Server sends new logs matching filters
- Connection close on page leave

### Authentication & Authorization

- All endpoints require JWT token in Authorization header
- All endpoints verify user has admin role
- Log data is never exposed to non-admin users
- Unauthenticated requests redirect to login

## Data Flow

### Filtering Flow
1. User modifies filter in UI (e.g., selects a user)
2. `useAuditFilters` updates filter state
3. URL query parameters updated
4. `useAuditLogs` detects filter change via useEffect
5. API called with all current filters
6. Results returned with AND logic applied
7. Table re-renders with new data
8. Real-time subscription updated if connected

### Pagination Flow
1. User clicks page number or Next/Previous
2. `currentPage` state updated
3. `useAuditLogs` fetches new page
4. Table scrolls to top (or page header)
5. Pagination controls updated

### Real-time Update Flow
1. Page mounts: `useRealTimeUpdates` establishes connection
2. New log occurs on backend
3. Backend broadcasts to connected clients with filters applied
4. Update received within 5 seconds
5. New log prepended to table
6. Page 1 remains visible
7. User is notified (optional toast)

### CSV Export Flow
1. User clicks "Export as CSV"
2. Current filters serialized
3. API called with filters
4. Backend generates CSV from matching logs
5. File downloaded with timestamp filename
6. Loading indicator shown during generation

## Real-time Implementation

### WebSocket Approach (Preferred)
- Lower latency (< 1 second updates)
- More efficient for live data
- Requires server WebSocket support
- Reconnection logic with exponential backoff

### Polling Fallback
- Polls `/api/v1/admin/audit-logs/updates` every 5 seconds
- Includes timestamp of last received log to get only new entries
- Better browser compatibility
- Higher server load

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Logs Always Sorted Reverse Chronologically

*For any* set of activity logs with different timestamps, when displayed in the audit logs table, they should be ordered with the newest logs appearing first (sorted by timestamp in descending order).

**Validates: Requirements 2.3**

### Property 2: IP Address Format Validation

*For any* IP address stored in a log, when displayed in the audit logs table, it should be in valid IPv4 or IPv6 standard notation (not malformed or truncated).

**Validates: Requirements 2.9**

### Property 3: User Filter Produces Matching Results Only

*For any* selected user and any set of activity logs, when the User filter is applied, the displayed logs should contain only entries where the user matches the selected user, and no logs from other users should appear.

**Validates: Requirements 4.1, 4.2, 4.3**

### Property 4: Action Type Filter Produces Matching Results

*For any* set of selected action types and any set of activity logs, when the Action Type filter is applied, the displayed logs should contain only entries where the actionType matches one of the selected types. If multiple types are selected, it uses OR logic (any matching type is included).

**Validates: Requirements 5.1, 5.2, 5.3**

### Property 5: Date Range Filter Produces Temporally Bounded Results

*For any* selected date range (start and end dates) and any set of activity logs, when the Date Range filter is applied, the displayed logs should only include entries where the timestamp falls within the range [startDate, endDate] inclusive.

**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

### Property 6: Resource Type Filter Produces Matching Results

*For any* set of selected resource types and any set of activity logs, when the Resource Type filter is applied, the displayed logs should contain only entries where resourceType matches one of the selected types (OR logic for multiple selections).

**Validates: Requirements 7.1, 7.2, 7.3**

### Property 7: Keyword Search Matches Across All Fields

*For any* keyword search term and any set of activity logs, when the search is applied, the displayed logs should contain only entries where the keyword appears (case-insensitive) in at least one of: username, resource name, action type, or error messages. Results should be a subset of the full log set.

**Validates: Requirements 8.1, 8.2, 8.3, 8.4**

### Property 8: Outcome Filter Shows Only Matching Statuses

*For any* set of selected outcomes (Success, Failure, or both) and any set of activity logs, when the Outcome filter is applied, the displayed logs should contain only entries where the outcome matches one of the selected values.

**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6**

### Property 9: Pagination Displays Exactly 50 Logs Per Page

*For any* valid page number and any set of filtered logs, when a page is requested, the response should contain exactly 50 logs (or fewer if it's the last page with fewer remaining logs), and the logs should correspond to the correct offset for that page number.

**Validates: Requirements 10.1, 10.2, 10.3**

### Property 10: Combined Filters Use AND Logic

*For any* combination of multiple active filters (user AND action type AND date range AND resource type AND keyword AND outcome), the displayed logs should satisfy ALL filter conditions simultaneously. A log appears only if it matches every single applied filter.

**Validates: Requirements 18.1, 18.2, 18.3, 18.4, 18.5**

### Property 11: Real-time Updates Respect Current Filters

*For any* set of active filters on the audit logs page, when a new log is created on the backend within 5 seconds, if the new log matches all active filters, it should appear at the top of the table. If it doesn't match the filters, it should not appear.

**Validates: Requirements 16.1, 16.2, 16.3, 16.4**

### Property 12: CSV Export Contains All Filtered Logs

*For any* set of applied filters and any set of logs matching those filters, when CSV export is triggered, the generated CSV file should contain all logs matching the current filters (with no additions or omissions) with all required columns (timestamp, user, action, resource_type, resource_name, status, ip_address, details) and UTF-8 encoding.

**Validates: Requirements 17.1, 17.2, 17.3, 17.4, 17.5, 17.6, 17.7**

### Property 13: Log Data Integrity - Write and Read Consistency

*For any* activity log written to the system, when that log is subsequently read (either immediately or after archival), the retrieved log data should exactly match what was written, with no modifications to any fields except the archival status. Logs follow append-only semantics.

**Validates: Requirements 22.1, 22.2, 22.3, 22.4**

## UI Layout & Responsiveness

### Desktop Layout (≥1024px)
```
┌─────────────────────────────────────────────┐
│ Audit Logs                                   │
├─────────────────────────────────────────────┤
│ 🔍 Keyword Search | User ▼ | Actions ☐ ☐   │
│ Date Range ▼ | Resources ☐ ☐ | Outcome ☐ ☐ │
│ [Clear All Filters] [Export CSV] [Status]   │
├─────────────────────────────────────────────┤
│ Active Filters: User=admin, Action=Create   │
├─────────────────────────────────────────────┤
│ │ Action │ User │ Resource │ Time │ IP │    │
│ ├────────┼──────┼──────────┼──────┼────┤    │
│ │ Create │ ...  │ ...      │ ...  │... │    │
│ │ Update │ ...  │ ...      │ ...  │... │    │
│ └────────┴──────┴──────────┴──────┴────┘    │
├─────────────────────────────────────────────┤
│ ◀ Page 1 of 5 ... 3 4 5 ▶ (showing 50-215) │
└─────────────────────────────────────────────┘
```

### Tablet Layout (600px - 1024px)
- Filters stack vertically with collapsible sections
- Table columns prioritized or scrollable
- Pagination remains accessible

### Mobile Layout (≤600px)
- Vertical filter stack
- Table shows: Action, User, Status, Timestamp
- Resource and IP address behind expandable rows or swipe
- Sticky header for filters
- Floating export button

## Error Handling Strategy

### API Errors
- Network timeouts: "Connection timeout. Retrying..."
- 401 Unauthorized: Redirect to login
- 403 Forbidden: "Access denied. Admin role required."
- 500 Server Error: "Failed to load logs. Please refresh."
- 400 Bad Request: Display specific validation error

### Real-time Connection Errors
- Connection lost: Show "Real-time connection lost. Retrying..."
- Auto-reconnect every 5, 10, 20, 30+ seconds (exponential backoff)
- Fallback to manual refresh or polling

### CSV Export Errors
- Generation timeout: "Export took too long. Please try again."
- Large dataset: "Too many logs to export. Please apply filters."
- Display retry button

## Performance Considerations

- Log table uses virtualization for large datasets (only render visible rows)
- Debounce keyword search by 300ms before API call
- Debounce filter changes by 500ms before API call
- Implement query parameter caching to avoid duplicate requests
- Real-time updates prepended to list, maintaining existing pagination
- CSV export limited to 10,000 rows maximum per export
- Frontend caching of user list and action type options

## Integration Points

### Backend Dependencies
- JWT Authentication via Authorization header
- Admin role verification on API layer
- Audit log storage with proper indexing
- Email service for alerts (Nodemailer or SendGrid)
- WebSocket or Server-Sent Events infrastructure
- Archival system for logs > 5 years old

### External Services
- Email alerts for bulk imports, suspicious logins, admin actions
- Monitoring/logging for API performance
- Real-time infrastructure (optional WebSocket service)

## Testing Strategy

### Unit Tests
- Filter logic (AND/OR combinations, date validation)
- CSV generation (column mapping, encoding)
- Timestamp formatting
- IP address validation

### Property-Based Tests (13 properties)
- Reverse chronological ordering
- Filter correctness (user, action type, date range, resource type, keyword, outcome)
- Combined filter AND logic
- Pagination accuracy
- Real-time filter application
- CSV export completeness
- Log data integrity

### Integration Tests
- Authentication flow (redirect on unauth, permission check)
- API calls with various filter combinations
- Real-time connection and reconnection
- CSV download trigger and filename
- Error handling and recovery

### E2E Tests (Cypress)
- Navigate to audit logs page
- Apply various filter combinations
- Export to CSV
- Check real-time update on new action
- Mobile responsiveness

## Security Considerations

- All endpoints require JWT token and admin role verification
- Logs contain potentially sensitive data (IP addresses, actions) - never expose to non-admins
- Rate limiting on API endpoints to prevent log spam/DoS
- Input validation on all filter parameters
- SQL injection prevention via parameterized queries
- XSS prevention via React's built-in sanitization
- CSRF token validation if needed

## Future Enhancements

1. Log data visualization (charts of actions over time)
2. Saved filter presets for quick access
3. Advanced query language for complex searches
4. Log retention policies configurable per admin
5. Digital signatures/checksums for compliance
6. Integration with external security tools (SIEM)
7. Machine learning for anomaly detection
8. Compliance report generation (GDPR, SOC 2, ISO 27001)
