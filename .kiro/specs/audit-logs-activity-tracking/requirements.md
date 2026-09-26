# Requirements Document: Audit Logs & Activity Tracking

## Introduction

The Audit Logs & Activity Tracking system provides a comprehensive record of all administrative actions and suspicious activities within the gCODE-Hub platform. The system logs all user actions including login/logout events, resource CRUD operations, bulk imports, settings changes, authentication failures, and permission modifications. Administrators can search, filter, and analyze logs with advanced filtering capabilities including keyword search, user filtering, action type filtering, date range filtering, resource type filtering, and outcome filtering. The system retains logs indefinitely for compliance and forensic analysis, displays logs with pagination (50 per page), and provides email alerts for critical actions such as bulk imports and suspicious login attempts. A real-time activity feed shows recent user actions, and logs can be exported as CSV files.

## Glossary

- **Audit_Logs_Page**: The main audit logs interface accessible from the admin sidebar
- **Activity_Log**: A single record of a user action with timestamp, user, action type, resource, outcome, and IP address
- **Action_Type**: The category of action performed (Login, Logout, Create, Read, Update, Delete, Bulk Import, Settings Change, Failed Login, Password Reset, Permission Change)
- **Resource**: The entity being acted upon (Vacancy, Product, Service, Tender, Internship, Course, News, Event, User, Settings, etc.)
- **Resource_Type**: The category of resource (Vacancy, Product, Service, Tender, Internship, Course, News, Event, User)
- **Outcome**: The result of an action (Success, Failure)
- **IP_Address**: The originating IP address of the request
- **User**: The authenticated user who performed the action
- **Timestamp**: The exact date and time when the action was performed (ISO 8601 format)
- **Suspicious_Login**: A failed login attempt or multiple failed attempts within a time window
- **Bulk_Import**: An administrative operation that processes multiple resources in a single operation
- **Critical_Action**: Actions requiring email alerts (Bulk Imports, Suspicious Logins, Admin-only actions)
- **Advanced_Filter**: Multi-criteria filtering combining user, action type, date range, resource type, keyword search, and outcome
- **Log_Retention**: Duration for which logs are stored (indefinite retention)
- **Archive_Old_Logs**: Background process that may move very old logs to secondary storage while maintaining accessibility
- **CSV_Export**: Comma-separated values file containing log data for external analysis
- **Real-time_Activity_Feed**: Live-updating list of recent user actions
- **User_Activity_Dashboard**: Summary of a specific user's recent actions
- **Email_Alert**: Notification sent to admin when critical actions occur
- **Logs_Service**: Backend service managing audit log storage and retrieval
- **Alert_Service**: Backend service managing email notifications
- **Logs_API**: Backend endpoints providing log data and filtering
- **Pagination**: Display of 50 logs per page with controls for navigation

## Requirements

### Requirement 1: Audit Logs Page Navigation

**User Story:** As an administrator, I want to access the Audit Logs from the sidebar, so that I can monitor and investigate user activities.

#### Acceptance Criteria

1. WHEN the admin navigates to /audit-logs, THE Audit_Logs_Page SHALL display with the sidebar integrated
2. THE Audit_Logs_Page SHALL appear in the admin sidebar menu after "Sync Logs" and before "Settings"
3. THE Audit_Logs_Page SHALL display an "Audit Logs" label with an appropriate icon in the sidebar
4. WHEN on the audit logs page, THE sidebar link SHALL display as active
5. THE Audit_Logs_Page SHALL close the mobile sidebar when clicked from mobile view

### Requirement 2: Activity Log Table Display

**User Story:** As an administrator, I want to view detailed activity logs, so that I can track who did what and when.

#### Acceptance Criteria

1. WHEN the logs page loads, THE Audit_Logs_Page SHALL display a table with activity logs
2. THE Activity_Log table SHALL include columns: Action, User, Resource, Timestamp, Status, IP Address
3. THE Activity_Log table SHALL display logs in reverse chronological order (newest first)
4. THE Activity_Log table SHALL format timestamps in a readable format (e.g., "Jan 15, 2024 14:30:45")
5. THE Activity_Log table SHALL display user identifiers (username or email)
6. THE Activity_Log table SHALL display action types clearly (Create, Update, Delete, etc.)
7. THE Activity_Log table SHALL display status as Success or Failure with visual indicators
8. THE Activity_Log table SHALL display resource names or IDs
9. THE Activity_Log table SHALL display IP addresses in standard notation (IPv4 or IPv6)
10. WHEN a user hovers over a log entry, THE Audit_Logs_Page MAY display additional details (optional)

