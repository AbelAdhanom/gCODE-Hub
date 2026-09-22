# Design Document: Admin Header Search Enhancement

## Overview

This feature improves the admin panel header UI with a professionally polished settings and logout button design, and introduces a global search bar for quick navigation across all admin content. The search functionality enables admins to search and filter across courses, products, services, vacancies, internships, tenders, events, news, and sync logs. The implementation maintains consistency with the existing purple and orange design theme while providing an intuitive, fast search experience.

## Architecture

```mermaid
graph TD
    A[Admin Header] --> B[Logo & Title]
    A --> C[Global Search Bar]
    A --> D[Header Actions]
    C --> E[Search Input]
    C --> F[Dropdown Results]
    D --> G[Settings Button]
    D --> H[Logout Button]
    F --> I[Courses Results]
    F --> J[Products Results]
    F --> K[Services Results]
    F --> L[Other Content]
    I --> M[Quick Navigation Link]
    J --> M
    K --> M
```

### Main Workflow

```mermaid
sequenceDiagram
    participant Admin as Admin User
    participant Header as Admin Header
    participant SearchAPI as Search Service
    participant Database as Content Database
    participant Results as Search Results
    
    Admin->>Header: Types search query
    Header->>SearchAPI: Submit search query
    SearchAPI->>Database: Query all content types
    Database-->>SearchAPI: Return results (paginated)
    SearchAPI->>Results: Process and categorize results
    Results-->>Header: Display categorized results
    Admin->>Results: Click on result
    Results->>Admin: Navigate to item details
```

## Components and Interfaces

### Component 1: Enhanced Admin Header

**Purpose**: Displays improved header UI with branding, global search, and action buttons. Replaces the current basic header implementation.

**Interface**:
```javascript
interface AdminHeader {
  // Header layout and positioning
  displayLogoArea(): void
  displaySearchBar(): void
  displayActionButtons(): void
  
  // Search functionality
  handleSearchInput(query: string): void
  handleSearchSubmit(query: string): void
  handleSearchClear(): void
  
  // User actions
  handleSettingsClick(): void
  handleLogoutClick(): void
  
  // UI state management
  setSearchActive(isActive: boolean): void
  setSearchResults(results: SearchResult[]): void
  setLoading(isLoading: boolean): void
}
```

**Responsibilities**:
- Render responsive header layout with logo, search, and action buttons
- Manage search input state and debounced queries
- Display categorized search results in dropdown
- Handle keyboard shortcuts (e.g., Cmd+K or Ctrl+K for search focus)
- Provide smooth animations and transitions for dropdown
- Ensure accessibility with proper ARIA labels and keyboard navigation

**Structure**:
- Header Container (sticky top, full width, shadow)
- Logo Area (left-aligned, consistent branding)
- Search Bar Section (center-aligned, expandable)
- Action Buttons Area (right-aligned, improved styling)

### Component 2: Global Search Bar

**Purpose**: Unified search input that queries all admin content types and displays results in a categorized dropdown.

**Interface**:
```javascript
interface GlobalSearchBar {
  // Input management
  handleInputChange(query: string): void
  handleInputFocus(): void
  handleInputBlur(): void
  handleKeyDown(event: KeyboardEvent): void
  
  // Search operations
  performSearch(query: string): Promise<SearchResult[]>
  clearSearch(): void
  
  // Result display
  displaySearchResults(results: SearchResult[]): void
  selectResult(result: SearchResult): void
  
  // UI state
  setIsOpen(isOpen: boolean): void
  setIsLoading(isLoading: boolean): void
  setQuery(query: string): void
}
```

**Responsibilities**:
- Accept and manage search queries
- Implement debounced search (300ms) to minimize API calls
- Show/hide dropdown results based on input and focus
- Handle arrow key navigation through results
- Display "no results" state with helpful message
- Support keyboard shortcuts (Escape to close, Enter to select first result)

**Features**:
- Real-time search with debouncing
- Categorized results by content type
- Result highlighting matching search terms
- Quick action buttons in results (edit, view, delete)
- Keyboard navigation support
- Mobile-responsive dropdown positioning

### Component 3: Search Results Dropdown

**Purpose**: Display categorized search results with preview information and quick action buttons.

**Interface**:
```javascript
interface SearchResultsDropdown {
  // Display management
  renderResults(results: SearchResult[]): void
  renderCategory(category: string, items: ResultItem[]): void
  renderResultItem(item: ResultItem): void
  
  // Interaction
  handleItemHover(itemId: string): void
  handleItemClick(itemId: string): void
  handleActionClick(action: string, itemId: string): void
  
  // State management
  setSelectedIndex(index: number): void
  setHighlightedCategory(category: string): void
}
```

