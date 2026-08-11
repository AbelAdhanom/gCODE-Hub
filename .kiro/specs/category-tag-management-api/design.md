# Design Document: Category/Tag Management API (GCH-89)

## Overview

The Category/Tag Management API provides a complete taxonomy management system for the gCODE-Hub platform. Categories serve as organizational structures for Products, Service Offerings, Jobs, and Tenders, enabling users to browse and filter content effectively. The API supports hierarchical category structures (parent-child relationships), slug-based URL routing, sorting capabilities, and soft deletion patterns.

This design follows the established NestJS architectural patterns used throughout the gCODE-Hub backend, including repository-service-controller layers, DTO validation, JWT authentication with role-based authorization, and comprehensive audit logging for administrative actions.

## Architecture

The Category Management API follows a layered architecture pattern with clear separation of concerns:

```mermaid
graph TB
    Client[Client Application]
    PublicCtrl[Public Categories Controller]
    AdminCtrl[Admin Categories Controller]
    Service[Categories Service]
    Repo[Categories Repository]
    AuditService[Audit Logs Service]
    DB[(PostgreSQL Database)]
    
    Client -->|GET /public/categories| PublicCtrl
    Client -->|CRUD /admin/categories| AdminCtrl
    
    PublicCtrl --> Service
    AdminCtrl --> Service
    
    Service --> Repo
    Service --> AuditService
    
    Repo --> DB
    AuditService --> DB
    
    style PublicCtrl fill:#90EE90
    style AdminCtrl fill:#FFB6C1
    style Service fill:#87CEEB
    style Repo fill:#DDA0DD
```

**Layer Responsibilities:**

- **Controllers**: Handle HTTP requests, validate input, enforce authentication/authorization
- **Service**: Implement business logic, coordinate operations, trigger audit logging
- **Repository**: Encapsulate database operations, query building, data transformations
- **Audit Service**: Record administrative actions for compliance and tracking

## Main Workflow Sequence Diagrams

### Public Category Listing

```mermaid
sequenceDiagram
    participant Client
    participant PublicCtrl as Public Controller
    participant Service
    participant Repo as Repository
    participant DB as Database
    
    Client->>PublicCtrl: GET /api/v1/public/categories?type=product
    PublicCtrl->>Service: getPublished(query)
    Service->>Repo: findAll({ isActive: true, ...query })
    Repo->>DB: SELECT * FROM categories WHERE isActive=true
    DB-->>Repo: Category records
    Repo-->>Service: Paginated results
    Service-->>PublicCtrl: Category data
    PublicCtrl-->>Client: 200 OK { data, total, page }
```

### Admin Category Creation with Audit Logging

```mermaid
sequenceDiagram
    participant Admin
    participant AdminCtrl as Admin Controller
    participant JWTGuard as JWT Auth Guard
    participant RolesGuard as Roles Guard
    participant Service
    participant Repo as Repository
    participant AuditService as Audit Logs
    participant DB as Database
    
    Admin->>AdminCtrl: POST /api/v1/admin/categories
    AdminCtrl->>JWTGuard: Verify JWT token
    JWTGuard-->>AdminCtrl: Token valid
    AdminCtrl->>RolesGuard: Check admin/staff role
    RolesGuard-->>AdminCtrl: Authorized
    AdminCtrl->>Service: create(dto, actorId)
    Service->>Repo: create(dto)
    Repo->>DB: INSERT INTO categories
    DB-->>Repo: New category record
    Repo-->>Service: Category data
    Service->>AuditService: record({ action: 'create', entity: 'category', ... })
    AuditService->>DB: INSERT INTO audit_logs
    DB-->>AuditService: Log created
    AuditService-->>Service: Success
    Service-->>AdminCtrl: { success: true, data: category }
    AdminCtrl-->>Admin: 201 Created
```

### Hierarchical Category Retrieval

```mermaid
sequenceDiagram
    participant Client
    participant PublicCtrl as Public Controller
    participant Service
    participant Repo as Repository
    participant DB as Database
    
    Client->>PublicCtrl: GET /api/v1/public/categories/software-development
    PublicCtrl->>Service: getBySlug('software-development')
    Service->>Repo: findBySlugWithChildren(slug)
    Repo->>DB: SELECT category WHERE slug=...
    DB-->>Repo: Parent category
    Repo->>DB: SELECT children WHERE parentId=...
    DB-->>Repo: Child categories
    Repo-->>Service: Category with children
    Service-->>PublicCtrl: Enriched category data
    PublicCtrl-->>Client: 200 OK { category, children }
```