### Requirement 3: Tracked Action Types

**User Story:** As a compliance officer, I want all important actions logged, so that I can audit all administrative activities.

#### Acceptance Criteria

1. WHEN a user logs in, THE Logs_Service SHALL record a Login action with the user, timestamp, and IP address
2. WHEN a user logs out, THE Logs_Service SHALL record a Logout action with the user and timestamp
3. WHEN a user creates a resource, THE Logs_Service SHALL record a Create action with the resource type and details
4. WHEN a user reads/views a resource (optional), THE Logs_Service MAY record a Read action (optional light-weight logging)
5. WHEN a user updates a resource, THE Logs_Service SHALL record an Update action with the resource and changed fields
6. WHEN a user deletes a resource, THE Logs_Service SHALL record a Delete action with the resource details
7. WHEN a user performs a bulk import, THE Logs_Service SHALL record a Bulk Import action with item count and status
8. WHEN an admin changes settings, THE Logs_Service SHALL record a Settings Change action with the settings modified
9. WHEN a user fails to log in, THE Logs_Service SHALL record a Failed Login action with the attempted username and IP address
10. WHEN a user resets their password, THE Logs_Service SHALL record a Password Reset action with the user and timestamp
11. WHEN an admin changes user permissions, THE Logs_Service SHALL record a Permission Change action with the user and new permissions

### Requirement 4: User Filter

**User Story:** As an administrator, I want to filter logs by user, so that I can analyze a specific user's activities.

#### Acceptance Criteria

1. WHEN the logs page loads, THE Audit_Logs_Page SHALL display a User filter dropdown
2. WHEN the User filter dropdown is clicked, THE Audit_Logs_Page SHALL display all users who have actions in the logs
3. WHEN a user is selected from the filter, THE Audit_Logs_Page SHALL display only logs for that user
4. WHEN the User filter is cleared, THE Audit_Logs_Page SHALL display logs from all users
5. WHEN the User filter is applied, THE Audit_Logs_Page SHALL update the table within 1 second

### Requirement 5: Action Type Filter

**User Story:** As an administrator, I want to filter logs by action type, so that I can find specific categories of activities.

#### Acceptance Criteria

1. WHEN the logs page loads, THE Audit_Logs_Page SHALL display an Action Type filter with checkboxes
2. THE Action Type filter SHALL include options: Login, Logout, Create, Update, Delete, Bulk Import, Settings Change, Failed Login, Password Reset, Permission Change
3. WHEN multiple action types are selected, THE Audit_Logs_Page SHALL display logs matching any selected type
4. WHEN the Action Type filter is cleared, THE Audit_Logs_Page SHALL display logs for all action types
5. WHEN the Action Type filter is applied, THE Audit_Logs_Page SHALL update the table within 1 second

### Requirement 6: Date Range Filter

**User Story:** As an administrator, I want to filter logs by date, so that I can focus on specific time periods.

#### Acceptance Criteria

1. WHEN the logs page loads, THE Audit_Logs_Page SHALL display a Date Range filter
2. THE Date Range filter SHALL provide preset options: Last 24 hours, Last 7 days, Last 30 days, Last 90 days
3. THE Date Range filter SHALL provide a Custom range option to select start and end dates
4. WHEN a preset is selected, THE Audit_Logs_Page SHALL update logs within 1 second
5. WHEN a custom date range is selected, THE Audit_Logs_Page SHALL validate that start date is before end date
6. WHEN an invalid date range is provided, THE Audit_Logs_Page SHALL display an error message
7. THE Date Range filter SHALL display the currently active filter

### Requirement 7: Resource Type Filter

**User Story:** As an administrator, I want to filter logs by resource type, so that I can focus on activities related to specific resource categories.

#### Acceptance Criteria

1. WHEN the logs page loads, THE Audit_Logs_Page SHALL display a Resource Type filter with checkboxes
2. THE Resource Type filter SHALL include options: Vacancy, Product, Service, Tender, Internship, Course, News, Event, User, Settings
3. WHEN multiple resource types are selected, THE Audit_Logs_Page SHALL display logs for any selected type
4. WHEN the Resource Type filter is cleared, THE Audit_Logs_Page SHALL display logs for all resource types
5. WHEN the Resource Type filter is applied, THE Audit_Logs_Page SHALL update the table within 1 second

