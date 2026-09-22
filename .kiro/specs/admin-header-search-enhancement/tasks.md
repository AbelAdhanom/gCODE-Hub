# Implementation Plan: Admin Header Search Enhancement

## Overview

This implementation plan transforms the admin panel header with a professionally styled global search bar and enhanced action buttons. The feature enables administrators to efficiently search across all content types (courses, products, services, vacancies, internships, tenders, events, news, and sync logs) through a unified interface. The implementation maintains design consistency with the existing purple and orange theme while delivering responsive, accessible, and performant search functionality using React with debounced API calls and keyboard navigation support.

## Tasks

- [x] 1. Set up project structure and create core component files
  - Create AdminHeader component file in `admin/src/components/admin/AdminHeader.jsx`
  - Create GlobalSearchBar component file in `admin/src/components/admin/GlobalSearchBar.jsx`
  - Create SearchResultsDropdown component file in `admin/src/components/admin/SearchResultsDropdown.jsx`
  - Create ActionButtons component file in `admin/src/components/admin/ActionButtons.jsx`
  - Create search API service file in `admin/src/services/searchApi.js`
  - Create custom hooks directory and files for search logic
  - _Requirements: 1.1, 1.2, 2.1_

- [x] 2. Implement AdminHeader layout component
  - [x] 2.1 Build AdminHeader component with sticky positioning and responsive layout
    - Implement sticky header with shadow effect
    - Create left-aligned logo area with branding
    - Implement center-aligned search bar section
    - Implement right-aligned action buttons area
    - Add responsive mobile breakpoints (768px)
    - Apply purple theme background color with proper contrast
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [ ]* 2.2 Write property test for AdminHeader layout structure
    - **Property 1: Header Structure Consistency**
    - **Validates: Requirements 1.1, 1.2, 2.1**

  - [x] 2.3 Implement header state management for search and UI states
    - Create state for search query, results, loading, and dropdown visibility
    - Implement state setters for all search-related updates
    - _Requirements: 2.3, 2.4, 2.5_

  - [ ]* 2.4 Write property test for header dimension and responsive behavior
    - **Property 2: Header Dimension Validity**
    - **Validates: Requirements 1.3, 14.1**

- [x] 3. Implement GlobalSearchBar component with debouncing
  - [x] 3.1 Create GlobalSearchBar component with input handling
    - Build search input field with proper styling and focus states
    - Implement handleInputChange to update search state
    - Implement handleInputFocus and handleInputBlur handlers
    - Add input validation (1-100 character limit, trimming, sanitization)
    - Implement visual feedback for focus states
    - _Requirements: 2.1, 2.2, 2.3, 17.1, 17.2, 17.3, 17.4, 17.5_

  - [ ]* 3.2 Write property test for search input state management
    - **Property 4: Search Input State Management**
    - **Validates: Requirements 2.3, 17.4, 17.5**

  - [x] 3.3 Implement debounce logic with custom hook
    - Create useDebounce custom hook that delays search execution by 300ms
    - Implement timer management to clear previous timeouts
    - Trigger search execution only after user stops typing for 300ms
    - Handle edge cases for rapid typing sequences
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [ ]* 3.4 Write property tests for debounce mechanism
    - **Property 5: Debounce Timing Guarantee**
    - **Validates: Requirements 2.4, 3.1, 3.2, 3.3, 3.4**

  - [ ]* 3.5 Write property test for debounce request cancellation
    - **Property 6: Debounce Request Cancellation**
    - **Validates: Requirements 3.5**

  - [x] 3.6 Implement search clear functionality
    - Clear search input and reset results when input is emptied
    - Hide dropdown when search is cleared
    - Handle empty query validation
    - _Requirements: 2.5, 7.3_

  - [ ]* 3.7 Write property test for search clear state
    - **Property 7: Search Clear State**
    - **Validates: Requirements 2.5**

