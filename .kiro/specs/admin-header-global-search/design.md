# Design Document: Admin Header Improvements & Global Search

## Overview

This design improves the admin panel's header UI and adds a powerful global search feature that allows administrators to search across all content types (courses, products, services, vacancies, internships, tenders, events, news, and categories) from a single search bar integrated into the header. The search provides real-time results as users type, with results organized by content type in a categorized dropdown. The new header maintains the existing dark purple sidebar and orange accent theme while improving visual hierarchy, spacing, and interaction patterns.

## High-Level Architecture

### System Diagram

```mermaid
graph TD
    A[Admin Header Component] --> B[Global Search Bar]
    A --> C[Header Actions<br/>Settings & Logout]
    B --> D[Search Input Handler]
    D --> E[Search Service]
    E --> F[Multi-API Search Engine]
    F --> G1[Courses API]
    F --> G2[Products API]
    F --> G3[Services API]
    F --> G4[Vacancies API]
    F --> G5[Internships API]
    F --> G6[Tenders API]
    F --> G7[Events API]
    F --> G8[News API]
    F --> G9[Categories API]
    E --> H[Results Aggregator]
    H --> I[Categorized Results]
    B --> J[Search Results Dropdown]
    J --> K[Category Groups]
    K --> L[Individual Result Items]
```

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant SearchBar
    participant SearchService
    participant APIs
    participant ResultsProcessor
    participant UI
    
    User->>SearchBar: Type search query
    SearchBar->>SearchService: Trigger search with debounce
    SearchService->>APIs: Fetch results from multiple endpoints
    APIs-->>SearchService: Return partial results
    SearchService->>ResultsProcessor: Aggregate & categorize
    ResultsProcessor-->>UI: Return categorized results
    UI-->>User: Display results dropdown
    User->>UI: Click result
    UI->>User: Navigate to item
```

## Components & Interfaces

### Component Hierarchy

```
AdminHeader
├── SearchContainer
│   ├── SearchInput
│   ├── SearchDropdown
│   │   └── ResultGroup (x9 content types)
│   │       └── ResultItem
│   └── SearchOverlay (for mobile)
└── HeaderActions
    ├── SettingsButton
    └── LogoutButton
```

### Component Interfaces

#### AdminHeader Component

```typescript
interface AdminHeaderProps {
  onNavigate?: (path: string) => void;
  user?: {
    name: string;
    email: string;
  };
}

interface AdminHeaderState {
  searchQuery: string;
  searchResults: SearchResults;
  isSearching: boolean;
  isSearchDropdownOpen: boolean;
  selectedResultIndex: number;
}
```

#### GlobalSearchBar Component

```typescript
interface GlobalSearchBarProps {
  value: string;
  onChange: (query: string) => void;
  results: SearchResults;
  isLoading: boolean;
  onResultSelect: (result: SearchResult) => void;
  onClose?: () => void;
}

interface SearchResults {
  courses?: SearchResult[];
  products?: SearchResult[];
  services?: SearchResult[];
  vacancies?: SearchResult[];
  internships?: SearchResult[];
  tenders?: SearchResult[];
  events?: SearchResult[];
  news?: SearchResult[];
  categories?: SearchResult[];
  totalCount: number;
}

interface SearchResult {
  id: string;
  type: string; // 'course' | 'product' | 'service' | 'vacancy' | 'internship' | 'tender' | 'event' | 'news' | 'category'
  title: string;
  description?: string;
  icon?: React.ReactNode;
  path: string;
  metadata?: {
    date?: string;
    status?: string;
    category?: string;
  };
}
```

#### SearchService Interface

```typescript
interface SearchService {
  search(query: string, options?: SearchOptions): Promise<SearchResults>;
  searchByType(query: string, type: ContentType): Promise<SearchResult[]>;
  getSearchSuggestions(query: string): Promise<string[]>;
  clearCache(): void;
}

interface SearchOptions {
  limit?: number;
  debounceMs?: number;
  includeTypes?: ContentType[];
  excludeTypes?: ContentType[];
}