**Responsibilities**:
- Organize results by content type (Courses, Products, Services, etc.)
- Display item preview with title, description snippet, and metadata
- Show result count per category
- Implement keyboard navigation (arrow keys to navigate, Enter to select)
- Provide quick action buttons (edit, view, delete where applicable)
- Handle empty states with encouraging messaging

**Structure**:
```
Search Results Dropdown
├── Category Section (Courses)
│   ├── Result Item 1
│   ├── Result Item 2
│   └── View All Link
├── Category Section (Products)
│   ├── Result Item 1
│   ├── Result Item 2
│   └── View All Link
├── Category Section (Services)
│   └── ...
└── Footer (Total Results, Advanced Search Link)
```

### Component 4: Enhanced Action Buttons

**Purpose**: Professionally styled settings and logout buttons with improved hover states and icons.

**Interface**:
```javascript
interface ActionButton {
  // Button configuration
  setLabel(label: string): void
  setIcon(icon: IconComponent): void
  setVariant(variant: 'primary' | 'secondary'): void
  
  // Interaction
  handleClick(): void
  handleHover(isHovered: boolean): void
  
  // State
  setIsLoading(isLoading: boolean): void
  setIsDisabled(isDisabled: boolean): void
  
  // Accessibility
  setAriaLabel(label: string): void
}
```

**Responsibilities**:
- Render icon + label with proper spacing
- Implement smooth hover animations (background color shift, shadow growth)
- Show loading spinner during async operations (logout)
- Provide clear visual feedback for hover and active states
- Support both icon-only (mobile) and icon+label (desktop) layouts

## Data Models

### SearchResult Model

```javascript
interface SearchResult {
  id: string
  type: 'course' | 'product' | 'service' | 'vacancy' | 'internship' | 'tender' | 'event' | 'news' | 'setting' | 'log'
  title: string
  description?: string
  category: string
  icon?: string
  url: string
  metadata?: {
    createdAt?: string
    status?: string
    author?: string
    tags?: string[]
  }
  matchScore?: number
}
```

**Validation Rules**:
- `id` must be non-empty string
- `type` must be one of the allowed content types
- `title` must be non-empty string (max 200 characters)
- `url` must be valid relative path
- `matchScore` should be between 0-100 when provided

### SearchQuery Model

```javascript
interface SearchQuery {
  query: string
  filters?: {
    contentType?: string[]
    dateRange?: {
      from: string
      to: string
    }
    status?: string[]
  }
  limit: number
  offset: number
}
```

**Validation Rules**:
- `query` must be trimmed and non-empty (min 1 character, max 100 characters)
- `limit` must be positive integer (default 50)
- `offset` must be non-negative integer (default 0)
- Date format must be ISO 8601 when provided

## Algorithmic Pseudocode

### Main Search Algorithm

```pascal
ALGORITHM performGlobalSearch(query)
INPUT: query (string)
OUTPUT: results (array of SearchResult)

BEGIN
  ASSERT query IS NOT NULL AND length(query) > 0
  
  // Step 1: Normalize search query
  normalizedQuery ← toLowerCase(trim(query))
  keywords ← splitWords(normalizedQuery)
  
  // Step 2: Initialize results collection
  allResults ← EMPTY_LIST
  
  // Step 3: Search across all content types (parallel execution)
  FOR EACH contentType IN CONTENT_TYPES DO
    typeResults ← searchByContentType(contentType, keywords)
    allResults ← APPEND(allResults, typeResults)
  END FOR
  
  // Step 4: Score and rank results
  FOR EACH result IN allResults DO
    ASSERT result.matchScore >= 0 AND result.matchScore <= 100
    result.matchScore ← calculateMatchScore(result, keywords)
  END FOR
  
  // Step 5: Sort results by score (descending)
  sortedResults ← sortByScore(allResults, DESCENDING)
  
  // Step 6: Categorize and limit results
  categorizedResults ← categorizeResults(sortedResults, MAX_RESULTS_PER_CATEGORY)
  
  ASSERT LENGTH(categorizedResults) <= MAX_TOTAL_RESULTS
  
  RETURN categorizedResults
END
```

**Preconditions**:
- Query parameter is provided and not null
- All content type APIs are accessible
- Database connections are active
- Search indexes are up-to-date

**Postconditions**:
- Returns array of SearchResult objects
- All results have valid match scores
- Results are sorted by relevance
- Maximum result limits are enforced
- Response time is under 500ms

**Loop Invariants**:
- All processed content types maintain consistent result structure
- Match scores remain within 0-100 range throughout iteration
- Result list grows with each content type iteration

### Search Ranking Algorithm

