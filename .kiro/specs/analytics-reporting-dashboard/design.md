# Design Document: Analytics & Reporting Dashboard

## Overview

The Analytics & Reporting Dashboard is a React-based admin interface that aggregates platform metrics and displays them through interactive charts, real-time updates, and export capabilities. The design follows a component-based architecture with clear separation between presentation, state management, and data fetching layers. The dashboard integrates seamlessly into the existing admin interface using the established AdminLayout structure and design patterns.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      AdminLayout                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │          Analytics Dashboard (Main Page)              │  │
│  │  ┌─────────────────────────────────────────────────┐  │  │
│  │  │     Header: Title, Date Range, Export Buttons  │  │  │
│  │  ├─────────────────────────────────────────────────┤  │  │
│  │  │     Metrics Container (Key, Engagement, Perf)   │  │  │
│  │  ├─────────────────────────────────────────────────┤  │  │
│  │  │     Charts Container (Line, Bar, Pie)           │  │  │
│  │  ├─────────────────────────────────────────────────┤  │  │
│  │  │     Filters & Controls (Date, Resource Types)   │  │  │
│  │  └─────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐  │
│  │     Real-time Updates (WebSocket/Polling)           │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

Backend APIs
├── GET /api/analytics/metrics (key, engagement, performance)
├── GET /api/analytics/charts (line chart data)
├── POST /api/analytics/export/pdf
└── POST /api/analytics/export/csv
```

### Layered Architecture

**Presentation Layer:**
- `AnalyticsDashboard.jsx` - Main page component
- `MetricsCard.jsx` - Reusable metric display component
- `ChartPanel.jsx` - Wrapper for chart visualizations
- `FilterPanel.jsx` - Date range and resource type filters
- `ExportPanel.jsx` - Export controls (PDF, CSV)

**State Management Layer:**
- React hooks (`useState`, `useEffect`, `useCallback`) for local state
- Context API (AppContext) for shared state if needed
- Custom hooks for metrics fetching, date range logic, and real-time updates

**Data Layer:**
- `analyticsApi.js` - API service for dashboard endpoints
- Real-time connection manager (WebSocket or polling)
- Data aggregation and transformation utilities

**Component Integration:**
- Charts use Recharts library (already in package.json)
- Icons use Lucide React (already in package.json)
- Styling follows existing admin component patterns (CSS classes + inline styles)

## Component Structure

### 1. AnalyticsDashboard Component

**Purpose:** Main orchestrator component that manages state and renders all sub-components

**Key Responsibilities:**
- Fetch initial metrics data
- Manage date range state
- Manage resource type filters
- Establish and manage real-time connection
- Handle export operations
- Pass props to child components

**Props:** None (page-level component)

**State:**
```javascript
{
  dateRange: { start: Date, end: Date, preset: 'last7days'|'last30days'|'last90days'|'custom' },
  selectedResourceTypes: ['Vacancy', 'Product', 'Service', ...],
  metrics: { keyMetrics: {...}, engagementMetrics: {...}, performanceMetrics: {...} },
  loading: boolean,
  error: string | null,
  realTimeConnected: boolean,
  exportLoading: { pdf: boolean, csv: boolean },
  chartData: { lineChart: [...], barChart: [...], pieChart: [...] }
}
```

**Key Methods:**
- `fetchMetrics()` - Fetch metrics from API based on filters
- `onDateRangeChange(newRange)` - Update date range and refetch
- `onResourceTypeToggle(type)` - Toggle resource type selection
- `handlePdfExport()` - Trigger PDF generation and download
- `handleCsvExport()` - Trigger CSV generation and download
- `setupRealTimeConnection()` - Establish WebSocket/polling connection
- `updateMetricsFromRealTime(newData)` - Handle incoming real-time updates

### 2. MetricsCard Component

**Purpose:** Display a single metric value with label and context

**Props:**
```javascript
{
  label: string,                    // "Total Vacancies"
  value: number | string,           // 45
  subtitle: string,                 // "active postings"
  icon: React.ComponentType,        // Lucide icon component
  color: string,                    // Hex color for accent
  loading: boolean,                 // Show skeleton while loading
  error: boolean                    // Show error state
}
```

**Renders:** Card with icon, label, value, subtitle with hover effects

### 3. MetricsContainer Component

**Purpose:** Display all metrics organized into three sections

**Structure:**
- Key Metrics Section (8 cards): Vacancies, Products, Services, Tenders, Internships, Courses, News, Events
- Engagement Metrics Section (3 cards): Applications, Inquiries, User Registrations
- Performance Metrics Section (3 displays): Avg Response Time, Top 5 Most Viewed, Trending Content

**Props:**
```javascript
{
  keyMetrics: object,
  engagementMetrics: object,
  performanceMetrics: object,
  loading: boolean,
  error: string | null,
  resourceFilter: string[]
}
```

### 4. FilterPanel Component

**Purpose:** Manage date range and resource type filters

**Subcomponents:**
- `DateRangeSelector` - Preset buttons + custom date picker
- `ResourceTypeFilter` - Checkboxes for 8 resource types

**Props:**
```javascript
{
  dateRange: object,
  selectedResourceTypes: string[],
  onDateRangeChange: function,
  onResourceTypeToggle: function
}
```

**Features:**
- Preset buttons: Last 7 days, Last 30 days, Last 90 days
- Custom range picker with validation
- Visual indication of selected count
- Collapsible on mobile

### 5. ChartPanel Component

**Purpose:** Wrapper for chart visualizations with error handling

**Props:**
```javascript
{
  type: 'line' | 'bar' | 'pie',
  title: string,
  data: array,
  loading: boolean,
  error: boolean,
  onDataUpdate: function
}
```

**Renders:**
- Uses Recharts components (LineChart, BarChart, PieChart)
- Includes ResponsiveContainer for mobile adaptation
- Custom tooltip with styled cards
- Legend and axis labels

### 6. ExportPanel Component

**Purpose:** Handle PDF and CSV export operations

**Props:**
```javascript
{
  metrics: object,
  chartData: object,
  dateRange: object,
  selectedResourceTypes: string[],
  onPdfExport: function,
  onCsvExport: function,
  loadingState: { pdf: boolean, csv: boolean }
}
```

**Features:**
- Two export buttons (PDF, CSV)
- Loading indicators during export
- Error message display

### 7. RealTimeConnection Hook

**Purpose:** Manage WebSocket or polling connection for live updates

**Usage:**
```javascript
const { connected, data, error } = useRealTimeConnection(config)
```

**Implementation Details:**
- Check for WebSocket availability
- Fallback to polling if WebSocket unavailable
- Auto-reconnect with exponential backoff
- Cleanup connection on unmount

## API Design

### Endpoints

**1. GET /api/analytics/metrics**
```
Query Parameters:
- dateRange: { start: ISO8601, end: ISO8601 }
- resourceTypes: comma-separated list
- timezone: user timezone (optional)