type ContentType = 'course' | 'product' | 'service' | 'vacancy' | 'internship' | 'tender' | 'event' | 'news' | 'category';
```

## Data Models

### Search Result Schema

```typescript
interface SearchResult {
  id: string;
  type: ContentType;
  title: string;
  description?: string;
  content?: string;
  category?: string;
  status?: 'active' | 'inactive' | 'draft' | 'published';
  createdAt?: Date;
  updatedAt?: Date;
  tags?: string[];
  icon?: string;
  preview?: {
    thumbnail?: string;
    excerpt?: string;
  };
  navigation: {
    path: string;
    editPath?: string;
    viewPath?: string;
  };
}

interface CategoryMapping {
  [key in ContentType]: {
    label: string;
    icon: React.ReactNode;
    color: string;
    apiEndpoint: string;
    searchFields: string[];
  };
}
```

### Content Type Metadata

```typescript
const CONTENT_TYPE_MAP = {
  course: {
    label: 'Courses',
    icon: BookOpen,
    color: '#8b5cf6',
    apiEndpoint: '/api/courses',
    searchFields: ['title', 'description', 'code'],
    detailPath: (id) => `/courses/${id}/edit`,
  },
  product: {
    label: 'Products',
    icon: Package,
    color: '#f27c22',
    apiEndpoint: '/api/products',
    searchFields: ['name', 'description', 'sku'],
    detailPath: (id) => `/products/${id}/edit`,
  },
  service: {
    label: 'Services',
    icon: Briefcase,
    color: '#0ea5e9',
    apiEndpoint: '/api/services',
    searchFields: ['name', 'description', 'type'],
    detailPath: (id) => `/services/${id}/edit`,
  },
  vacancy: {
    label: 'Vacancies',
    icon: FileText,
    color: '#10b981',
    apiEndpoint: '/api/vacancies',
    searchFields: ['title', 'description', 'company'],
    detailPath: (id) => `/vacancies/${id}/edit`,
  },
  internship: {
    label: 'Internships',
    icon: GraduationCap,
    color: '#f59e0b',
    apiEndpoint: '/api/internships',
    searchFields: ['title', 'description', 'company'],
    detailPath: (id) => `/internships/${id}/edit`,
  },
  tender: {
    label: 'Tenders',
    icon: FileText,
    color: '#8b5cf6',
    apiEndpoint: '/api/tenders',
    searchFields: ['title', 'description', 'reference'],
    detailPath: (id) => `/tenders/${id}/edit`,
  },
  event: {
    label: 'Events',
    icon: CalendarDays,
    color: '#06b6d4',
    apiEndpoint: '/api/events',
    searchFields: ['title', 'description', 'location'],
    detailPath: (id) => `/events/${id}/edit`,
  },
  news: {
    label: 'News',
    icon: Newspaper,
    color: '#ef4444',
    apiEndpoint: '/api/news',
    searchFields: ['title', 'content', 'summary'],
    detailPath: (id) => `/news/${id}/edit`,
  },
  category: {
    label: 'Categories',
    icon: Tag,
    color: '#64748b',
    apiEndpoint: '/api/categories',
    searchFields: ['name', 'description'],
    detailPath: (id) => `/categories/${id}/edit`,
  },
};
```

## Low-Level Design

### Algorithmic Pseudocode

#### Main Search Workflow

```pascal
ALGORITHM performGlobalSearch(query)
INPUT: query of type String (search query from user)
OUTPUT: results of type SearchResults (categorized search results)