```pascal
ALGORITHM calculateMatchScore(result, keywords)
INPUT: result (SearchResult), keywords (array of strings)
OUTPUT: score (number between 0-100)

BEGIN
  score ← 0
  titleMatches ← 0
  descriptionMatches ← 0
  
  // Step 1: Check title matches (weighted 60%)
  FOR EACH keyword IN keywords DO
    IF containsWord(toLowerCase(result.title), keyword) THEN
      titleMatches ← titleMatches + 1
    END IF
  END FOR
  
  titleScore ← (titleMatches / LENGTH(keywords)) * 60
  
  // Step 2: Check description matches (weighted 40%)
  IF result.description IS NOT NULL THEN
    FOR EACH keyword IN keywords DO
      IF containsWord(toLowerCase(result.description), keyword) THEN
        descriptionMatches ← descriptionMatches + 1
      END IF
    END FOR
    
    descriptionScore ← (descriptionMatches / LENGTH(keywords)) * 40
  ELSE
    descriptionScore ← 0
  END IF
  
  // Step 3: Calculate final score
  score ← titleScore + descriptionScore
  
  ASSERT score >= 0 AND score <= 100
  
  RETURN score
END
```

**Preconditions**:
- Result object is valid and well-formed
- Keywords array is non-empty
- Title field is non-null string

**Postconditions**:
- Returns number between 0-100
- Title matches weighted heavier than description matches
- Score reflects relevance to all keywords

**Loop Invariants**:
- Match count remains non-negative throughout iterations
- Score components stay within their designated weight ranges

### Debounced Search Execution

```pascal
ALGORITHM executeDebouncedSearch(query, delayMs)
INPUT: query (string), delayMs (number)
OUTPUT: results (array of SearchResult)

BEGIN
  // Step 1: Clear previous timeout if exists
  IF previousTimeout EXISTS THEN
    clearTimeout(previousTimeout)
  END IF
  
  // Step 2: Validate input
  IF query IS NULL OR trim(query) IS EMPTY THEN
    RETURN EMPTY_LIST
  END IF
  
  // Step 3: Set new timeout for debounced execution
  previousTimeout ← setTimeout(FUNCTION() {
    BEGIN
      setLoadingState(TRUE)
      
      // Step 4: Execute actual search
      results ← performGlobalSearch(query)
      
      // Step 5: Update UI with results
      displayResults(results)
      
      setLoadingState(FALSE)
    END
  }, delayMs)
  
  RETURN results
END
```

**Preconditions**:
- DelayMs is positive integer (default 300ms)
- Query string can be null or empty (triggers clearing)
- Previous timeout reference exists in scope

**Postconditions**:
- New timeout is scheduled
- Previous timeout is cleared
- Results are displayed after delay
- Loading state is properly managed

## Key Functions with Formal Specifications

### Function 1: initializeGlobalSearch()

```javascript
function initializeGlobalSearch(config: SearchConfig): GlobalSearch
```

**Preconditions:**
- `config` is non-null and well-formed
- `config.debounceDelay` is positive integer (default 300)
- `config.maxResultsPerCategory` is positive integer (default 10)
- `config.maxTotalResults` is positive integer (default 50)

**Postconditions:**
- Returns initialized GlobalSearch instance
- Event listeners are attached to search input
- Keyboard shortcuts are registered (Cmd+K / Ctrl+K)
- Search state is set to inactive
- No side effects on page layout

**Loop Invariants:** N/A

### Function 2: searchByContentType(contentType, keywords)

```javascript
function searchByContentType(contentType: string, keywords: string[]): Promise<SearchResult[]>
```

**Preconditions:**
- `contentType` is one of: 'course', 'product', 'service', 'vacancy', 'internship', 'tender', 'event', 'news', 'log'
- `keywords` is non-empty array of strings
- Each keyword has length >= 1
- API endpoint for content type is accessible

**Postconditions:**
- Returns Promise resolving to array of SearchResult
- Each result has valid structure and match score
- Results are sorted by match score (descending)
- Results are limited to configurable maximum
- Response completes within 500ms timeout
- No mutations to input parameters

**Loop Invariants:**
- All processed items maintain valid SearchResult structure
- Match scores remain within 0-100 range

### Function 3: formatResultsForDisplay(results)

```javascript
function formatResultsForDisplay(results: SearchResult[]): FormattedResults
```

**Preconditions:**
- `results` is array of SearchResult objects
- Each result has required fields (id, type, title, url)
- Results may be empty array

**Postconditions:**
- Returns FormattedResults object with results grouped by category
- Each category section has title, icon, and items
- Items are formatted with highlighted matching text
- "View All" links are generated for categories with capped results
- "No results" state is handled gracefully
- No mutations to input results array

**Loop Invariants:**
- Each category maintains consistent formatting throughout grouping
- All items retain original data while being formatted for display

### Function 4: handleSearchInputChange(event)

```javascript
function handleSearchInputChange(event: React.ChangeEvent<HTMLInputElement>): void
```

**Preconditions:**
- `event` is valid React change event
- Target element is input field
- Input value can be any string including empty