- [x] 4. Implement global search API integration
  - [x] 4.1 Create search API service with multi-type search
    - Build searchApi.js service for all content types (Courses, Products, Services, Vacancies, Internships, Tenders, Events, News, Logs)
    - Implement parallel API calls to all content type endpoints
    - Add request timeout handling (500ms) with cancellation tokens
    - Implement error handling for individual content type failures
    - Aggregate results from all content types
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 10.1_

  - [ ]* 4.2 Write property test for multi-type search coverage
    - **Property 8: All Content Types Queried**
    - **Validates: Requirements 4.1, 4.2**

  - [ ]* 4.3 Write property test for result aggregation
    - **Property 9: Result Aggregation Completeness**
    - **Validates: Requirements 4.3, 4.4**

  - [x] 4.4 Implement result limiting and pagination
    - Enforce maximum 50 total results with max 10 per content type
    - Implement "View All" links for categories with capped results
    - Apply result pagination/truncation logic
    - _Requirements: 4.5, 6.3_

  - [ ]* 4.5 Write property test for result limit enforcement
    - **Property 10: Maximum Result Limit Enforcement**
    - **Validates: Requirements 4.5, 6.3**

  - [x] 4.6 Implement error handling and retry logic
    - Handle network errors with appropriate messages
    - Provide retry button for failed searches
    - Handle timeout errors (> 500ms) gracefully
    - Display user-friendly error messages in dropdown
    - _Requirements: 10.4, 10.5, 16.1, 16.2, 16.3, 16.4, 16.5_

- [x] 5. Implement search result ranking and scoring algorithm
  - [x] 5.1 Create match score calculation function
    - Implement calculateMatchScore function with title (60%) and description (40%) weights
    - Ensure case-insensitive matching for all keywords
    - Validate score is always between 0-100
    - Handle edge cases (null descriptions, multiple keywords)
    - _Requirements: 5.1, 5.2, 5.5_

  - [ ]* 5.2 Write property tests for match score validity
    - **Property 11: Match Score Validity Range**
    - **Validates: Requirements 5.1**

  - [ ]* 5.3 Write property test for match score calculation accuracy
    - **Property 12: Match Score Calculation Accuracy**
    - **Validates: Requirements 5.2**

  - [ ]* 5.4 Write property test for case-insensitive matching
    - **Property 15: Case-Insensitive Matching Round Trip**
    - **Validates: Requirements 5.5**

  - [x] 5.5 Implement result sorting by relevance score
    - Sort all results in descending order by Match_Score
    - Ensure consistent sorting across multiple searches
    - Handle ties in score values appropriately
    - _Requirements: 5.3_

  - [ ]* 5.6 Write property test for result sorting
    - **Property 13: Results Sorted by Relevance**
    - **Validates: Requirements 5.3**

  - [x] 5.7 Implement zero-score result exclusion
    - Filter out results with Match_Score of 0
    - Prevent display of irrelevant results
    - Handle "no results" state
    - _Requirements: 5.4_

  - [ ]* 5.8 Write property test for zero-score exclusion
    - **Property 14: Zero Score Result Exclusion**
    - **Validates: Requirements 5.4**

- [x] 6. Implement SearchResultsDropdown component
  - [x] 6.1 Create dropdown component with categorization by content type
    - Build dropdown container with proper positioning and styling
    - Implement category sections with headers, icons, and result counts
    - Group results by Content_Type (Courses, Products, Services, etc.)
    - Add "View All" links for categories with truncated results
    - Implement "No results found" empty state with helpful message
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [ ]* 6.2 Write property test for result categorization
    - **Property 16: Result Categorization by Content Type**
    - **Validates: Requirements 6.1**

  - [ ]* 6.3 Write property test for category header display
    - **Property 17: Category Header Display Completeness**
    - **Validates: Requirements 6.2**

  - [x] 6.4 Implement individual result item display
    - Display result title, description snippet, and metadata
    - Format metadata (creation date, status, author) when available
    - Highlight matching keywords in title and description
    - Add visual hover effects for interactivity indication
    - _Requirements: 6.5, 18.4, 19.1, 19.2, 19.3, 19.4_

  - [ ]* 6.5 Write property test for search result display structure
    - **Property 18: Search Result Display Structure**
    - **Validates: Requirements 6.5, 19.1, 19.2, 19.3, 19.4**

  - [x] 6.6 Implement dropdown positioning and sizing for responsive design
    - Position dropdown below search input
    - Adapt width to viewport constraints (mobile: full width, desktop: match search width)
    - Ensure dropdown doesn't exceed viewport boundaries
    - Handle mobile keyboard overlay scenarios
    - _Requirements: 14.3, 14.4, 14.5_

  - [x] 6.7 Implement loading state display in dropdown
    - Display loading spinner with "Searching..." message during search
    - Hide loading spinner when results arrive
    - Maintain previous results until new results available
    - _Requirements: 10.2, 10.3, 18.1, 18.2, 18.3_

