# Implementation Plan: Admin Header Improvements & Global Search

## Overview

This implementation plan converts the design into discrete, incremental coding steps to build the admin header improvements and global search feature. Each task builds on previous steps and includes testing at key points. The work flows from setting up the core search service, to building components, to integration, and finally wiring everything together.

## Tasks

- [ ] 1. Set up project structure and create base search service
  - [ ] 1.1 Create GlobalSearchService class with TypeScript types
    - Implement the service foundation with cache, debounce, and error handling
    - Define all TypeScript interfaces (SearchResults, SearchResult, ContentType, etc.)
    - Set up cache management with TTL and key generation
    - File: `admin/src/services/globalSearchService.ts`
    - _Requirements: Design - Search Service Implementation Structure, Data Models_

  - [ ]* 1.2 Write property test for GlobalSearchService query normalization
    - **Property 4**: Query length validation - queries < 2 chars return empty results
    - **Validates**: SearchResults should be empty for short queries

  - [ ] 1.3 Create content type mapping constants and utilities
    - Export CONTENT_TYPE_MAP with all 9 content types (course, product, service, vacancy, internship, tender, event, news, category)
    - Create helper functions: getEndpointForType(), getSearchFieldsForType(), getDetailPathForType()
    - File: `admin/src/constants/searchContentTypes.ts`
    - _Requirements: Design - Data Models, Content Type Metadata_

  - [ ]* 1.4 Write property test for content type mapping
    - **Property 3**: Result filtering by threshold - all results meet RELEVANCE_THRESHOLD
    - **Validates**: Each content type returns properly categorized results

- [ ] 2. Implement core search algorithms and relevance scoring
  - [ ] 2.1 Implement relevance scoring algorithm
    - Create calculateRelevanceScore() function with title, description, and metadata weighting
    - Implement title exact match (100), starts with (90), contains (70), partial (40) logic
    - Add description scoring (30 points), metadata scoring (20 points)
    - Add recency boost (+5) and status boost (+3 for active/published)
    - File: `admin/src/services/relevanceScoring.ts`
    - _Requirements: Design - Relevance Scoring Algorithm, Correctness Properties_

  - [ ]* 2.2 Write property test for relevance score calculation
    - **Property 8**: Title match priority - title matches score higher than description matches
    - **Validates**: calculateRelevanceScore produces scores 0-100 with correct weighting

  - [ ] 2.3 Implement search result filtering and ranking logic
    - Create filterAndRankResults() function that filters by RELEVANCE_THRESHOLD and sorts
    - Implement applyDisplayLimits() to cap results per category at MAX_RESULTS_PER_CATEGORY
    - File: `admin/src/services/resultProcessing.ts`
    - _Requirements: Design - Algorithmic Pseudocode (filterAndRankResults)_

  - [ ]* 2.4 Write property test for result filtering and ranking
    - **Property 2**: Relevance score ordering - within categories, results sorted descending by score
    - **Validates**: Results are properly ordered and limited

  - [ ] 2.5 Implement main search orchestration logic
    - Create performGlobalSearch() function that coordinates searching all content types
    - Implement parallel/concurrent API calls using Promise.all()
    - Add error handling for failed API calls
    - Aggregate, filter, and rank results across all categories
    - File: `admin/src/services/globalSearchService.ts` (extend existing)
    - _Requirements: Design - Main Search Workflow, Algorithmic Pseudocode_

  - [ ]* 2.6 Write property test for search orchestration
    - **Property 1**: Search results categorization - all results organized by content type
    - **Property 6**: Result count accuracy - totalCount equals sum of all category counts
    - **Validates**: performGlobalSearch returns properly aggregated and categorized results

- [ ] 3. Implement per-content-type search methods
  - [ ] 3.1 Implement searchByType() method
    - Create method that searches specific content type via API
    - Build query parameters with normalized query and search fields
    - Apply filtering and ranking specific to that type
    - File: `admin/src/services/globalSearchService.ts` (extend)
    - _Requirements: Design - Search Service Interface, searchByType_

  - [ ] 3.2 Implement API aggregation across all content types
    - Create adapter layer that calls existing services (coursesApi, productsApi, servicesApi, etc.)
    - Map API responses to SearchResult format
    - Extract relevant fields (title, description, id, metadata)
    - File: `admin/src/services/searchAdapters.ts` (or extend globalSearchService.ts)
    - _Requirements: Design - Data Models, Content Type Mapping_

  - [ ]* 3.3 Write property test for API data consistency
    - **Property 5**: Navigation path validity - all paths are valid and properly formed
    - **Validates**: Each content type adapter produces correct navigation paths