**Postconditions:**
- Search state is updated with new query
- Debounced search is triggered
- Search results dropdown is shown/hidden based on input
- Loading spinner is displayed while searching
- Previous search timeout is cleared
- Previous results remain displayed until new results arrive

**Loop Invariants:** N/A

## Example Usage

### Basic Search Flow

```javascript
// Example 1: User initiates search
const searchInput = document.getElementById('global-search');
searchInput.value = 'python course';
searchInput.dispatchEvent(new Event('input'));

// Results update after debounce delay (300ms)
// Dropdown displays:
// - Courses section with Python-related courses
// - Products section if any match
// - Services section if any match

// Example 2: User navigates search results
const dropdown = document.querySelector('.search-results-dropdown');
const firstResult = dropdown.querySelector('[data-result-index="0"]');
firstResult.click(); // Navigates to selected item
```

### Integration with React Component

```javascript
// Example 3: AdminHeader component with search
function AdminHeader() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const debouncedSearch = useDebounce(query, 300);

  useEffect(() => {
    if (debouncedSearch.trim()) {
      setIsLoading(true);
      performGlobalSearch(debouncedSearch)
        .then(data => {
          setResults(formatResultsForDisplay(data));
          setIsLoading(false);
        })
        .catch(error => {
          console.error('Search failed:', error);
          setIsLoading(false);
        });
    } else {
      setResults([]);
    }
  }, [debouncedSearch]);

  return (
    <header className="admin-header">
      <Logo />
      <GlobalSearchBar
        query={query}
        onChange={setQuery}
        results={results}
        isLoading={isLoading}
      />
      <ActionButtons />
    </header>
  );
}
```

### Keyboard Navigation