Response:
{
  keyMetrics: {
    vacancies: 45,
    products: 120,
    services: 35,
    tenders: 8,
    internships: 12,
    courses: 28,
    news: 42,
    events: 15
  },
  engagementMetrics: {
    applications: 234,
    inquiries: 89,
    userRegistrations: 45
  },
  performanceMetrics: {
    avgResponseTime: 245,  // milliseconds
    mostViewedResources: [
      { id: 1, title: "Product Name", views: 523 },
      ...
    ],
    trendingContent: [
      { id: 1, title: "Event Name", engagement: 456 },
      ...
    ]
  }
}
```

**2. GET /api/analytics/chart-data**
```
Query Parameters:
- chartType: 'line' | 'bar' | 'pie'
- dateRange: { start: ISO8601, end: ISO8601 }
- resourceTypes: comma-separated list
- granularity: 'daily' | 'weekly' | 'monthly'

Response (for line chart):
{
  data: [
    { date: "2024-01-01", Applications: 12, Submissions: 8, Views: 45 },
    { date: "2024-01-02", Applications: 19, Submissions: 12, Views: 58 },
    ...
  ]
}

Response (for bar chart):
{
  data: [
    { type: "Products", count: 45, published: 40, draft: 5 },
    { type: "Services", count: 32, published: 30, draft: 2 },
    ...
  ]
}

Response (for pie chart):
{
  data: [
    { name: "Products", value: 45, percentage: 28.1 },
    { name: "Services", value: 32, percentage: 19.9 },
    ...
  ]
}
```

**3. POST /api/analytics/export/pdf**
```
Request Body:
{
  metrics: object,
  chartData: object,
  dateRange: object,
  selectedResourceTypes: string[],
  includeCharts: boolean
}

Response:
- Content-Type: application/pdf
- Content-Disposition: attachment; filename=analytics_report_2024-01-15.pdf
```

**4. POST /api/analytics/export/csv**
```
Request Body:
{
  metrics: object,
  chartData: object,
  dateRange: object,
  selectedResourceTypes: string[]
}

Response:
- Content-Type: text/csv
- Content-Disposition: attachment; filename=analytics_data_2024-01-15.csv
- Body: CSV formatted data
```

### WebSocket Events (for real-time updates)

**Connection:**
```
ws://api.domain.com/analytics/realtime?token=jwt_token

Subscribe to channel:
{ type: 'subscribe', channel: 'analytics' }