### Requirement 8: Keyword Search Filter

**User Story:** As an administrator, I want to search logs by keywords, so that I can find specific activities or events.

#### Acceptance Criteria

1. WHEN the logs page loads, THE Audit_Logs_Page SHALL display a keyword search input
2. WHEN a keyword is entered, THE Audit_Logs_Page SHALL search across: username, resource name, action type, and error messages
3. WHEN a search is performed, THE Audit_Logs_Page SHALL display only logs matching the keyword
4. THE keyword search SHALL be case-insensitive
5. WHEN the search is cleared, THE Audit_Logs_Page SHALL display all logs again
6. WHEN the search is applied, THE Audit_Logs_Page SHALL update results within 2 seconds
7. THE Audit_Logs_Page SHALL display search result count

### Requirement 9: Outcome Filter

**User Story:** As an administrator, I want to filter logs by outcome (success/failure), so that I can identify errors and failed actions.

#### Acceptance Criteria

1. WHEN the logs page loads, THE Audit_Logs_Page SHALL display an Outcome filter with checkboxes
2. THE Outcome filter SHALL include options: Success, Failure
3. WHEN Success is selected, THE Audit_Logs_Page SHALL display only successful actions
4. WHEN Failure is selected, THE Audit_Logs_Page SHALL display only failed actions
5. WHEN both are selected, THE Audit_Logs_Page SHALL display all logs
6. WHEN the Outcome filter is applied, THE Audit_Logs_Page SHALL update the table within 1 second

### Requirement 10: Pagination Display

**User Story:** As an administrator, I want to navigate through logs efficiently, so that I can view all activities without overwhelming the page.

#### Acceptance Criteria

1. THE Audit_Logs_Page SHALL display 50 logs per page
2. WHEN the logs page loads, THE Audit_Logs_Page SHALL display the first page (page 1)
3. WHEN pagination controls are present, THE Audit_Logs_Page SHALL display: Previous, Next, page indicators
4. THE Audit_Logs_Page SHALL display current page number and total page count
5. WHEN Previous is clicked, THE Audit_Logs_Page SHALL load the previous page of logs
6. WHEN Next is clicked, THE Audit_Logs_Page SHALL load the next page of logs
7. WHEN a page number is clicked, THE Audit_Logs_Page SHALL navigate directly to that page
8. WHEN Previous is on the first page, THE Previous button SHALL be disabled
9. WHEN Next is on the last page, THE Next button SHALL be disabled

### Requirement 11: Log Retention Policy

**User Story:** As a compliance officer, I want logs retained indefinitely, so that I can audit any historical activity.

#### Acceptance Criteria

1. THE Logs_Service SHALL store all log records indefinitely (no automatic deletion)
2. THE Logs_Service MAY archive very old logs (>5 years) to secondary storage for performance
3. WHEN archived logs are requested, THE Logs_Service SHALL retrieve them from archive if needed
4. THE Archive_Old_Logs process SHALL NOT delete archived logs, only move them
5. WHEN a date range filter spans archived logs, THE Logs_Service SHALL return archived data

### Requirement 12: Email Alert for Bulk Imports

**User Story:** As an administrator, I want to receive alerts on bulk imports, so that I'm notified of large-scale data operations.

#### Acceptance Criteria

1. WHEN a bulk import action is performed, THE Alert_Service SHALL record this as a critical action
2. WHEN a bulk import is initiated, THE Alert_Service SHALL send an email to the primary admin account
3. THE Email_Alert for bulk import SHALL include: admin name, action type, item count, resource type, timestamp
4. THE Email_Alert SHALL include a link to view the bulk import in audit logs
5. WHEN the bulk import completes, THE Alert_Service SHALL send a follow-up email with completion status and result summary
6. IF bulk import fails, THE Alert_Service SHALL include error details in the alert email

### Requirement 13: Email Alert for Suspicious Logins

**User Story:** As a security officer, I want to receive alerts on suspicious login attempts, so that I can respond to potential security threats.

#### Acceptance Criteria