```javascript
// Example 4: Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Cmd+K or Ctrl+K to focus search
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    searchInput.focus();
  }

  // Arrow up/down to navigate results
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    selectNextResult();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    selectPreviousResult();
  }

  // Enter to confirm selection
  if (e.key === 'Enter') {
    navigateToSelectedResult();
  }

  // Escape to close dropdown
  if (e.key === 'Escape') {
    closeSearchDropdown();
  }
});
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Header Structure Consistency

*For any* viewport width where the Admin_Header renders, the header SHALL always display with sticky positioning, contain the logo area left-aligned, the search bar center-aligned, and action buttons right-aligned.

**Validates: Requirements 1.1, 1.2, 2.1**

### Property 2: Header Dimension Validity

*For any* viewport configuration on desktop (≥768px), the Admin_Header height SHALL always be exactly 64 pixels and maintain proper proportional scaling on mobile viewports (<768px).

**Validates: Requirements 1.3, 14.1**

### Property 3: Theme Color Consistency

*For any* rendering of the Admin_Header, the background color SHALL always be the primary purple theme color with full opacity, and all interactive elements SHALL use the purple/orange theme colors consistently.

**Validates: Requirements 1.4, 20.1, 20.2, 20.3, 20.4**

### Property 4: Search Input State Management

*For any* text input sequence in the search field, the Search_Query in component state SHALL always match exactly the trimmed value of the input field (including empty state), and the state SHALL update immediately on character addition or deletion.

**Validates: Requirements 2.3, 17.4, 17.5**

### Property 5: Debounce Timing Guarantee

*For any* sequence of keystrokes in the search input, if the Admin_User stops typing for 300 milliseconds, exactly one Global_Search request SHALL be executed with the accumulated search query, and if typing continues within 300ms, no search request SHALL be executed.

**Validates: Requirements 2.4, 3.1, 3.2, 3.3, 3.4**

### Property 6: Debounce Request Cancellation

*For any* Global_Search request in progress, when a new Search_Query triggers a new debounce timer, the previous pending request SHALL be cancelled before the new request is initiated.

**Validates: Requirements 3.5**

### Property 7: Search Clear State

*For any* search input state, when the Admin_User clears the input field completely, the Search_Results_Dropdown SHALL be hidden immediately and the results array in state SHALL be cleared to empty.

**Validates: Requirements 2.5**

### Property 8: All Content Types Queried

*For any* Global_Search execution, the search request SHALL query all nine content types (Courses, Products, Services, Vacancies, Internships, Tenders, Events, News, Sync_Logs) in parallel without sequential dependencies.

**Validates: Requirements 4.1, 4.2**

### Property 9: Result Aggregation Completeness

*For any* set of content type search responses, all successful results from all content types SHALL be aggregated into the final results set, including partial success when some content types fail.

**Validates: Requirements 4.3, 4.4**

### Property 10: Maximum Result Limit Enforcement

*For any* Global_Search that returns multiple results, the total result count SHALL NOT exceed 50 items, with a maximum of 10 items per content type, ensuring that excess results are properly truncated.

**Validates: Requirements 4.5, 6.3**

### Property 11: Match Score Validity Range

*For any* Search_Result object returned from the search system, the matchScore value SHALL always be a number between 0 (inclusive) and 100 (inclusive), and SHALL never contain null, undefined, or invalid values.

**Validates: Requirements 5.1**

### Property 12: Match Score Calculation Accuracy

*For any* Search_Result and search query, the Match_Score SHALL be calculated using the formula: (titleMatches / totalKeywords * 0.60) + (descriptionMatches / totalKeywords * 0.40), ensuring title matches are weighted at 60% and description matches at 40%.

**Validates: Requirements 5.2**

### Property 13: Results Sorted by Relevance

*For any* set of Search_Results returned from a single Global_Search, all results SHALL be sorted in descending order by Match_Score, meaning the first result always has a score greater than or equal to all subsequent results.

**Validates: Requirements 5.3**

### Property 14: Zero Score Result Exclusion

*For any* Global_Search execution, if a Search_Result has a Match_Score equal to zero, that result SHALL be completely excluded from the Search_Results_Dropdown and NOT displayed to the Admin_User.

**Validates: Requirements 5.4**

### Property 15: Case-Insensitive Matching Round Trip

*For any* search query text, searching with different case variations (e.g., "Python Course", "python course", "PYTHON COURSE") SHALL produce identical Match_Score values and identical result ordering.

**Validates: Requirements 5.5**

### Property 16: Result Categorization by Content Type

*For any* set of Search_Results displayed in the Search_Results_Dropdown, all results SHALL be grouped by Content_Type, and every result in a specific category SHALL have that Content_Type as its type field, with no cross-category misclassification.

**Validates: Requirements 6.1**

### Property 17: Category Header Display Completeness

*For any* Content_Type category section in the Search_Results_Dropdown, the section SHALL always display a section title, a representative icon, and the count of results in parentheses (e.g., "Courses (5)").

**Validates: Requirements 6.2**

### Property 18: Search Result Display Structure

*For any* Search_Result item rendered in the dropdown, the item SHALL display the result title, an optional description snippet (if available), and relevant metadata (creation date, status, etc.), with all text properly formatted and readable.

**Validates: Requirements 6.5, 19.1, 19.2, 19.3, 19.4**

### Property 19: Result Clickability and Navigation

*For any* Search_Result item displayed in the Search_Results_Dropdown, the item SHALL be clickable and SHALL navigate to the correct content detail page using the URL specified in the result object.

**Validates: Requirements 7.1, 7.2**

### Property 20: Search Input Preservation After Navigation

*For any* Search_Result click event that triggers navigation, the search input field SHALL retain its original Search_Query value after navigation completes, allowing the user to return to the same search state.

**Validates: Requirements 7.3**

### Property 21: Escape Key Dropdown Close

*For any* keyboard event where the Admin_User presses the Escape key while the Search_Results_Dropdown is open, the dropdown SHALL close immediately and the search input SHALL remain focused and retain its value.

**Validates: Requirements 7.5**

### Property 22: Down Arrow Navigation in Dropdown

*For any* open Search_Results_Dropdown, pressing the Down arrow key SHALL select the next selectable result item, moving focus downward through the list of results.

**Validates: Requirements 8.1**

### Property 23: Up Arrow Navigation in Dropdown

*For any* open Search_Results_Dropdown, pressing the Up arrow key SHALL select the previous selectable result item, moving focus upward through the list of results.

**Validates: Requirements 8.2**

### Property 24: Down Arrow Wrap-Around Navigation

*For any* Search_Results_Dropdown where the last result is currently selected, pressing the Down arrow key SHALL wrap selection around to the first result item in the dropdown.

**Validates: Requirements 8.3**

### Property 25: Up Arrow Wrap-Around Navigation

*For any* Search_Results_Dropdown where the first result is currently selected, pressing the Up arrow key SHALL wrap selection around to the last result item in the dropdown.

**Validates: Requirements 8.4**

### Property 26: Keyboard Selection Visual Indicator

*For any* Search_Result item selected via keyboard navigation, the item SHALL display a distinct visual style (background color, border, or other highlight) to clearly indicate it is the currently selected item.

**Validates: Requirements 8.5**

### Property 27: Enter Key Navigation Equivalence

*For any* Search_Result item selected via keyboard navigation (using arrow keys), pressing the Enter key SHALL navigate to the content detail page with identical behavior to clicking the result item with a mouse.

**Validates: Requirements 8.6**

### Property 28: Keyboard Shortcut Focus

*For any* Ctrl+K (Windows/Linux) or Cmd+K (macOS) keyboard input, the Global_Search input field SHALL receive focus immediately, making it ready for text input.

**Validates: Requirements 9.1**

### Property 29: Keyboard Shortcut Idempotence

*For any* state where the search input is already focused, pressing Ctrl+K or Cmd+K again SHALL maintain focus on the search input without causing blur, refocus, or navigation events.

**Validates: Requirements 9.2**

### Property 30: Keyboard Shortcut Activation Prevents Default

*For any* Ctrl+K or Cmd+K keyboard event on any admin page, the browser's default search behavior SHALL be prevented through proper event.preventDefault() handling.

**Validates: Requirements 9.5**

### Property 31: Search Response Time Guarantee

*For any* Global_Search query execution under normal operating conditions, the complete search operation (query submission to results display) SHALL complete within 500 milliseconds.

**Validates: Requirements 10.1**

### Property 32: Loading State Display

*For any* Global_Search execution initiated after debounce, a loading indicator (spinner or animation) SHALL be displayed in the search input or dropdown to inform the user that search is in progress.

**Validates: Requirements 10.2, 18.1, 18.2**

### Property 33: Loading State Cleanup

*For any* Global_Search that completes with results or error, the loading indicator SHALL be hidden immediately and the appropriate results or error message SHALL be displayed.

**Validates: Requirements 10.3, 18.3**

### Property 34: Timeout Error Handling

*For any* Global_Search that exceeds 500 milliseconds without returning results, the pending request SHALL be cancelled, the loading indicator SHALL be hidden, and an error message "Search took too long. Please try again." SHALL be displayed with a retry button.

**Validates: Requirements 10.4, 10.5**

### Property 35: Settings Button Presence and Position

*For any* Admin_Header render, a Settings Action_Button SHALL be present in the right-aligned action buttons area, displaying a settings icon (gear) with proper 24x24 pixel sizing.

**Validates: Requirements 11.1, 11.2**

### Property 36: Settings Button Hover Effect

*For any* Settings button hover state, the button SHALL display a visual change (background color shift, shadow increase, or smooth animation transition) to provide clear hover feedback.

**Validates: Requirements 11.3**

### Property 37: Settings Button Navigation

*For any* click event on the Settings Action_Button, the system SHALL navigate the Admin_User to the admin settings page using the correct route.

**Validates: Requirements 11.4**

### Property 38: Logout Button Presence and Position

*For any* Admin_Header render, a Logout Action_Button SHALL be present in the right-aligned action buttons area adjacent to the Settings button, displaying a logout icon with proper 24x24 pixel sizing.

**Validates: Requirements 12.1, 12.2**

### Property 39: Logout Button Hover Effect

*For any* Logout button hover state, the button SHALL display a visual change (background color shift, shadow increase, or smooth animation transition) to provide clear hover feedback.

**Validates: Requirements 12.3**

### Property 40: Logout Session Clearing and Redirect

*For any* click event on the Logout Action_Button, the system SHALL clear the authentication session and redirect the Admin_User to the login page, ensuring all session tokens are removed.

**Validates: Requirements 12.4**

### Property 41: Logout Loading State

*For any* logout operation in progress, the Logout Action_Button SHALL display a loading spinner to indicate the async logout operation is processing, preventing duplicate click actions.

**Validates: Requirements 12.5**

### Property 42: Interactive Element ARIA Labels

*For any* interactive element in the Admin_Header (search input, Settings button, Logout button), the element SHALL have an appropriate ARIA_Label attribute describing its purpose and functionality.

**Validates: Requirements 13.1, 13.2**

### Property 43: Search Results Dropdown ARIA Roles

*For any* Search_Results_Dropdown display, the dropdown container SHALL have `role="listbox"` and each result item SHALL have `role="option"`, following standard ARIA patterns for list-like components.

**Validates: Requirements 13.3**

### Property 44: Selected Result ARIA State

*For any* Search_Result item selected via keyboard or mouse navigation, the selected item SHALL have the `aria-selected="true"` attribute and non-selected items SHALL have `aria-selected="false"`.

**Validates: Requirements 13.4**

### Property 45: Live Region Error Announcements

*For any* error condition in search (timeout, network error, no results), the error message SHALL be wrapped in an ARIA live region with `aria-live="polite"` or `aria-live="assertive"` to announce to screen readers.

**Validates: Requirements 13.6**

### Property 46: Focus Indicator WCAG Contrast

*For any* keyboard-navigated result in the Search_Results_Dropdown, the focus indicator SHALL have sufficient color contrast meeting WCAG AA standards (minimum 4.5:1 for text or 3:1 for graphics) relative to the background.

**Validates: Requirements 13.7**

### Property 47: Mobile Viewport Layout Adaptation

*For any* viewport width of 768 pixels or less, the Admin_Header layout SHALL adapt to a mobile-responsive configuration with appropriately adjusted spacing and element sizing.

**Validates: Requirements 14.1, 14.2**

### Property 48: Mobile Dropdown Positioning

*For any* Search_Results_Dropdown displayed on a mobile viewport (< 768px), the dropdown SHALL be positioned below the search input and sized appropriately to not exceed the viewport width, remaining fully visible without requiring horizontal scrolling.

**Validates: Requirements 14.3**

### Property 49: Search Authorization Filtering

*For any* Global_Search execution, the server-side search results SHALL be filtered to include only content that the authenticated Admin_User has permission to view and access.

**Validates: Requirements 15.1, 15.4**

### Property 50: Restricted Content Exclusion

*For any* search result that would expose content the Admin_User is not authorized to view, that result SHALL be completely excluded from the Search_Results_Dropdown without displaying a placeholder or indication that restricted content exists.

**Validates: Requirements 15.2**

### Property 51: Empty Authorization-Filtered Category Hiding

*For any* Content_Type category where all results are filtered out due to authorization restrictions, the category section SHALL be hidden from the Search_Results_Dropdown entirely.

**Validates: Requirements 15.3**

### Property 52: Search Input Length Validation

*For any* text input in the search field, the system SHALL accept a minimum of 1 character and maximum of 100 characters, with inputs longer than 100 characters being truncated silently to 100 characters.

**Validates: Requirements 17.1, 17.2**

### Property 53: Search Input Sanitization

*For any* search query containing special characters (e.g., `<`, `>`, `"`, `'`, SQL keywords), the system SHALL sanitize the input to prevent XSS attacks and SQL injection while preserving intended search meaning.