- [ ] 4. Implement debounce and caching mechanisms
  - [ ] 4.1 Implement debounce utility for search input
    - Create debounce function with configurable delay (300ms)
    - Ensure only final query in rapid sequence is executed
    - Support cancellation of pending searches
    - File: `admin/src/utils/debounce.ts`
    - _Requirements: Design - Performance Considerations, Debounce Behavior_

  - [ ]* 4.2 Write property test for debounce behavior
    - **Property 7**: Debounce behavior - only final query executes within DEBOUNCE_MS
    - **Validates**: Rapid query sequences execute only the final query

  - [ ] 4.3 Implement cache management
    - Create cache class with TTL (5 minutes) and size limits
    - Implement cache key generation from query
    - Add cache invalidation and clearance methods
    - File: `admin/src/services/searchCache.ts`
    - _Requirements: Design - Performance Considerations, Caching_

  - [ ]* 4.4 Write property test for cache consistency
    - **Property 9**: Cache consistency - identical queries within TTL return cached results
    - **Validates**: Cache returns identical results without re-querying

- [ ] 5. Build GlobalSearchBar component
  - [ ] 5.1 Create GlobalSearchBar component with input and dropdown
    - Implement controlled input with value and onChange handlers
    - Create dropdown component for displaying categorized results
    - Add keyboard navigation support (arrow keys up/down, Enter to select, Escape to close)
    - File: `admin/src/components/common/GlobalSearchBar.tsx`
    - _Requirements: Design - Component Structure, GlobalSearchBar Component_

  - [ ] 5.2 Add search result display and categorization
    - Render results grouped by category with category headers
    - Display result count per category
    - Show loading spinner during search
    - Display "No results" state for empty searches
    - File: `admin/src/components/common/GlobalSearchBar.tsx` (extend)
    - _Requirements: Design - Visual Structure, Category Groups_

  - [ ] 5.3 Implement click-outside behavior and dropdown positioning
    - Close dropdown when clicking outside
    - Position dropdown relative to search input
    - Handle mobile responsiveness (full-width overlay on small screens)
    - File: `admin/src/components/common/GlobalSearchBar.tsx` (extend)
    - _Requirements: Design - Component Features, Mobile Responsiveness_

  - [ ]* 5.4 Write property test for component keyboard navigation
    - **Validates**: Arrow key navigation cycles through results correctly
    - **Validates**: Enter key selects focused result and triggers navigation

- [ ] 6. Enhance AdminLayout header with improved styling and layout
  - [ ] 6.1 Update AdminLayout header structure
    - Add global search bar to header between info section and actions
    - Improve header layout with better spacing and visual hierarchy
    - Implement responsive behavior (search moves to secondary row on mobile)
    - File: `admin/src/layouts/AdminLayout.jsx`
    - _Requirements: Design - AdminHeader Component, Header Location_

  - [ ] 6.2 Update header styling with modern design
    - Enhance header background and border styling
    - Improve button hover states with orange accents
    - Add subtle shadows and transitions
    - Implement responsive typography and spacing
    - File: `admin/src/styles/global.css` (add new styles)
    - _Requirements: Design - Visual Design, Styling Guidelines_

  - [ ] 6.3 Add header icons and visual refinements
    - Add search icon to search input
    - Improve Settings and Logout button appearance
    - Add loading indicators during search
    - Implement proper focus states for accessibility
    - File: `admin/src/components/common/GlobalSearchBar.tsx` (extend)
    - _Requirements: Design - Modern Professional UI_

- [ ] 7. Checkpoint - Verify search functionality and styling
  - Ensure all search endpoints are reachable and returning correct data
  - Test search with various queries (short, long, special characters, unicode)
  - Verify results are properly categorized and ranked by relevance
  - Check keyboard navigation works correctly
  - Verify mobile responsive behavior
  - Ask the user if any issues arise before proceeding to integration tests