Server broadcasts:
{
  type: 'metrics_update',
  data: { keyMetrics: {...}, timestamp: ISO8601 }
}
```

### Fallback: Polling Mechanism

If WebSocket unavailable:
- Poll GET /api/analytics/metrics every 3-5 seconds
- Compare with cached version, update only if changed
- Implement request deduplication

## Data Models

### DateRange Object
```javascript
{
  start: Date,              // Start date
  end: Date,                // End date
  preset: 'last7days' | 'last30days' | 'last90days' | 'custom',
  label: string             // "Last 7 days", "Custom", etc.
}
```

### Metrics Object
```javascript
{
  keyMetrics: {
    vacancies: number,
    products: number,
    services: number,
    tenders: number,
    internships: number,
    courses: number,
    news: number,
    events: number
  },
  engagementMetrics: {
    applications: number,
    inquiries: number,
    userRegistrations: number
  },
  performanceMetrics: {
    avgResponseTime: number,
    mostViewedResources: [{ id, title, views }],
    trendingContent: [{ id, title, engagement }]
  }
}
```

### ChartData Object
```javascript
{
  lineChartData: [
    { date: string, metric1: number, metric2: number, ... }
  ],
  barChartData: [
    { type: string, count: number, ... }
  ],
  pieChartData: [
    { name: string, value: number, percentage: number }
  ]
}
```

## Implementation Approach

### Phase 1: Foundation
1. Create directory structure and component files
2. Define API service layer with mock data
3. Build basic MetricsCard and MetricsContainer components
4. Set up state management in AnalyticsDashboard

### Phase 2: Charts and Visualization
5. Implement ChartPanel with Recharts integration
6. Build LineChart, BarChart, PieChart components
7. Add responsive behavior for mobile/tablet views

### Phase 3: Filters and Controls
8. Build FilterPanel with DateRangeSelector
9. Implement ResourceTypeFilter checkboxes
10. Wire up filter state to metrics fetching

### Phase 4: Real-time and Export
11. Implement real-time connection manager (WebSocket + polling fallback)
12. Build ExportPanel for PDF and CSV exports
13. Integrate with export API endpoints

### Phase 5: Polish and Optimization
14. Add error handling and loading states
15. Implement accessibility (ARIA labels, keyboard navigation)
16. Optimize performance (memoization, lazy loading)
17. Mobile responsive refinements
18. Sidebar integration and navigation

### Phase 6: Integration
19. Add AnalyticsDashboard to AdminLayout links
20. Wire up JWT authentication checks
21. Connect to real API endpoints
22. End-to-end testing

## Error Handling and Fallbacks

### Error States

1. **Metrics Fetch Failure**
   - Display "Data unavailable" placeholder with retry button
   - Log error to console
   - Continue loading other sections

2. **Chart Render Failure**
   - Show error message instead of blank chart
   - Display fallback text representation

3. **Real-time Connection Loss**
   - Show "Connection lost" indicator in header
   - Attempt automatic reconnection with exponential backoff
   - Fall back to polling after 2 failed reconnect attempts

4. **Export Failure**
   - Display user-friendly error message
   - Show retry button
   - Log error details for debugging

### Fallback Strategies

- **WebSocket unavailable** → Switch to polling (5-second intervals)
- **API timeout (3s+)** → Show loading state and retry
- **Partial data load** → Display progressive loading; show available sections first
- **Mobile layout** → Stack vertically, collapse filters to modal/dropdown

## Performance Optimization

### Caching Strategy
- Cache metrics for 30 seconds to avoid duplicate requests
- Cache chart data separately from metric counts
- Implement request deduplication for rapid filter changes

### Code Splitting
- Lazy-load chart library components
- Lazy-load export utilities (PDF/CSV generation)

### Rendering Optimization
- Memoize chart components with React.memo
- Use useCallback for event handlers
- Use useSelector patterns to prevent unnecessary re-renders
- Progressive rendering: display metrics before charts load

### Bundle Optimization
- Rely on existing dependencies (Recharts, Lucide, React)
- No additional large dependencies
- Tree-shake unused Recharts components

## Responsive Design

### Mobile (≤600px)
- Stack all metrics vertically (single column)
- Charts: 100% width, reduced height (200px for line/bar, 250px for pie)
- Filters: Collapsible panel or modal drawer
- Export buttons: Stack vertically in header or fixed footer
- Sticky header with scrollable content

### Tablet (600-1024px)
- Metrics: 2-column grid
- Charts: 50% width (2-column grid)
- Filters: Horizontal layout, may wrap
- Full functionality maintained

### Desktop (>1024px)
- Metrics: 4-column grid for key metrics, 3-column for engagement
- Charts: 2-column grid
- Filters: Full horizontal layout
- Export buttons: Horizontal bar

## Accessibility

### ARIA Support
- Metric cards: `role="article"`, `aria-label="Total Vacancies: 45"`
- Charts: `role="img"`, `aria-label="Application trends over selected period"`
- Buttons: Clear `aria-label` attributes
- Filter controls: `aria-live="polite"` for updates

### Keyboard Navigation
- Tab order: Filters → Export → Charts
- Enter/Space to activate buttons
- Arrow keys for date picker
- Checkboxes with keyboard support

### Color Contrast
- Minimum 4.5:1 ratio for text (WCAG AA)
- Chart colors chosen with contrast in mind
- No information conveyed by color alone

### Screen Reader Support
- Chart descriptions in alt text
- Metrics announced as they update (real-time)
- Error messages announced immediately

## Testing Strategy

### Unit Tests
- Test date range calculations
- Test filter combinations
- Test data transformation functions
- Test API service methods (mocked)

### Component Tests
- Test MetricsCard rendering with various states
- Test FilterPanel filter logic
- Test ChartPanel error handling
- Test responsive breakpoints

### Integration Tests
- Test full data flow: filter change → API call → chart update
- Test real-time connection management
- Test export functionality with mock PDF/CSV libraries
- Test error recovery flows

### E2E Tests
- User selects date range, metrics update
- User toggles resource type, all visualizations update
- User clicks PDF export, file downloads
- Real-time update arrives and metrics refresh
- Mobile responsive layout adapts correctly

## Sidebar Integration

### AdminLayout Changes

Add to `links` array in AdminLayout.jsx:
```javascript
{ 
  to: '/analytics', 
  label: 'Analytics', 
  icon: BarChart3,  // or TrendingUp from lucide-react
  end: true 
}
```

**Placement:** After "Sync Logs" (`/logs`), before "Account Settings" (`/settings`)

**Icon Options:**
- `BarChart3` - Classic analytics icon
- `TrendingUp` - Growth/trend focus
- `Activity` - Activity monitoring focus

### Route Setup

Add to admin routes:
```javascript
{ path: '/analytics', element: <AnalyticsDashboard /> }
```

### Active State

- Analytics link shows as active when pathname === '/analytics'
- No sub-menu items (primary page)

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Date Range Filtering Consistency

**For any** selected date range and set of resource types, when the dashboard fetches metrics, all displayed metric values SHALL reflect only data within that date range and matching the selected resource types.

**Validates: Requirements 2.9, 3.4, 5.6, 5.7**

### Property 2: Real-time Update Accuracy

**For any** incoming real-time data update and current filter state, when new metrics data is received from the real-time connection, the displayed metrics SHALL update to reflect the new values while maintaining all current filter selections.

**Validates: Requirements 10.2, 10.3, 10.5**

### Property 3: Chart Data Consistency with Metrics

**For any** set of filtered metrics and date range, the data displayed in bar and pie charts SHALL be derived from the same source data as the key metrics cards, ensuring consistency across all visualizations.

**Validates: Requirements 2.1-2.10, 7.2, 8.2**

### Property 4: Resource Type Filter Cascade

**For any** combination of selected and deselected resource types, when a resource type filter is toggled, all displayed metrics, charts, and counts SHALL update to include or exclude that resource type accordingly.

**Validates: Requirements 9.3, 9.4**

### Property 5: Export Data Completeness

**For any** current dashboard state (selected date range, resource filters, visible metrics), when the user initiates a PDF or CSV export, the generated file SHALL include all currently displayed metrics and their values as of the time of export.

**Validates: Requirements 11.2-11.5, 12.2-12.4**

### Property 6: Responsive Layout Adaptation

**For any** viewport width (mobile ≤600px, tablet 600-1024px, desktop >1024px), the dashboard layout SHALL adapt grid columns, chart sizes, and component stacking appropriately, maintaining usability and readability.

**Validates: Requirements 1.4-1.6, 16.1-16.6**

### Property 7: Error State Isolation

**For any** API endpoint failure (metrics, chart, or export), the failed section SHALL display an appropriate error message or fallback, while other dashboard sections continue to function independently.

**Validates: Requirements 14.1-14.6**

### Property 8: Authentication Enforcement

**For any** unauthenticated request or request from a non-admin user to the Analytics_API, the system SHALL reject the request and not return metric data, ensuring authorization boundaries.

**Validates: Requirements 13.1-13.5**

### Property 9: Real-time Connection Resilience

**For any** loss of real-time connection (WebSocket drop, network loss), the system SHALL detect the disconnection within 5 seconds and either re-establish the connection or fall back to polling without user intervention.

**Validates: Requirements 10.4-10.6**

### Property 10: Load Time Performance

**For any** initial dashboard load with full metrics and charts, the initial data fetch SHALL complete within 3 seconds, and subsequent filter changes SHALL return updated data within 2 seconds.

**Validates: Requirements 15.1, 15.2**