BEGIN
  ASSERT query ≠ null AND query ≠ empty
  
  // Step 1: Normalize and validate query
  normalizedQuery ← normalizeQuery(query)
  
  IF length(normalizedQuery) < 2 THEN
    RETURN empty SearchResults
  END IF
  
  // Step 2: Initialize results container
  aggregatedResults ← new SearchResults()
  
  // Step 3: Parallel search across all content types
  FOR each contentType IN CONTENT_TYPES DO
    ASSERT isValidContentType(contentType) = true
    
    // Search asynchronously
    typeResults ← searchContentType(normalizedQuery, contentType)
    
    // Add to appropriate category
    aggregatedResults[contentType] ← filterAndRankResults(typeResults, normalizedQuery)
  END FOR
  
  // Step 4: Finalize and sort results
  sortedResults ← sortByRelevance(aggregatedResults, normalizedQuery)
  
  // Step 5: Apply limits and prepare for display
  finalResults ← applyDisplayLimits(sortedResults)
  
  ASSERT finalResults.totalCount = sum(category count for all categories)
  
  RETURN finalResults
END

// Preconditions:
// - query has been trimmed and is not null
// - All API endpoints are reachable
// - Content type mappings are properly configured

// Postconditions:
// - Returned results are categorized by content type
// - Results within each category are sorted by relevance
// - Total count accurately reflects all found items
// - All navigation paths are valid
```

#### Search Result Filtering and Ranking

```pascal
ALGORITHM filterAndRankResults(rawResults, query)
INPUT: rawResults of type SearchResult[] (unfiltered results from API)
       query of type String (search query)
OUTPUT: rankedResults of type SearchResult[] (filtered and ranked results)

BEGIN
  // Step 1: Filter results by relevance threshold
  relevantResults ← []
  
  FOR each result IN rawResults DO
    relevanceScore ← calculateRelevanceScore(result, query)
    
    IF relevanceScore >= RELEVANCE_THRESHOLD THEN
      result.relevanceScore ← relevanceScore
      relevantResults.append(result)
    END IF
  END FOR
  
  // Step 2: Sort by relevance score in descending order
  rankedResults ← sortByField(relevantResults, 'relevanceScore', descending=true)
  
  // Step 3: Apply limit to top results per category
  limitedResults ← takeFirst(rankedResults, MAX_RESULTS_PER_CATEGORY)
  
  ASSERT all(result in limitedResults: result.relevanceScore >= RELEVANCE_THRESHOLD)
  ASSERT length(limitedResults) <= MAX_RESULTS_PER_CATEGORY
  
  RETURN limitedResults
END

// Preconditions:
// - rawResults is a valid list of SearchResult objects
// - query is non-empty and normalized
// - RELEVANCE_THRESHOLD and MAX_RESULTS_PER_CATEGORY are properly configured

// Postconditions:
// - All returned results meet relevance threshold
// - Results are sorted by relevance in descending order
// - Number of results does not exceed maximum per category
// - Relevance scores are properly assigned
```

#### Relevance Scoring Algorithm

```pascal
ALGORITHM calculateRelevanceScore(result, query)
INPUT: result of type SearchResult (candidate search result)
       query of type String (search query)
OUTPUT: score of type Float (relevance score between 0 and 100)

BEGIN
  totalScore ← 0
  
  // Step 1: Title match scoring (highest weight)
  titleScore ← 0
  
  IF title contains query exactly THEN
    titleScore ← 100
  ELSE IF title starts with query THEN
    titleScore ← 90
  ELSE IF title contains query word THEN
    titleScore ← 70
  ELSE IF title contains query partial match THEN
    titleScore ← 40
  ELSE
    titleScore ← 0
  END IF
  
  totalScore ← totalScore + (titleScore × 0.5)
  
  // Step 2: Description match scoring (medium weight)
  descriptionScore ← 0
  
  IF description ≠ null THEN
    IF description contains query THEN
      descriptionScore ← 30
    ELSE IF description contains query partial THEN
      descriptionScore ← 15
    END IF
  END IF
  
  totalScore ← totalScore + (descriptionScore × 0.3)
  
  // Step 3: Metadata match scoring (lower weight)
  metadataScore ← 0
  
  IF metadata matches query THEN
    metadataScore ← 20
  END IF
  
  totalScore ← totalScore + (metadataScore × 0.2)
  
  // Step 4: Recency boost (if applicable)
  IF result has recent creation/update date THEN
    totalScore ← totalScore + 5
  END IF
  
  // Step 5: Status normalization (active items ranked higher)
  IF result.status = 'active' OR result.status = 'published' THEN
    totalScore ← totalScore + 3
  END IF
  
  ASSERT totalScore >= 0 AND totalScore <= 100
  
  RETURN totalScore