## Components and Interfaces

### Component 1: Categories Controller (Public)

**Purpose**: Handle public-facing category queries without authentication

**Interface**:
```typescript
interface PublicCategoriesController {
  getAll(query: QueryCategoriesDto): Promise<PaginatedCategories>
  getBySlug(slug: string): Promise<CategoryWithChildren>
  getByType(type: string, query: QueryCategoriesDto): Promise<PaginatedCategories>
}
```

**Responsibilities**:
- Expose public category listing endpoints
- Filter by type (product, service, job, tender)
- Return only active (published) categories
- Support pagination and search
- No authentication required

**Route Structure**:
- `GET /api/v1/public/categories` - List all active categories
- `GET /api/v1/public/categories/:slug` - Get category by slug with children
- `GET /api/v1/public/categories/type/:type` - List categories by type

### Component 2: Categories Controller (Admin)

**Purpose**: Handle administrative category management with authentication and role-based authorization

**Interface**:
```typescript
interface AdminCategoriesController {
  findAll(query: QueryCategoriesDto): Promise<PaginatedCategories>
  findById(id: string): Promise<Category>
  create(dto: CreateCategoryDto, actor: AuthUser): Promise<ApiResponse<Category>>
  update(id: string, dto: UpdateCategoryDto, actor: AuthUser): Promise<ApiResponse<Category>>
  archive(id: string, actor: AuthUser): Promise<ApiResponse<Category>>
  delete(id: string, actor: AuthUser): Promise<ApiResponse>
  reorder(dto: ReorderCategoriesDto, actor: AuthUser): Promise<ApiResponse>
}
```

**Responsibilities**:
- Enforce JWT authentication via JwtAuthGuard
- Enforce role-based authorization (admin, staff roles only) via RolesGuard
- Support full CRUD operations on categories
- Enable soft delete via archive endpoint
- Enable custom sorting via reorder endpoint
- Extract actor ID from JWT token for audit logging

**Route Structure**:
- `GET /api/v1/admin/categories` - List all categories (including archived)
- `GET /api/v1/admin/categories/:id` - Get category by ID
- `POST /api/v1/admin/categories` - Create new category
- `PATCH /api/v1/admin/categories/reorder` - Reorder multiple categories
- `PATCH /api/v1/admin/categories/:id` - Update category
- `PATCH /api/v1/admin/categories/:id/archive` - Soft delete category
- `DELETE /api/v1/admin/categories/:id` - Hard delete category

**Guards Applied**:
- `@UseGuards(JwtAuthGuard, RolesGuard)`
- `@Roles(RoleName.admin, RoleName.staff)`

### Component 3: Categories Service

**Purpose**: Implement business logic, coordinate repository operations, and trigger audit logging

**Interface**:
```typescript
interface CategoriesService {
  // Public operations
  getPublished(query: QueryCategoriesDto): Promise<PaginatedCategories>
  getBySlug(slug: string): Promise<CategoryWithChildren>
  getByType(type: string, query: QueryCategoriesDto): Promise<PaginatedCategories>
  
  // Admin operations
  findAll(query: QueryCategoriesDto): Promise<PaginatedCategories>
  findById(id: string): Promise<Category>
  create(dto: CreateCategoryDto, actorId: string): Promise<ApiResponse<Category>>
  update(id: string, dto: UpdateCategoryDto, actorId: string): Promise<ApiResponse<Category>>
  archive(id: string, actorId: string): Promise<ApiResponse<Category>>
  delete(id: string, actorId: string): Promise<ApiResponse>
  reorder(dto: ReorderCategoriesDto, actorId: string): Promise<ApiResponse>
}
```

**Responsibilities**:
- Apply business rules (e.g., prevent archiving categories with active products)
- Coordinate between repository and audit logging service
- Transform repository results into API responses
- Generate slug from name if not provided
- Validate parent-child relationship constraints

**Business Rules**:
- Slug generation: Convert name to lowercase, replace spaces with hyphens
- Parent validation: Ensure parent category exists before creating child
- Archive validation: Check for dependent entities before soft delete
- Type validation: Ensure type is one of: product, service, job, tender, course

### Component 4: Categories Repository

**Purpose**: Encapsulate all database operations for categories using Prisma ORM