- [x] 7. Implement result navigation and interaction
  - [x] 7.1 Add clickable result items with navigation
    - Make each result clickable as navigation link
    - Navigate to correct content detail page using result URL
    - Pass correct route parameters for navigation
    - _Requirements: 7.1, 7.2_

  - [ ]* 7.2 Write property test for result clickability and navigation
    - **Property 19: Result Clickability and Navigation**
    - **Validates: Requirements 7.1, 7.2**

  - [x] 7.3 Implement search input preservation after navigation
    - Retain search query after navigation completes
    - Allow user to return to same search state
    - Maintain dropdown state if user navigates back
    - _Requirements: 7.3_

  - [ ]* 7.4 Write property test for search input preservation
    - **Property 20: Search Input Preservation After Navigation**
    - **Validates: Requirements 7.3**

  - [x] 7.5 Implement mouse hover effects on result items
    - Display visual highlight on hover (background color change)
    - Add smooth transitions for hover effects
    - Apply consistent styling across all result items
    - _Requirements: 7.4_

  - [x] 7.6 Implement Escape key to close dropdown
    - Close dropdown when Escape key is pressed
    - Keep search input focused after closing
    - Retain search query in input field
    - _Requirements: 7.5_

  - [ ]* 7.7 Write property test for escape key functionality
    - **Property 21: Escape Key Dropdown Close**
    - **Validates: Requirements 7.5**

- [x] 8. Implement keyboard navigation in search results
  - [x] 8.1 Create keyboard navigation state management
    - Track currently selected result index in state
    - Update selected index on arrow key presses
    - Manage wrapped selection at list boundaries
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

  - [x] 8.2 Implement arrow key navigation (down arrow)
    - Move selection to next result on Down arrow key
    - Navigate through dropdown items sequentially
    - _Requirements: 8.1_

  - [ ]* 8.3 Write property test for down arrow navigation
    - **Property 22: Down Arrow Navigation in Dropdown**
    - **Validates: Requirements 8.1**

  - [x] 8.4 Implement arrow key navigation (up arrow)
    - Move selection to previous result on Up arrow key
    - Navigate backwards through dropdown items
    - _Requirements: 8.2_

  - [ ]* 8.5 Write property test for up arrow navigation
    - **Property 23: Up Arrow Navigation in Dropdown**
    - **Validates: Requirements 8.2**

  - [x] 8.6 Implement wrap-around navigation (down at end)
    - Wrap selection to first item when Down arrow pressed on last item
    - Provide seamless circular navigation
    - _Requirements: 8.3_

  - [ ]* 8.7 Write property test for down arrow wrap-around
    - **Property 24: Down Arrow Wrap-Around Navigation**
    - **Validates: Requirements 8.3**

  - [x] 8.8 Implement wrap-around navigation (up at start)
    - Wrap selection to last item when Up arrow pressed on first item
    - Provide seamless circular navigation
    - _Requirements: 8.4_

  - [ ]* 8.9 Write property test for up arrow wrap-around
    - **Property 25: Up Arrow Wrap-Around Navigation**
    - **Validates: Requirements 8.4**

  - [x] 8.10 Add visual indicator for keyboard selected item
    - Display distinct visual style for selected item (background, border, etc.)
    - Apply consistent highlighting across keyboard navigation
    - Ensure sufficient contrast for accessibility
    - _Requirements: 8.5_

  - [ ]* 8.11 Write property test for keyboard selection visual indicator
    - **Property 26: Keyboard Selection Visual Indicator**
    - **Validates: Requirements 8.5**

  - [x] 8.12 Implement Enter key navigation
    - Navigate to selected result on Enter key press
    - Match behavior of clicking result with mouse
    - Close dropdown after navigation
    - _Requirements: 8.6_

  - [ ]* 8.13 Write property test for enter key navigation equivalence
    - **Property 27: Enter Key Navigation Equivalence**
    - **Validates: Requirements 8.6**