END

// Preconditions:
// - result is a valid SearchResult object
// - query is normalized and non-empty

// Postconditions:
// - Returned score is between 0 and 100
// - Title matches have highest weight
// - Recent/active items receive small boost
// - All weighting factors sum to reasonable total
```

### Search Service Implementation Structure

```typescript
// Pseudocode structure for SearchService

class GlobalSearchService {
  // Properties
  private cache: Map<string, SearchResults>
  private debounceTimers: Map<string, NodeJS.Timeout>
  private readonly DEBOUNCE_MS = 300
  private readonly MAX_RESULTS_PER_CATEGORY = 5
  private readonly RELEVANCE_THRESHOLD = 25
  
  // Main search method
  async search(query: string, options?: SearchOptions): Promise<SearchResults> {
    PRECONDITION: query is normalized and non-empty
    
    // Check cache first
    IF query exists in cache AND cache not expired THEN
      RETURN cached results
    END IF
    
    // Debounce rapid searches
    clearExistingDebounceTimer()
    
    // Launch parallel searches across all content types
    FOR each contentType in CONTENT_TYPES:
      launchAsyncSearch(contentType, query)
    
    // Wait for all searches with timeout
    AWAIT all searches OR timeout reached
    
    // Aggregate, filter, and rank results
    aggregatedResults ← performGlobalSearch(query)
    
    // Cache results
    cacheResults(query, aggregatedResults)
    
    POSTCONDITION: all results are categorized and ranked
    RETURN aggregatedResults
  }
  
  // Per-type search method
  async searchByType(query: string, type: ContentType): Promise<SearchResult[]> {
    PRECONDITION: type is valid ContentType
    
    API_ENDPOINT ← getEndpointForType(type)
    SEARCH_FIELDS ← getSearchFieldsForType(type)
    
    // Build query parameters
    params ← {
      q: query,
      fields: SEARCH_FIELDS,
      limit: MAX_RESULTS_PER_CATEGORY * 2
    }
    
    // Fetch from API
    rawResults ← AWAIT apiService.get(API_ENDPOINT, params)
    
    // Filter and rank
    rankedResults ← filterAndRankResults(rawResults, query)
    
    POSTCONDITION: results are ranked by relevance
    RETURN rankedResults
  }
  
  // Private helper methods
  private normalizeQuery(query: string): string
  private calculateRelevanceScore(result: SearchResult, query: string): number
  private sortByRelevance(results: SearchResults, query: string): SearchResults
  private applyDisplayLimits(results: SearchResults): SearchResults
  private validateCacheEntry(entry: CacheEntry): boolean
}
```

### Key Functions with Formal Specifications

#### Function: performSearch

```typescript
function performSearch(query: string): Promise<SearchResults>
```

**Preconditions:**
- `query` is a non-null string with length ≥ 2 after trimming
- All API endpoints are configured and reachable
- Content type mappings are initialized
- User has appropriate access permissions

**Postconditions:**
- Returns SearchResults object with categorized results
- Results within each category are sorted by relevance score
- Results with relevance score < RELEVANCE_THRESHOLD are excluded
- Total count accurately reflects number of returned items
- All search results have valid navigation paths

**Loop Invariants:**
- For each content type searched: all results processed have been scored
- Processed results maintain relevance ordering
- No results are duplicated across categories

#### Function: calculateRelevanceScore

```typescript
function calculateRelevanceScore(result: SearchResult, query: string): number
```

**Preconditions:**
- `result` is a valid SearchResult object
- `query` is trimmed, lowercase, and non-empty
- Result fields (title, description, metadata) are populated or null

**Postconditions:**
- Returns score between 0 and 100 (inclusive)
- Title matches contribute to score
- Description matches contribute to score
- Recency and status provide small bonuses
- Score accurately reflects match quality

**Loop Invariants:**
- Score components are accumulated (never decreased)
- Each field evaluated once
- Weighting factors applied consistently

## Example Usage

### Basic Search

```typescript
// User types in search bar
const query = "Python"