**Interface**:
```typescript
interface CategoriesRepository {
  create(dto: CreateCategoryDto): Promise<Category>
  findAll(query: QueryCategoriesDto): Promise<PaginatedResult<Category>>
  findById(id: string): Promise<Category>
  findBySlug(slug: string): Promise<Category>
  findBySlugWithChildren(slug: string): Promise<CategoryWithChildren>
  findByType(type: string, query: QueryCategoriesDto): Promise<PaginatedResult<Category>>
  update(id: string, dto: UpdateCategoryDto): Promise<Category>
  archive(id: string): Promise<Category>
  delete(id: string): Promise<void>
  reorder(items: ReorderItemDto[]): Promise<void>
  countDependentEntities(categoryId: string): Promise<DependencyCount>
}
```

**Responsibilities**:
- Build Prisma queries with proper filtering, pagination, and sorting
- Include related entities (parent, children) in query results
- Handle database errors and transform to application exceptions
- Execute transactional operations for batch updates (reorder)
- Query dependency counts before deletion

**Query Patterns**:
- Filter by type, parentId, isActive, isArchived
- Support full-text search on name and description
- Default ordering: sortOrder ASC, createdAt DESC
- Include parent and children relations where needed

### Component 5: Audit Logs Service (Existing)

**Purpose**: Record administrative actions for compliance and security tracking

**Interface** (Used by Categories Service):
```typescript
interface AuditLogsService {
  record(params: {
    actorId: string
    action: 'create' | 'update' | 'delete'
    entity: string
    entityId: string
    changes?: Record<string, unknown>
  }): Promise<void>
}
```

**Responsibilities**:
- Log all category mutations (create, update, archive, delete, reorder)
- Record actor ID, timestamp, action type, and changed fields
- Enable audit trail for compliance and debugging

## Data Models

### Category Model

```typescript
interface Category {
  id: string                    // UUID
  name: string                  // Required, max 100 chars
  slug: string                  // Required, unique, max 100 chars, URL-friendly
  type: string                  // 'product' | 'service' | 'job' | 'tender' | 'course'
  description: string | null    // Optional, detailed description
  parentId: string | null       // UUID, references another Category
  parent?: Category | null      // Relation to parent category
  children?: Category[]         // Relation to child categories
  tags: string[]                // Array of string tags for additional metadata
  isActive: boolean             // Default true, controls visibility
  sortOrder: number             // Default 0, for custom ordering
  createdAt: Date               // Auto-generated timestamp
  
  // Relations
  jobs?: Job[]                  // Jobs using this category
  tenders?: Tender[]            // Tenders using this category
  products?: Product[]          // Products using this category
  services?: ServiceOffering[]  // Services using this category
}
```

**Validation Rules**:
- `name`: Required, min 2 chars, max 100 chars, trimmed
- `slug`: Required, unique, min 2 chars, max 100 chars, lowercase with hyphens only
- `type`: Required, must be one of: 'product', 'service', 'job', 'tender', 'course'
- `description`: Optional, trimmed if provided
- `parentId`: Optional, must reference existing category ID
- `tags`: Optional array, each tag is a string
- `isActive`: Boolean, defaults to true
- `sortOrder`: Integer >= 0, defaults to 0

**Hierarchical Constraints**:
- A category can have one parent (parentId)
- A category can have multiple children
- Circular references are prevented (child cannot be ancestor of parent)
- Maximum nesting depth: 3 levels (configurable)

### CreateCategoryDto

```typescript
interface CreateCategoryDto {
  name: string                  // Required, 2-100 chars
  slug?: string                 // Optional, auto-generated from name if not provided
  type: CategoryType            // Required enum
  description?: string          // Optional
  parentId?: string             // Optional UUID
  tags?: string[]               // Optional array
  isActive?: boolean            // Optional, defaults to true
  sortOrder?: number            // Optional, defaults to 0
}
```

**Validation Rules**:
- `name`: @IsString(), @MinLength(2), @MaxLength(100), @Transform(trim)
- `slug`: @IsOptional(), @IsString(), @MinLength(2), @MaxLength(100), @Transform(trim, lowercase)
- `type`: @IsString(), @IsIn(['product', 'service', 'job', 'tender', 'course'])
- `description`: @IsOptional(), @IsString(), @Transform(trim)
- `parentId`: @IsOptional(), @IsUUID()
- `tags`: @IsOptional(), @IsArray(), @IsString({ each: true })
- `isActive`: @IsOptional(), @IsBoolean()
- `sortOrder`: @IsOptional(), @IsInt(), @Min(0)