- [ ] 8. Integrate search service with components
  - [ ] 8.1 Add GlobalSearchService to AdminLayout
    - Initialize search service in AdminLayout component
    - Pass search function and results to GlobalSearchBar
    - Handle search state management (query, results, loading, error)
    - File: `admin/src/layouts/AdminLayout.jsx`
    - _Requirements: Design - Integration, Component Connection_

  - [ ] 8.2 Implement search result navigation
    - Connect search result clicks to navigate() calls
    - Ensure navigation paths from results are correct
    - Handle navigation errors gracefully
    - File: `admin/src/components/common/GlobalSearchBar.tsx` and AdminLayout
    - _Requirements: Design - Navigation Path Validity_

  - [ ]* 8.3 Write integration test for search-to-navigation flow
    - Test clicking search result navigates to correct page
    - Test multiple content types can be searched and navigated
    - **Validates**: End-to-end search, click, and navigate workflow

- [ ] 9. Implement error handling and edge cases
  - [ ] 9.1 Add error boundary and error display
    - Catch search service errors and display user-friendly messages
    - Show "No connection" message when all APIs fail
    - Display partial results when some APIs fail
    - File: `admin/src/components/common/GlobalSearchBar.tsx` and globalSearchService.ts
    - _Requirements: Design - Error Handling Scenarios_

  - [ ] 9.2 Handle edge cases (empty queries, special characters, unicode)
    - Implement query normalization and validation
    - Handle special characters and unicode in search
    - Test with very long queries
    - File: `admin/src/services/globalSearchService.ts`
    - _Requirements: Design - Error Scenario: Malformed Query_

  - [ ]* 9.3 Write property test for null field handling
    - **Property 10**: Null field handling - scoring works with missing description/metadata
    - **Validates**: No errors when fields are null/undefined

- [ ] 10. Add comprehensive unit tests for search algorithms
  - [ ]* 10.1 Write unit tests for relevance scoring
    - Test exact title match (score 100)
    - Test title starts with query (score 90)
    - Test title contains query (score 70)
    - Test partial matches (score 40)
    - Test description scoring
    - Test metadata scoring
    - Test recency boost
    - Test status boost

  - [ ]* 10.2 Write unit tests for result filtering
    - Test filtering by relevance threshold
    - Test limiting results per category
    - Test result ordering
    - Test empty result handling

  - [ ]* 10.3 Write unit tests for debouncing
    - Test debounce delay
    - Test debounce cancellation
    - Test rapid search query sequences

  - [ ]* 10.4 Write unit tests for caching
    - Test cache hit/miss
    - Test cache TTL expiration
    - Test cache key generation

- [ ] 11. Add integration tests for search across all content types
  - [ ]* 11.1 Write integration tests for multi-type search
    - Test searching for term that exists in multiple content types
    - Test result categorization across all 9 content types
    - Test result count accuracy

  - [ ]* 11.2 Write integration tests for navigation flows
    - Test clicking result for each content type navigates correctly
    - Test all navigation paths are valid

- [ ] 12. Checkpoint - Ensure all tests pass and components are fully functional
  - Ensure all unit tests pass (search algorithms, debounce, cache)
  - Ensure all integration tests pass (multi-type search, navigation)
  - Ensure no console errors or warnings
  - Test search performance with large result sets
  - Verify mobile responsive behavior on actual devices
  - Ask the user if any issues arise

- [ ] 13. Documentation and code cleanup
  - [ ] 13.1 Add JSDoc comments to all exported functions and components
    - Document function signatures with @param and @returns
    - Add usage examples for complex functions
    - Document TypeScript interfaces and types
    - File: All TypeScript/JSX files created

  - [ ] 13.2 Create developer guide for GlobalSearchService
    - Document how to add new content types to search
    - Explain search algorithm and relevance scoring
    - Provide examples of extending search functionality

- [ ] 14. Final checkpoint - Verify everything works end-to-end
  - Search from header works on all admin pages
  - Results display correctly for all content types
  - Clicking results navigates to correct pages
  - Keyboard navigation works correctly
  - Mobile and desktop responsive behavior verified
  - No performance issues or memory leaks
  - Ask the user if any questions arise

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP (all core functionality will still work)
- Property-based tests use fast-check for comprehensive input coverage
- Integration tests should use mocked API responses initially, then real APIs if needed
- Consider implementing server-side search index optimization if search becomes slow with large datasets
- Security: Ensure search sanitizes inputs and validates results against user permissions
- Performance: Monitor search response times and cache hit rates in production

## Content Type Search Order (by priority)

1. Courses (most frequently updated)
2. Products (important sales content)
3. Services (high-value items)
4. Vacancies (time-sensitive)
5. Events (time-sensitive)
6. News (informational)
7. Internships (recruitment)
8. Tenders (business-critical)
9. Categories (infrastructure)

This ordering helps with parallel search optimization - prioritize higher-value searches first.