1. WHEN a user fails to log in, THE Logs_Service SHALL record a Failed Login action
2. WHEN more than 3 failed logins occur within 15 minutes from the same IP address, THE Alert_Service SHALL consider this suspicious
3. WHEN suspicious login activity is detected, THE Alert_Service SHALL send an email to the primary admin account
4. THE Email_Alert for suspicious logins SHALL include: username attempted, number of failures, time window, source IP address
5. THE Email_Alert SHALL include a link to view login attempts in audit logs
6. THE Alert_Service SHALL NOT send duplicate alerts within 1 hour for the same user/IP combination

### Requirement 14: Email Alert for Admin Actions

**User Story:** As a compliance officer, I want to receive alerts on critical admin actions, so that I can monitor privileged access.

#### Acceptance Criteria

1. WHEN an admin changes user permissions, THE Alert_Service SHALL record this as a critical action
2. WHEN an admin deletes a resource, THE Alert_Service SHALL record this as a critical action
3. WHEN an admin modifies system settings, THE Alert_Service SHALL record this as a critical action
4. WHEN critical admin actions occur, THE Alert_Service SHALL send an email to the primary admin account
5. THE Email_Alert for admin actions SHALL include: admin name, action type, resource affected, timestamp
6. THE Email_Alert SHALL allow admins to configure which actions trigger alerts
7. THE Alert_Service SHALL include a summary of what changed in the email

### Requirement 15: User Activity Dashboard

**User Story:** As an administrator, I want to see a specific user's activity summary, so that I can quickly review their recent actions.

#### Acceptance Criteria

1. WHEN a user's name or ID is clicked in an audit log, THE Audit_Logs_Page SHALL display a User Activity Dashboard (optional modal or page)
2. THE User_Activity_Dashboard SHALL show the user's last 10 actions with timestamps and resource details
3. THE User_Activity_Dashboard SHALL show the user's login history (last 5 logins)
4. THE User_Activity_Dashboard SHALL show failed login attempts (last 5)
5. THE User_Activity_Dashboard SHALL show the user's permissions and role
6. THE User_Activity_Dashboard SHALL display action summary counts (total creates, updates, deletes, etc.)

### Requirement 16: Real-time Activity Feed

**User Story:** As an administrator, I want to see live activity updates, so that I stay informed of current platform actions.

#### Acceptance Criteria

1. WHEN the audit logs page is open, THE Real-time_Activity_Feed SHALL establish a WebSocket or polling connection
2. THE Real-time_Activity_Feed SHALL receive new log updates within 5 seconds of an action occurring
3. WHEN a new log arrives, THE Audit_Logs_Page SHALL display it at the top of the table
4. THE Real-time_Activity_Feed SHALL only show new logs that match the current filters
5. WHEN the real-time connection is lost, THE Audit_Logs_Page SHALL display a connection status indicator
6. THE Audit_Logs_Page SHALL automatically attempt to reconnect if the connection is lost
7. WHEN the user closes the audit logs page, THE Real-time_Activity_Feed SHALL be properly closed

### Requirement 17: CSV Export

**User Story:** As an administrator, I want to export filtered logs as CSV, so that I can perform external analysis and create reports.

#### Acceptance Criteria

1. WHEN the admin clicks the CSV export button, THE Audit_Logs_Page SHALL generate a CSV file
2. THE CSV_Export SHALL include all logs matching current filters
3. THE CSV_Export SHALL include columns: timestamp, user, action, resource_type, resource_name, status, ip_address, details
4. THE CSV_Export SHALL include one row per log entry
5. THE CSV_Export SHALL include headers on the first row
6. THE CSV_Export SHALL be downloadable with a filename pattern: audit_logs_YYYY-MM-DD_HH-MM-SS.csv
7. THE CSV_Export SHALL use UTF-8 encoding
8. WHEN CSV generation is in progress, THE Audit_Logs_Page SHALL display a loading indicator
9. IF CSV export fails, THE Audit_Logs_Page SHALL display a user-friendly error message

### Requirement 18: Advanced Filter Combination

**User Story:** As an administrator, I want to combine multiple filters, so that I can create complex search queries.

#### Acceptance Criteria

1. WHEN multiple filters are applied simultaneously, THE Audit_Logs_Page SHALL use AND logic (all conditions must match)
2. WHEN filters are combined, THE Audit_Logs_Page SHALL display a clear filter summary
3. THE Audit_Logs_Page SHALL provide a "Clear all filters" button to reset to default state
4. WHEN filters change, THE Audit_Logs_Page SHALL preserve the selected filters in the UI
5. THE Audit_Logs_Page SHALL save filter state (optional: allow saving/naming filter presets)