### UpdateCategoryDto

```typescript
interface UpdateCategoryDto {
  name?: string
  slug?: string
  type?: CategoryType
  description?: string
  parentId?: string
  tags?: string[]
  isActive?: boolean
  sortOrder?: number
}
```

**Validation Rules**: Same as CreateCategoryDto but all fields optional

**Additional Constraint**:
- Cannot change `type` if category has dependent entities

### QueryCategoriesDto

```typescript
interface QueryCategoriesDto {
  search?: string               // Full-text search on name, description
  type?: CategoryType           // Filter by category type
  parentId?: string             // Filter by parent category
  isActive?: boolean            // Filter by active status
  isArchived?: boolean          // Filter by archived status (admin only)
  page?: number                 // Pagination, default 1
  limit?: number                // Pagination, default 10
}
```

**Validation Rules**:
- `search`: @IsOptional(), @IsString(), @Transform(trim)
- `type`: @IsOptional(), @IsString(), @IsIn(['product', 'service', 'job', 'tender', 'course'])
- `parentId`: @IsOptional(), @IsUUID()
- `isActive`: @IsOptional(), @IsBoolean(), @Transform(string to boolean)
- `isArchived`: @IsOptional(), @IsBoolean(), @Transform(string to boolean)
- `page`: @IsOptional(), @IsInt(), @Min(1), @Type(() => Number)
- `limit`: @IsOptional(), @IsInt(), @Min(1), @Max(100), @Type(() => Number)

### ReorderCategoriesDto

```typescript
interface ReorderCategoriesDto {
  items: ReorderItemDto[]
}

interface ReorderItemDto {
  id: string                    // Category UUID
  sortOrder: number             // New sort order value
}
```

**Validation Rules**:
- `items`: @IsArray(), @ValidateNested({ each: true })
- `ReorderItemDto.id`: @IsUUID()
- `ReorderItemDto.sortOrder`: @IsInt(), @Min(0)

### ApiResponse Generic Type

```typescript
interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data?: T
}

interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
```

## Error Handling

### Error Scenario 1: Category Not Found

**Condition**: Admin or public endpoint requests category by ID or slug that doesn't exist
**Response**: 
- HTTP 404 Not Found
- Message: `"Category {id/slug} not found"`
**Recovery**: Return error to client, log if appropriate

### Error Scenario 2: Slug Uniqueness Violation

**Condition**: Admin creates/updates category with slug that already exists
**Response**: 
- HTTP 409 Conflict
- Message: `"Category with slug '{slug}' already exists"`
**Recovery**: Client must provide different slug or modify name

### Error Scenario 3: Invalid Parent Reference

**Condition**: Admin creates category with parentId that doesn't exist
**Response**: 
- HTTP 400 Bad Request
- Message: `"Parent category '{parentId}' not found"`
**Recovery**: Client must provide valid parent ID or omit parentId

### Error Scenario 4: Circular Parent Reference

**Condition**: Admin updates category to set parent as its own descendant
**Response**: 
- HTTP 400 Bad Request
- Message: `"Circular reference detected: category cannot be its own ancestor"`
**Recovery**: Client must select different parent

### Error Scenario 5: Archive with Active Dependencies

**Condition**: Admin attempts to archive category that has active products/services/jobs/tenders
**Response**: 
- HTTP 409 Conflict
- Message: `"Cannot archive category: {count} active {entities} depend on it"`
**Recovery**: Client must archive/delete dependent entities first, or force-archive with query parameter

### Error Scenario 6: Unauthorized Access

**Condition**: Non-admin user attempts to access admin endpoints
**Response**: 
- HTTP 403 Forbidden
- Message: `"Forbidden resource"`
**Recovery**: User must authenticate with admin or staff role

### Error Scenario 7: Invalid Authentication

**Condition**: Admin endpoint called without valid JWT token
**Response**: 
- HTTP 401 Unauthorized
- Message: `"Unauthorized"`
**Recovery**: Client must provide valid JWT token in Authorization header

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Active Filter Completeness

*For any* dataset of categories with mixed isActive values, retrieving categories via the public API should return only categories where isActive=true.

**Validates: Requirements 1.1, 6.5**

### Property 2: Type Filter Accuracy