- [x] 9. Implement keyboard shortcut (Ctrl+K / Cmd+K)
  - [x] 9.1 Add global keyboard event listener
    - Register event listener for Ctrl+K (Windows/Linux) and Cmd+K (macOS)
    - Trigger on document or appropriate scope
    - _Requirements: 9.1, 9.2_

  - [x] 9.2 Implement search input focus on shortcut
    - Focus search input when keyboard shortcut is activated
    - Maintain focus if already focused (idempotent behavior)
    - Keep dropdown hidden until user types
    - _Requirements: 9.1, 9.2, 9.3_

  - [ ]* 9.3 Write property test for keyboard shortcut focus
    - **Property 28: Keyboard Shortcut Focus**
    - **Validates: Requirements 9.1**

  - [ ]* 9.4 Write property test for keyboard shortcut idempotence
    - **Property 29: Keyboard Shortcut Idempotence**
    - **Validates: Requirements 9.2**

  - [x] 9.5 Prevent default browser behavior for keyboard shortcut
    - Call preventDefault() on keyboard event
    - Prevent browser default search behavior
    - _Requirements: 9.5_

  - [ ]* 9.6 Write property test for keyboard shortcut activation
    - **Property 30: Keyboard Shortcut Activation Prevents Default**
    - **Validates: Requirements 9.5**

  - [x] 9.7 Ensure keyboard shortcut works on all admin pages
    - Global listener captures shortcut on any admin route
    - Shortcut doesn't interfere with page navigation
    - Shortcut doesn't trigger on input elements (allow Cmd+K in other inputs)
    - _Requirements: 9.4_

- [x] 10. Implement performance monitoring and response time
  - [x] 10.1 Add search response time tracking
    - Measure time from search initiation to results display
    - Log response times for monitoring
    - Ensure compliance with 500ms target
    - _Requirements: 10.1_

  - [ ]* 10.2 Write property test for search response time guarantee
    - **Property 31: Search Response Time Guarantee**
    - **Validates: Requirements 10.1**

- [x] 11. Implement loading states and visual feedback
  - [x] 11.1 Add loading indicator in search input
    - Display spinner or loading animation in/near search input
    - Show loading state during search execution
    - Hide loading state when results arrive
    - _Requirements: 10.2, 18.1_

  - [x] 11.2 Add loading state in search results dropdown
    - Display "Searching..." message in dropdown during search
    - Show spinner in dropdown area
    - Maintain previous results while new search is in progress
    - _Requirements: 10.2, 18.1, 18.2, 18.5_

  - [ ]* 11.3 Write property test for loading state display
    - **Property 32: Loading State Display**
    - **Validates: Requirements 10.2, 18.1, 18.2**

  - [x] 11.4 Implement loading state cleanup
    - Hide loading indicator when results complete
    - Display results or error message appropriately
    - _Requirements: 10.3, 18.3_

  - [ ]* 11.5 Write property test for loading state cleanup
    - **Property 33: Loading State Cleanup**
    - **Validates: Requirements 10.3, 18.3**

- [x] 12. Implement ActionButtons component (Settings and Logout)
  - [x] 12.1 Create ActionButtons component with Settings and Logout buttons
    - Build buttons with icon (gear for settings, power for logout)
    - Position buttons right-aligned in header
    - Apply proper styling with purple/orange theme
    - Implement 24x24 pixel icon sizing
    - _Requirements: 11.1, 11.2, 12.1, 12.2_

  - [x] 12.2 Implement Settings button functionality
    - Add click handler to navigate to settings page
    - Apply hover effects (background color shift, shadow)
    - Show loading state during navigation if needed
    - _Requirements: 11.3, 11.4_

  - [ ]* 12.3 Write property test for settings button presence and position
    - **Property 35: Settings Button Presence and Position**
    - **Validates: Requirements 11.1, 11.2**

  - [x] 12.4 Implement Logout button functionality
    - Add click handler to clear authentication session
    - Clear auth tokens and user state
    - Redirect to login page after logout
    - _Requirements: 12.3, 12.4_

  - [x] 12.5 Implement logout loading state
    - Display spinner on logout button during processing
    - Disable button while logout is in progress
    - Show appropriate feedback to user
    - _Requirements: 12.5_

  - [ ]* 12.6 Write property test for logout button presence and position
    - **Property 38: Logout Button Presence and Position**
    - **Validates: Requirements 12.1, 12.2**

  - [x] 12.7 Implement button hover effects
    - Add smooth transitions on hover for both buttons
    - Change background color or add shadow on hover
    - Maintain visual consistency
    - _Requirements: 11.3, 12.3_

  - [ ]* 12.8 Write property tests for button hover effects
    - **Property 36: Settings Button Hover Effect**
    - **Property 39: Logout Button Hover Effect**
    - **Validates: Requirements 11.3, 12.3**