**Validates: Requirements 17.3**

### Property 54: Empty Query Search Prevention

*For any* search input state where the field contains only whitespace or is empty, the Global_Search SHALL NOT execute a search request and the Search_Results_Dropdown SHALL remain hidden.

**Validates: Requirements 17.4**

### Property 55: Result UI Stability During Successive Searches

*For any* sequence of Global_Search executions in rapid succession, the previous search results SHALL remain displayed until new results are received, preventing UI flickering or rapid dropdown close/open cycles.

**Validates: Requirements 18.5**

### Property 56: Header Sticky Position Persistence

*For any* page scrolling action on an admin page where the Admin_Header is present, the header SHALL remain visible at the top of the viewport (sticky position) and not be hidden or displaced by page content.

**Validates: Requirements 1.5**

### Property 57: Mobile Icon-Only Action Buttons

*For any* mobile viewport (< 768px), the Settings and Logout Action_Buttons MAY display as icon-only without text labels to conserve horizontal space while maintaining accessibility through ARIA_Labels.

**Validates: Requirements 11.5, 14.4**

### Property 58: Search Focus Visual Feedback

*For any* state where the search input field receives focus, the field SHALL display a visual indicator (border color change, box shadow, or background color shift) to clearly signal that it is active and ready for input.

**Validates: Requirements 2.6**