*For any* valid category type (product, service, job, tender, course) and any dataset of categories, filtering by that type should return only categories matching exactly that type.

**Validates: Requirements 1.2, 11.5**

### Property 3: Hierarchical Data Completeness

*For any* category with children, retrieving that category by slug should include all child category records in the response.

**Validates: Requirements 1.3, 2.1, 2.2, 2.3**

### Property 4: Pagination Consistency

*For any* dataset of categories and any valid page/limit combination, the total count should remain constant across all pages, and the union of all pages should equal the complete dataset.

**Validates: Requirements 1.4, 11.1, 11.7**

### Property 5: Search Result Accuracy

*For any* search term, all returned categories should have that term appearing in either the name or description field (case-insensitive).

**Validates: Requirements 1.5, 11.4**

### Property 6: Slug Generation Idempotence

*For any* category name string, auto-generating a slug should produce a deterministic result that is lowercase, uses hyphens instead of spaces, and contains only alphanumeric characters and hyphens.

**Validates: Requirements 3.3, 5.1, 5.2, 5.3**

### Property 7: Circular Reference Prevention

*For any* category hierarchy, attempting to set a category's parent to one of its own descendants should be rejected with a validation error.

**Validates: Requirements 2.5, 4.5**

### Property 8: Parent Validation

*For any* non-existent parent UUID, attempting to create or update a category with that parentId should be rejected with a validation error.

**Validates: Requirements 3.5**

### Property 9: Audit Trail Completeness

*For any* category mutation operation (create, update, archive, delete, reorder), exactly one audit log entry should be created with the correct action type and actor ID.

**Validates: Requirements 3.6, 4.6, 6.4, 7.4, 8.4, 13.1, 13.2, 13.3, 13.4, 13.5**

### Property 10: Default Value Application

*For any* category creation request that omits isActive or sortOrder fields, the created category should have isActive=true and sortOrder=0.

**Validates: Requirements 3.7**

### Property 11: Partial Update Isolation

*For any* category and any subset of updateable fields, updating only those fields should change only the specified fields while leaving all other fields unchanged.

**Validates: Requirements 4.2**

### Property 12: Slug Validation Rules

*For any* slug string, validation should accept only strings containing lowercase letters, numbers, and hyphens, and should reject all other strings.

**Validates: Requirements 5.5, 10.7**

### Property 13: Archive State Transition

*For any* category, archiving it should set isActive=false while retaining the record in the database.

**Validates: Requirements 6.1, 6.2**

### Property 14: Hard Delete Permanence

*For any* category without dependencies, hard deleting it should permanently remove the record from the database such that subsequent queries cannot retrieve it.

**Validates: Requirements 7.2**

### Property 15: Sort Order Preservation

*For any* set of categories, retrieving them should return results ordered by sortOrder ascending, then createdAt descending.

**Validates: Requirements 8.3**

### Property 16: Type Validation Enforcement

*For any* category creation or update request with a type value not in the set {product, service, job, tender, course}, the request should be rejected with a validation error.

**Validates: Requirements 9.1, 9.2, 9.3**

### Property 17: Pagination Metadata Accuracy

*For any* query with page and limit parameters, the response metadata (total, page, limit, totalPages) should satisfy the mathematical relationship: totalPages = ceil(total / limit).

**Validates: Requirements 11.7**

### Property 18: Default Pagination Values

*For any* query without explicit page or limit parameters, the response should use page=1 and limit=10 as defaults.

**Validates: Requirements 11.2**

### Property 19: DTO Validation Enforcement

*For any* CreateCategoryDto with name length < 2 or > 100 characters, the validation should reject the request with HTTP 400 Bad Request.

**Validates: Requirements 10.6**

## Testing Strategy

### Unit Testing Approach

**Categories Service Tests**:
- Mock repository and audit service dependencies
- Test business logic in isolation
- Verify audit logging is triggered for mutations
- Test slug generation from name
- Test error handling for invalid inputs

**Categories Repository Tests**:
- Use in-memory database or test database
- Test CRUD operations with real Prisma client
- Verify query filtering, pagination, sorting
- Test hierarchical queries (parent-child relations)
- Test transactional operations (reorder)

**Categories Controller Tests**:
- Mock service dependency
- Test route handlers and parameter binding
- Verify guard application (JwtAuthGuard, RolesGuard)
- Test DTO validation errors
- Test response structure