- [x] 13. Implement accessibility features
  - [x] 13.1 Add ARIA labels to all interactive elements
    - Add aria-label to search input: "Search admin content"
    - Add aria-label to Settings button: "Open settings"
    - Add aria-label to Logout button: "Log out"
    - Add proper role attributes (role="listbox", role="option")
    - _Requirements: 13.1, 13.2, 13.3_

  - [x] 13.2 Implement ARIA attributes for keyboard navigation
    - Add aria-selected="true" for currently selected result in keyboard nav
    - Add aria-expanded for dropdown state
    - Add aria-live for dynamic content updates
    - _Requirements: 13.4, 13.6_

  - [x] 13.3 Add accessible focus indicators
    - Implement clear, visible focus styles on all interactive elements
    - Ensure focus color contrast meets WCAG AA standard (4.5:1)
    - Maintain focus indicator throughout keyboard navigation
    - _Requirements: 13.7_

  - [ ]* 13.4 Write unit tests for ARIA attributes
    - Verify ARIA labels are present and correct
    - Verify role attributes are correctly applied
    - Verify aria-selected updates on keyboard navigation

- [x] 14. Implement responsive design for mobile
  - [x] 14.1 Adapt header layout for mobile viewports (< 768px)
    - Adjust search bar width to available space
    - Display action buttons as icon-only on mobile
    - Maintain proper padding and spacing
    - _Requirements: 14.1, 14.2, 14.4_

  - [x] 14.2 Ensure dropdown positioning on mobile
    - Position dropdown below search without exceeding viewport width
    - Make dropdown scrollable if needed
    - Handle mobile keyboard overlay scenarios
    - _Requirements: 14.3, 14.5_

  - [x] 14.3 Test responsive breakpoints
    - Test header layout at 320px, 480px, 768px, 1024px viewports
    - Verify all elements remain accessible at each breakpoint
    - Ensure no content overflow or cutoff
    - _Requirements: 14.1, 14.2_

- [x] 15. Implement theme color consistency
  - [x] 15.1 Apply purple and orange theme colors
    - Use primary purple for header background
    - Use accent orange for buttons and highlights
    - Apply consistent color scheme throughout components
    - _Requirements: 1.4, 20.1, 20.2_

  - [x] 15.2 Ensure theme consistency with existing design
    - Match typography with rest of admin panel
    - Follow existing component styling patterns
    - Maintain spacing and padding conventions
    - _Requirements: 20.3, 20.4_

  - [ ]* 15.3 Write property test for theme color consistency
    - **Property 3: Theme Color Consistency**
    - **Validates: Requirements 1.4, 20.1, 20.2, 20.3, 20.4**

- [x] 16. Integrate search into AdminLayout
  - [x] 16.1 Replace existing header topbar with AdminHeader component
    - Update AdminLayout.jsx to use new AdminHeader component
    - Remove old topbar implementation
    - Wire new search functionality into layout
    - _Requirements: 1.1, 1.2_

  - [x] 16.2 Verify component integration
    - Ensure AdminHeader renders correctly in layout
    - Verify all state management works properly
    - Check that search results don't interfere with sidebar
    - _Requirements: 1.1, 1.5_

- [x] 17. Implement search authorization and permissions
  - [x] 17.1 Add authorization checks to search API
    - Filter results server-side based on user permissions
    - Exclude restricted content from results
    - Hide content type sections if all results are restricted
    - _Requirements: 15.1, 15.2, 15.3, 15.4_

- [x] 18. Checkpoint - Ensure all tests pass and components render
  - Ensure all components render without errors
  - Verify all property tests pass
  - Ensure all unit tests pass
  - Test keyboard shortcuts work on all pages
  - Ask the user if questions arise.

- [x] 19. Add keyword highlighting in search results
  - [x] 19.1 Implement keyword highlighting in titles
    - Highlight matching keywords in result titles
    - Apply visual styling (bold, background color)
    - Match case-insensitively
    - _Requirements: 19.1_

  - [x] 19.2 Implement keyword highlighting in descriptions
    - Highlight matching keywords in description snippets
    - Apply same visual styling as titles
    - _Requirements: 19.2, 19.3_

- [x] 20. Implement error handling and retry mechanism
  - [x] 20.1 Add network error handling
    - Display "Network error. Please check your connection." message
    - Show retry button in dropdown
    - Allow user to retry same search
    - _Requirements: 16.1, 16.2, 16.3_

  - [x] 20.2 Add timeout error handling
    - Handle searches exceeding 500ms
    - Display timeout error message with retry button
    - Cancel pending request on timeout
    - _Requirements: 10.4, 10.5, 34.1_

  - [ ]* 20.3 Write property test for timeout error handling
    - **Property 34: Timeout Error Handling**
    - **Validates: Requirements 10.4, 10.5**