### Property 59: Result Item Hover Visual Feedback

*For any* Search_Result item in the dropdown during mouse hover, the item SHALL display a visual highlight (background color change, border, or shadow effect) to indicate it is interactive and clickable.

**Validates: Requirements 7.4**

### Property 60: Initial Results Category Expansion

*For any* Search_Results_Dropdown display with categorized results, the first Content_Type category containing results SHALL be expanded/visible by default to provide immediate visibility of results.

**Validates: Requirements 18.4**


## Error Handling

### Error Scenario 1: Search API Timeout

**Condition**: Search API does not respond within 500ms

**Response**: 
- Clear loading state
- Display timeout message in dropdown: "Search took too long. Please try again."
- Allow user to retry search

**Recovery**:
- User can click retry button or modify search query
- Maintain search input value for resubmission
- Log error for monitoring

### Error Scenario 2: No Results Found

**Condition**: Search query matches no content across any content type

**Response**:
- Display "No results found" message
- Show helpful suggestion: "Try different keywords or browse..."
- Display quick links to popular sections (Dashboard, Courses, Products, etc.)

**Recovery**:
- User can modify search query
- User can click suggested links to navigate
- Search dropdown remains open for additional attempts

### Error Scenario 3: Insufficient Permissions

**Condition**: User searches for content they don't have permission to access

**Response**:
- Filter out restricted results before display
- Show message: "Some results are hidden due to access restrictions"
- Only display content user has permission to view

**Recovery**:
- User sees only authorized content
- Contact admin if access needed to specific content

### Error Scenario 4: Network Connectivity Loss

**Condition**: Network connection drops during search

**Response**:
- Display error message: "Network error. Please check your connection."
- Disable search input temporarily or show retry button
- Provide fallback: show recently viewed items

**Recovery**:
- Auto-retry when connection restored
- User can manually retry by clicking retry button
- Show offline indicator in header

## Testing Strategy

### Unit Testing Approach

**Search Algorithm Tests**:
- Test `calculateMatchScore()` with various keyword combinations
- Verify match score is always between 0-100
- Test case sensitivity handling
- Test with special characters and unicode
- Test empty/null handling

**Input Validation Tests**:
- Test search query length limits (min 1, max 100)
- Test with SQL injection attempts (should be sanitized)
- Test with XSS attempts (should be escaped)
- Test with extremely long strings