**Key Test Cases**:
- Create category with auto-generated slug
- Create category with explicit slug
- Update category with partial data
- Archive category (soft delete)
- Delete category (hard delete)
- Reorder multiple categories in one transaction
- Filter categories by type, parent, active status
- Paginate category results
- Retrieve category with children
- Handle duplicate slug error
- Handle invalid parent ID error

### Property-Based Testing Approach

Property-based testing will validate universal properties that should hold across all inputs.

**Property Test Library**: fast-check (for TypeScript/NestJS)

**Key Properties to Test**:
1. **Slug generation idempotence**: For any name string, generating slug twice should produce same result
2. **Pagination consistency**: For any valid page and limit, total count should remain constant across pages
3. **Parent-child relationship integrity**: For any category with children, all children should reference correct parent ID
4. **Sort order preservation**: After reordering, retrieving categories should reflect new sort order
5. **Archive cascading**: Archiving category should mark it as inactive and unpublished
6. **Query filter composition**: Combining multiple filters (type, parent, active) should return intersection of results

### Integration Testing Approach

**Database Integration Tests**:
- Test against real PostgreSQL database (test container)
- Verify Prisma migrations apply correctly
- Test category CRUD with real database constraints
- Test foreign key relationships with products, services, jobs, tenders

**API Integration Tests**:
- Test full HTTP request/response cycle
- Verify authentication and authorization flow
- Test public vs admin endpoint access control
- Test audit log creation for admin actions

**End-to-End Tests**:
- Create category, assign to product, retrieve via public API
- Create parent category, create child, verify hierarchy
- Archive category, verify it's hidden from public API
- Reorder categories, verify new order persists

## Performance Considerations

**Query Optimization**:
- Index on `slug` (unique index already defined in schema)
- Index on `type` for type-based filtering
- Index on `parentId` for hierarchical queries
- Composite index on `(isActive, sortOrder, createdAt)` for common queries

**Pagination**:
- Default limit of 10, max limit of 100 to prevent large result sets
- Use cursor-based pagination for very large datasets (future enhancement)

**Caching Strategy** (Future Enhancement):
- Cache public category lists by type for 5 minutes
- Invalidate cache on category mutations
- Use Redis for distributed caching

**Database Connection Pooling**:
- Leverage Prisma connection pooling (configured in database.config.ts)
- Monitor connection pool metrics in production

## Security Considerations

**Authentication**:
- All admin endpoints protected by JwtAuthGuard
- JWT tokens verified against secret key
- Token expiration enforced

**Authorization**:
- Role-based access control via RolesGuard
- Only admin and staff roles can mutate categories
- Public endpoints accessible without authentication

**Input Validation**:
- All DTOs validated using class-validator decorators
- SQL injection prevented by Prisma parameterized queries
- XSS prevention via input sanitization (trim, escape)

**Audit Logging**:
- All administrative actions logged with actor ID
- Logs stored securely in audit_logs table
- Logs include IP address and timestamp for forensics

**Rate Limiting** (Future Enhancement):
- Apply rate limiting to public endpoints
- Stricter limits for admin endpoints
- Use Redis-backed rate limiter

**Data Privacy**:
- No sensitive data in category model
- Audit logs accessible only to super admins
- GDPR compliance: support for data export/deletion

## Dependencies

**External Dependencies**:
- `@nestjs/common`: NestJS core framework
- `@nestjs/mapped-types`: DTO transformation utilities
- `@prisma/client`: Database ORM client
- `class-validator`: DTO validation decorators
- `class-transformer`: DTO transformation utilities

**Internal Dependencies**:
- `DatabaseService`: Prisma client wrapper
- `AuditLogsService`: Audit logging service
- `JwtAuthGuard`: JWT authentication guard
- `RolesGuard`: Role-based authorization guard
- `CurrentUser` decorator: Extract user from JWT token
- `Roles` decorator: Specify required roles for endpoints

**Prisma Schema**:
- Existing `Category` model (already defined in schema.prisma)
- Relations to `Product`, `ServiceOffering`, `Job`, `Tender` models
- No schema changes required (model already exists)

**Module Registration**:
- Register `CategoriesModule` in `app.module.ts`
- Import `DatabaseModule` for Prisma access
- Import `AuditLogsModule` for audit logging

---

## Next Steps

After design approval:
1. Generate requirements document from this design
2. Map correctness properties to requirements
3. Create implementation task list
4. Execute tasks incrementally with checkpoint validations
