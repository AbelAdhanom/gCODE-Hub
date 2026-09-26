# Implementation Plan: Advanced Analytics & Reporting Dashboard

## Overview

Implement a comprehensive analytics dashboard with multi-dimensional analysis for each resource type. The dashboard displays breakdown analysis by Gender, Category, Location, Status, and other dimensions specific to each management page.

## Quick Tasks (Fast Track Implementation)

### Phase 1: Foundation (Day 1)

- [x] 1.1 Create AnalyticsDashboard page component
  - Create `/admin/src/pages/admin/AnalyticsDashboard.jsx`
  - Add resource type selector dropdown (Vacancy, Product, Service, Tender, Internship, Course, News, Event)
  - Set up state management for selected resource and time period
  - Add to AdminLayout sidebar (already done - just verify)

- [x] 1.2 Create analytics API service layer
  - Create `/admin/src/services/analyticsApi.js`
  - Implement methods: `getAnalytics(resourceType, dimension, dateRange)`
  - Handle JWT token inclusion
  - Use mock data initially

- [x] 1.3 Create directory structure
  - `/admin/src/components/analytics/` directory
  - `/admin/src/hooks/useAnalytics.js` hook

### Phase 2: Core Components (Day 1-2)

- [x] 2.1 Create DimensionAnalysis component
  - Display breakdown by Gender, Category, Location, Status
  - Show counts and percentages
  - Render as card layout with key metrics

- [x] 2.2 Create BreakdownChart component
  - Bar/Pie charts for each dimension
  - Use Recharts (already installed)
  - Support dimension toggle

- [x] 2.3 Create TimeTrendChart component
  - Line chart for trends over selected period
  - Show metric changes day-by-day or week-by-week
  - Allow zoom/pan

- [x] 2.4 Create TopPerformersCard component
  - Display top 5 resources by metric
  - Show ranking and comparison to average
  - Make clickable to navigate to detail

### Phase 3: Resource-Specific Analytics (Day 2)

- [x] 3.1 Implement Vacancies Analytics
  - Total vacancies, applications, avg time-to-fill
  - By Gender, Category, Location, Status
  - Top 5 most applied vacancies

- [x] 3.2 Implement Products Analytics
  - Total products, inquiries, avg inquiry value
  - By Category, Price Range, Status, Gender
  - Top 5 best performing products

- [x] 3.3 Implement Services Analytics
  - Total services, inquiries, response time
  - By Category, Provider, Gender, Status
  - Top 5 most requested services

- [x] 3.4 Implement Tenders Analytics
  - Total tenders, bids, avg bids/tender
  - By Category, Status, Bid Value
  - Top 5 competitive tenders

- [x] 3.5 Implement Internships Analytics
  - Total internships, active, completed, success rate
  - By Gender, Field, Duration, Outcome
  - Top 5 departments

- [x] 3.6 Implement Events Analytics
  - Total events, attendees, avg attendance
  - By Category, Location, Gender, Status
  - Top 5 most attended events

- [x] 3.7 Implement News Analytics
  - Total articles, views, avg views
  - By Category, Author, Gender, Status
  - Top 5 most viewed articles

- [x] 3.8 Implement Courses Analytics
  - Total courses, enrollments, completion rate
  - By Category, Difficulty, Gender, Status
  - Top 5 most enrolled courses

### Phase 4: Filters & Controls (Day 2-3)

- [x] 4.1 Create DimensionFilter component
  - Multi-select checkboxes for each dimension
  - Show available values for selected resource
  - Display active filter count

- [x] 4.2 Create DateRangeSelector component
  - Presets: Last 7, 30, 90 days, YTD, Custom
  - Custom date picker with validation
  - Update all visualizations on change

- [x] 4.3 Create FilterSummary component
  - Display active filters clearly
  - "Clear All Filters" button
  - Show data refresh status

### Phase 5: Export & Real-time (Day 3)

- [x] 5.1 Create ExportPanel component
  - PDF export button (generates report with charts and tables)
  - CSV export button (raw data download)
  - Loading indicators and error handling
  - Filename format: `analytics_[resource]_YYYY-MM-DD.pdf/csv`

- [x] 5.2 Implement real-time updates
  - WebSocket or polling connection for live data
  - Auto-refresh metrics every 5 seconds
  - Connection status indicator

### Phase 6: Responsive Design & Polish (Day 3-4)

- [x] 6.1 Implement mobile responsive layout
  - Mobile: Stack vertically, collapse filters
  - Tablet: 2-column grid
  - Desktop: Full multi-column layout
  - Test at breakpoints: 375px, 600px, 768px, 1024px

- [x] 6.2 Add accessibility features
  - ARIA labels on all interactive elements
  - Keyboard navigation support
  - Color contrast compliance (WCAG AA)
  - Alt text for charts

- [x] 6.3 Performance optimization
  - Cache dimension lists and recent queries
  - Lazy load charts
  - Implement request deduplication

### Phase 7: Testing & Verification (Day 4)

- [x] 7.1 Test all resource type analytics
  - Verify each resource type displays correct metrics
  - Test all dimension filters work
  - Verify export generates correct files

- [x] 7.2 Test responsive design
  - Mobile, tablet, desktop layouts
  - Verify all controls accessible

- [x] 7.3 Final smoke test
  - Navigation from sidebar works
  - All metrics load
  - Filters apply correctly
  - Exports work
  - Mobile responsive

## Notes

- **Fast Implementation**: Use mock data to start, API integration can be done later
- **Reuse Existing**: Leverage Recharts, Lucide icons, existing admin patterns
- **Focus**: Get all 8 resource types with basic analytics working first
- **Polish**: Refinements and optimizations in final phase
- **Sidebar**: Analytics menu item already added (BarChart3 icon) - verify it's there

## Resource Type Dimensions Reference

| Resource | Key Metrics | Dimensions |
|----------|-----------|-----------|
| Vacancies | Total, Applications, Time-to-fill | Gender, Category, Location, Status |
| Products | Total, Inquiries, Avg Value | Category, Price Range, Status, Gender |
| Services | Total, Inquiries, Response Time | Category, Provider, Gender, Status |
| Tenders | Total, Bids, Bid Value | Category, Status, Bid Range |
| Internships | Total, Active, Success Rate | Gender, Field, Duration, Outcome |
| Events | Total, Attendees, Attendance Rate | Category, Location, Gender, Status |
| News | Total, Views, Engagement | Category, Author, Gender, Status |
| Courses | Total, Enrollments, Completion | Category, Difficulty, Gender, Status |