### Requirement 19: Authentication and Authorization

**User Story:** As a system, I want only authorized admins to access audit logs, so that sensitive activity data is protected.

#### Acceptance Criteria

1. WHEN an unauthenticated user accesses /audit-logs, THE Audit_Logs_Page SHALL redirect to login
2. WHEN an authenticated user without admin role accesses /audit-logs, THE Audit_Logs_Page SHALL display an unauthorized message
3. WHEN an authenticated admin accesses /audit-logs, THE Audit_Logs_Page SHALL load successfully
4. THE Logs_API SHALL verify JWT token validity on every log request
5. THE Logs_API SHALL verify user has admin role before returning log data

### Requirement 20: Performance and Pagination

**User Story:** As a platform operator, I want the audit logs to load efficiently, so that page loads remain responsive.

#### Acceptance Criteria

1. WHEN the audit logs page loads, THE Logs_API SHALL return the first 50 logs within 2 seconds
2. WHEN pagination is used, THE Logs_API SHALL return the requested page within 2 seconds
3. WHEN filters are applied, THE Logs_API SHALL return filtered results within 3 seconds
4. THE Logs_API SHALL use indexed database queries for fast filtering
5. THE Logs_API SHALL NOT return more than 50 logs per page regardless of parameters

### Requirement 21: Error Handling

**User Story:** As an administrator, I want graceful error handling, so that the audit logs page remains usable if services fail.

#### Acceptance Criteria

1. IF the Logs_API fails to fetch logs, THE Audit_Logs_Page SHALL display a "Failed to load logs" error message
2. IF filters fail to load, THE Audit_Logs_Page SHALL display filter options that were cached or pre-configured
3. IF pagination fails, THE Audit_Logs_Page SHALL display an error and allow retry
4. IF CSV export fails, THE Audit_Logs_Page SHALL display an error message with retry option
5. WHEN the real-time connection fails, THE Audit_Logs_Page SHALL show a "Connection lost" indicator
6. IF email alerts fail to send, THE Alert_Service SHALL log the failure but not block the action that triggered it

### Requirement 22: Log Data Integrity

**User Story:** As a compliance officer, I want to ensure log integrity, so that audit records cannot be tampered with.

#### Acceptance Criteria

1. WHEN a log is recorded, THE Logs_Service SHALL store it in append-only mode (no updates to existing logs)
2. WHEN a log is created, THE Logs_Service SHALL record the exact timestamp without modification
3. WHEN a log is stored, THE Logs_Service SHALL validate all required fields are present
4. THE Logs_Service SHALL NOT allow deletion of individual log entries (only retention-based archival)
5. THE Logs_Service MAY generate checksums or digital signatures for very sensitive logs (optional enhancement)

### Requirement 23: Sidebar Integration

**User Story:** As a developer, I want the audit logs menu properly integrated, so that it appears consistently in the admin interface.

#### Acceptance Criteria

1. THE Audit_Logs_Page SHALL appear in AdminLayout sidebar links array
2. THE Audit_Logs_Page menu item SHALL have "Audit Logs" label
3. THE Audit_Logs_Page menu item SHALL have an appropriate icon (e.g., Shield, Activity, ClipboardList)
4. THE Audit_Logs_Page SHALL be positioned after "Sync Logs" and before "Settings"
5. WHEN on the audit logs page, THE sidebar link SHALL display as active
6. THE Audit_Logs_Page SHALL close the mobile sidebar when clicked from mobile view

### Requirement 24: Responsive Mobile Design

**User Story:** As an administrator using a mobile device, I want the audit logs to be usable, so that I can check activities on-the-go.

#### Acceptance Criteria

1. WHEN viewing the audit logs on mobile (≤600px width), THE Audit_Logs_Page SHALL stack filters vertically
2. WHEN viewing the audit logs on mobile, THE table columns SHALL be prioritized (timestamp, user, action, status)
3. WHEN viewing the audit logs on mobile, THE secondary columns (IP address, resource) SHALL be accessible via swipe or expand
4. WHEN viewing the audit logs on mobile, THE filter options SHALL be collapsible to save screen space
5. WHEN viewing the audit logs on mobile, THE export button SHALL remain accessible
6. WHEN scrolling on mobile, THE Audit_Logs_Page header and filters SHALL remain sticky or provide back-to-top navigation