// SearchService is invoked
const results = await globalSearchService.search(query)

// Results object structure
{
  courses: [
    {
      id: 'course-101',
      type: 'course',
      title: 'Advanced Python Programming',
      description: 'Learn advanced Python concepts...',
      relevanceScore: 95,
      navigation: { path: '/courses/course-101/edit' }
    }
  ],
  products: [
    {
      id: 'prod-45',
      type: 'product',
      title: 'Python Development Kit',
      relevanceScore: 70,
      navigation: { path: '/products/prod-45/edit' }
    }
  ],
  services: [...],
  vacancies: [...],
  totalCount: 12
}
```

### Search Result Navigation

```typescript
// User clicks on a search result
const result = searchResults.courses[0]

// Navigate to edit page
navigate(result.navigation.path)

// Or navigate to view page if available
if (result.navigation.viewPath) {
  window.open(result.navigation.viewPath)
}
```

### Real-Time Search with Debounce

```typescript
// User types in search bar
const [searchQuery, setSearchQuery] = useState('')
const [results, setResults] = useState([])

// Debounced search handler
const handleSearchChange = useCallback(
  debounce(async (query) => {
    if (query.length >= 2) {
      const results = await globalSearchService.search(query)
      setResults(results)
    } else {
      setResults({})
    }
  }, 300),
  []
)