- [x] 21. Create and integrate search styles
  - [x] 21.1 Create CSS for AdminHeader component
    - Style sticky positioning with shadow
    - Create layout styles for logo, search, and action areas
    - Create responsive mobile styles
    - _Requirements: 1.1, 1.3, 1.4_

  - [x] 21.2 Create CSS for GlobalSearchBar component
    - Style search input field with focus states
    - Create debounce indicator styling
    - Create responsive input sizing
    - _Requirements: 2.1, 2.2, 2.6_

  - [x] 21.3 Create CSS for SearchResultsDropdown
    - Style dropdown container and positioning
    - Create category section styles with icons
    - Create result item styles with hover effects
    - Create loading state styles
    - _Requirements: 6.1, 6.2, 6.4, 10.2_

  - [x] 21.4 Create CSS for ActionButtons
    - Style Settings and Logout buttons
    - Create hover and active states
    - Create loading state with spinner
    - _Requirements: 11.1, 11.3, 12.1, 12.3, 12.5_

- [x] 22. Final checkpoint - Verify all functionality and accessibility
  - [x] 22.1 Comprehensive functionality testing
    - Test search across all 9 content types
    - Test keyboard navigation (all arrow keys, Enter, Escape)
    - Test keyboard shortcut (Ctrl+K / Cmd+K)
    - Test responsive design at multiple breakpoints
    - Test error handling and retry logic
    - _Requirements: 1.1 - 20.4_

  - [x] 22.2 Accessibility verification
    - Verify ARIA labels and roles are correct
    - Test with screen reader
    - Verify keyboard-only navigation works completely
    - Verify focus indicators are visible
    - Check color contrast ratios
    - _Requirements: 13.1 - 13.7_

  - [x] 22.3 Performance verification
    - Verify search completes within 500ms
    - Check for memory leaks in debounce
    - Verify loading states display correctly
    - _Requirements: 10.1 - 10.5_

  - [ ]* 22.4 Write integration tests for complete search flow
    - Test full search flow from input to navigation
    - Test keyboard-only search flow
    - Test mobile search experience

- [x] 23. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- All tasks are coded in JSX (JavaScript with React) following the existing admin project patterns
- Tasks marked with `*` are optional test-related tasks that can be skipped for MVP
- Tests should use the testing framework appropriate for React (consider adding Vitest or Jest if not present)
- Each component should follow React hooks best practices (useState, useEffect, useCallback, etc.)
- Search debouncing uses a custom useDebounce hook to manage timing
- API calls are made to existing content type endpoints in the admin backend
- Components use Lucide React icons (already installed) for Settings (Settings), Logout (LogOut), and category icons
- Accessibility features follow WCAG 2.1 AA standards
- All keyboard shortcuts and navigation follow standard admin UI patterns
- Mobile responsive design uses CSS media queries with 768px breakpoint
- Theme colors match existing purple and orange design system

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "21.1", "21.2", "21.3", "21.4"] },
    { "id": 1, "tasks": ["2.1", "3.1", "3.3", "4.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "3.2", "3.4", "3.5", "3.6", "3.7", "4.2", "4.3", "5.1", "5.2", "5.3", "5.4"] },
    { "id": 3, "tasks": ["2.4", "3.8", "4.4", "4.5", "4.6", "5.5", "5.6", "5.7", "5.8"] },
    { "id": 4, "tasks": ["6.1", "6.2", "6.3", "6.4", "6.5"] },
    { "id": 5, "tasks": ["6.6", "6.7", "7.1", "7.2", "8.1", "9.1"] },
    { "id": 6, "tasks": ["7.3", "7.4", "7.5", "7.6", "7.7", "8.2", "8.3", "8.4", "8.5", "8.6", "8.7", "8.8", "8.9", "8.10", "8.11", "8.12", "8.13"] },
    { "id": 7, "tasks": ["9.2", "9.3", "9.4", "9.5", "9.6", "9.7", "10.1", "10.2", "11.1", "11.2"] },
    { "id": 8, "tasks": ["11.3", "11.4", "11.5", "12.1", "12.2", "13.1", "13.2"] },
    { "id": 9, "tasks": ["12.3", "12.4", "12.5", "12.6", "12.7", "12.8", "13.3", "13.4"] },
    { "id": 10, "tasks": ["14.1", "14.2", "14.3", "15.1", "15.2", "15.3", "17.1", "19.1", "19.2", "20.1", "20.2", "20.3"] },
    { "id": 11, "tasks": ["16.1", "16.2"] },
    { "id": 12, "tasks": ["22.1", "22.2", "22.3", "22.4"] }
  ]
}
```