**State Management Tests**:
- Test query state updates
- Test loading state transitions
- Test results state updates
- Test debounce timer clearing

**UI Component Tests**:
- Test AdminHeader render
- Test GlobalSearchBar render with/without results
- Test ActionButtons styling and states
- Test SearchResultsDropdown categorization

**Key Test Cases**:
1. Search returns empty results → display "no results" message
2. Search returns 100+ results → limit to max results per category
3. User types 3 characters → debounce waits 300ms before searching
4. User rapidly changes query 5 times → only execute latest search
5. Search includes special characters → properly escaped and searched
6. Result item clicked → navigate to correct URL with proper route

### Property-Based Testing Approach

**Property Test Library**: fast-check

**Properties to Test**:

1. **Match Score Consistency Property**
   - Given any search query and result item
   - The match score should be reproducible
   - Same query + same item = same score always

2. **Result Ordering Property**
   - Given search results
   - All results should be ordered by match score (descending)
   - First result should have highest or equal score to others

3. **Debounce Timeout Property**
   - Given rapid sequence of search inputs
   - Only the last input should trigger an API call
   - Previous inputs should be debounced away

4. **Content Type Filtering Property**
   - Given search results filtered by content type
   - All returned results must be of the specified type
   - No type mixing or incorrect categorization

5. **Match Score Boundaries Property**
   - Given any result
   - Match score must be ≥ 0 and ≤ 100
   - Never produce invalid scores (negative or > 100)

6. **Query Normalization Property**
   - Given queries with different casing
   - Should return identical results
   - "Python Course" = "python course" = "PYTHON COURSE"

### Integration Testing Approach

**API Integration Tests**:
- Test search across actual database
- Test with real content types (courses, products, services, etc.)
- Test API rate limiting handling
- Test error response handling
- Test with various result set sizes

**End-to-End Tests**:
1. User logs in → header appears with search bar
2. User types search query → dropdown displays categorized results
3. User clicks result → navigates to item detail page
4. User uses keyboard shortcut (Cmd+K) → search input is focused
5. User presses Escape → search dropdown closes
6. User performs search → settings and logout buttons remain accessible
7. Logout during search → redirects to login page

**Performance Tests**:
- Search response time < 500ms under normal load
- Search response time < 1000ms under high load
- No memory leaks with repeated searches
- Dropdown animation smooth (60fps)

## Performance Considerations

**Search Performance**:
- Implement server-side search with proper database indexing
- Use full-text search indexes for title and description fields
- Cache frequently searched queries (e.g., popular courses)
- Limit results: max 10 per category, 50 total
- Debounce client-side input (300ms) to reduce API calls

**UI Performance**:
- Virtualize search results dropdown if > 50 items
- Use React.memo for result item components to prevent unnecessary re-renders
- Lazy-load result preview data (metadata fetched on hover)
- CSS animations use GPU acceleration (transform, opacity)
- Dropdown positioned fixed to avoid layout thrashing

**Network Performance**:
- Compress search API responses
- Paginate results if user wants "View All"
- Consider request batching for multiple content type searches
- Implement request cancellation for previous searches when new query arrives

## Security Considerations

**Input Validation & Sanitization**:
- Validate search query length (max 100 characters)
- Sanitize special characters to prevent SQL injection
- Escape HTML special characters to prevent XSS
- Validate all URL paths in search results before navigation

**Authorization & Access Control**:
- Server-side: Verify user permissions before including result in response
- Filter results to only show content user has access to view/edit
- Don't expose file paths or internal IDs in search results
- Log all search queries for audit purposes (optional)

**Data Privacy**:
- Don't cache search queries in browser local storage
- Don't include sensitive data in search result previews
- Clear search history on logout
- Implement CSRF protection for search API endpoints

**Rate Limiting**:
- Limit search requests per user per minute (e.g., 60 requests/min)
- Return 429 status if limit exceeded
- Implement exponential backoff for retries

## Dependencies

**Frontend Dependencies**:
- React 18.2.0 (existing)
- React Router DOM 6.22.0 (existing for navigation)
- Lucide React 0.344.0 (existing for icons)
- react-hook-form 7.51.0 (existing for form handling)

**Backend Dependencies**:
- Full-text search capability (database with indexing)
- Content type APIs: courses, products, services, vacancies, internships, tenders, events, news, sync logs
- Search endpoint: `GET /api/search?query=<query>&types=<types>`

**Browser APIs**:
- Fetch API (for search requests)
- AbortController (for request cancellation)
- KeyboardEvent listeners (for keyboard navigation)
- setTimeout/clearTimeout (for debouncing)

**CSS/Styling**:
- CSS Grid for header layout
- CSS Flexbox for component alignment
- CSS transitions/animations (no additional library needed)
- CSS custom properties for design tokens (already in global.css)