// On input change
const onChange = (e) => {
  setSearchQuery(e.target.value)
  handleSearchChange(e.target.value)
}
```

## Component Structure

### AdminHeader Component

The main header component combining search and actions.

**Key Features:**
- Search bar with autocomplete dropdown
- Settings and logout buttons
- Responsive design for mobile/tablet
- Keyboard navigation support (arrow keys, Enter, Escape)
- Loading states during search

**Styling:**
- Header background: Light gray (#f8f9fa) with subtle border
- Search bar: White background with orange focus state
- Results dropdown: White card with subtle shadow
- Hover states: Orange accents from design system
- Mobile: Full-width search dropdown overlay

### GlobalSearchBar Component

Standalone search bar component with dropdown results.

**Key Features:**
- Auto-complete suggestions
- Category-grouped results
- Keyboard navigation (↑↓ for navigation, Enter to select, Esc to close)
- Click outside to close
- Visual loading indicator
- Empty state message

**Visual Structure:**
```
┌─────────────────────────────────────┐
│ 🔍 Search... (with cancel X)       │
├─────────────────────────────────────┤
│ Courses (3)                         │
│ ├─ Advanced Python Programming   │
│ ├─ Web Development Basics        │
│ └─ Database Design               │
│                                   │
│ Products (2)                       │
│ ├─ Python Dev Kit                │
│ └─ React Components              │
│                                   │
│ ... (other categories)            │
│                                   │
│ View All Results (12)             │
└─────────────────────────────────────┘
```

## Correctness Properties

### Property 1: Search Results Categorization

**For all** search queries with length ≥ 2, the search results returned SHALL be organized into categories matching the CONTENT_TYPE_MAP, with each result appearing in exactly one category.

### Property 2: Relevance Score Ordering

**For all** search results within a category, results SHALL be sorted in descending order by relevance score, with higher relevance scores appearing first.

### Property 3: Result Filtering by Threshold

**For all** search results returned, each result's relevance score SHALL be greater than or equal to RELEVANCE_THRESHOLD (25), and no results below this threshold SHALL be included.

### Property 4: Query Length Validation

**For any** search query with length < 2, the search function SHALL return an empty SearchResults object with totalCount = 0.

### Property 5: Navigation Path Validity

**For all** search results returned, the navigation.path property SHALL be a non-empty string that, when passed to navigate(), successfully routes to the corresponding admin edit page.

### Property 6: Result Count Accuracy

**For all** search results returned, the totalCount property SHALL equal the sum of result counts across all categories (courses.length + products.length + ... + categories.length).

### Property 7: Debounce Behavior

**For any** rapid series of search queries submitted within DEBOUNCE_MS (300ms), the search function SHALL execute only for the final query, not for intermediate queries.

### Property 8: Title Match Priority

**For all** search results, if two results have different match types (exact title match vs description match), the result with title match SHALL have a higher relevance score.

### Property 9: Cache Consistency

**For any** identical search query executed twice within the cache validity period, the search function SHALL return results with identical structure and ordering from cache without re-querying APIs.

### Property 10: Null Field Handling

**For all** search results with null or undefined description fields, the relevance scoring algorithm SHALL skip description scoring without error and produce valid scores.

## Error Handling

### Error Scenario 1: API Timeout

**Condition**: API endpoint does not respond within timeout period  
**Response**: Search service catches timeout error and continues with results from other endpoints  
**Recovery**: Display partial results with message "Showing results from X of Y categories"

### Error Scenario 2: Malformed Query

**Condition**: Search query contains invalid characters or extremely long string  
**Response**: Query is normalized/truncated before search  
**Recovery**: Display results for normalized query or show validation message

### Error Scenario 3: Invalid Content Type

**Condition**: Result received with unmapped content type  
**Response**: Log error and skip result  
**Recovery**: Continue processing other results

### Error Scenario 4: Missing Navigation Path

**Condition**: Search result missing navigation path property  
**Response**: Log warning and exclude from results  
**Recovery**: Item won't appear in search results

### Error Scenario 5: Network Failure

**Condition**: All API requests fail due to network error  
**Response**: Catch error and return empty results with error message  
**Recovery**: Show "No connection" message with retry option

## Testing Strategy

### Unit Testing Approach

- Test search normalization (trimming, lowercasing, special chars)
- Test relevance scoring with various query-result combinations
- Test result filtering (threshold, limits, categorization)
- Test debounce timing and cancellation
- Test cache key generation and expiration
- Test navigation path generation for each content type
- Test error handling for malformed data

### Property-Based Testing Approach

**Property Test Library**: fast-check (for JavaScript/TypeScript)

Key property-based tests:
1. **Search Results Categorization** - For all queries, results are properly categorized
2. **Relevance Score Ordering** - Within each category, results are descending by score
3. **Query Validation** - Queries < 2 chars return empty results
4. **Cache Consistency** - Identical queries return identical results
5. **Relevance Threshold** - All returned results exceed minimum threshold
6. **Navigation Path Validity** - All paths are properly formed for navigation
7. **Total Count Accuracy** - Sum of categories equals totalCount
8. **Debounce Behavior** - Only final query in rapid sequence is executed

### Integration Testing Approach

- Test search across all 9 content types simultaneously
- Test with real API endpoints (or mocked equivalents)
- Test search result click navigation to actual pages
- Test keyboard navigation (arrows, enter, escape)
- Test mobile responsive behavior
- Test search with special characters and unicode
- Test with empty/no results scenarios

## Performance Considerations

- Debounce search input at 300ms to reduce API calls
- Implement result caching with 5-minute TTL
- Limit results to 5 per category to minimize dropdown size
- Use request cancellation for stale queries
- Implement lazy loading for "View All Results" page
- Optimize API queries with field selection (only fetch searchable fields)
- Consider implementing server-side search index for large datasets

## Security Considerations

- Sanitize search queries to prevent injection attacks
- Validate all navigation paths before routing
- Ensure search only returns results user has permission to view
- Implement rate limiting on search API endpoints
- Do not expose sensitive data in search results preview
- Validate and sanitize result metadata before display

## Dependencies

- React (routing, state management)
- React Router (navigation)
- Lucide React (icons)
- Fast-check (property-based testing, if using)
- Existing API services (courses, products, services, etc.)
- Existing design system (colors, spacing, typography)
