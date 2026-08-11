# Requirements Document: Category/Tag Management API

## Introduction

The Category/Tag Management API provides a comprehensive taxonomy management system for the gCODE-Hub platform. It enables administrators to create, manage, and organize hierarchical categories for Products, Service Offerings, Jobs, Tenders, and Courses. The system supports both public-facing category browsing and administrative category management with full audit logging.

## Glossary

- **Category**: An organizational structure used to classify and group content items (products, services, jobs, tenders, courses)
- **Slug**: A URL-friendly string identifier derived from the category name
- **Hierarchy**: Parent-child relationships between categories, supporting up to 3 levels of nesting
- **Soft Delete**: Archiving a category by setting isActive=false without removing it from the database
- **Hard Delete**: Permanently removing a category record from the database
- **Actor**: The authenticated user (admin or staff) performing an administrative action
- **Public_API**: Unauthenticated endpoints accessible to all users
- **Admin_API**: Authenticated endpoints restricted to admin and staff roles
- **Categories_Service**: Business logic layer for category operations
- **Categories_Repository**: Data access layer encapsulating database operations
- **Audit_Logs_Service**: Service for recording administrative actions
- **JWT_Guard**: Authentication guard verifying JWT tokens
- **Roles_Guard**: Authorization guard checking user roles
- **Prisma**: ORM (Object-Relational Mapping) client for database operations
- **DTO**: Data Transfer Object for request/response validation

## Requirements

### Requirement 1: Public Category Retrieval

**User Story:** As a public user, I want to browse active categories, so that I can explore and filter content by category.

#### Acceptance Criteria

1. WHEN a user requests all categories, THE Public_API SHALL return only categories where isActive=true
2. WHEN a user filters by type, THE Public_API SHALL return only categories matching that type
3. WHEN a user requests a category by slug, THE Public_API SHALL return the category with its children
4. THE Public_API SHALL support pagination with configurable page and limit parameters
5. THE Public_API SHALL support full-text search on name and description fields
6. THE Public_API SHALL NOT require authentication for category retrieval

### Requirement 2: Category Hierarchy Navigation

**User Story:** As a user, I want to navigate category hierarchies, so that I can browse nested category structures.

#### Acceptance Criteria

1. WHEN a user requests a category by slug, THE Categories_Service SHALL include the parent category reference
2. WHEN a user requests a category by slug, THE Categories_Service SHALL include all child categories
3. WHERE a category has a parentId, THE Categories_Service SHALL resolve the parent relationship
4. THE Categories_Service SHALL support up to 3 levels of category nesting
5. THE Categories_Service SHALL prevent circular references in parent-child relationships

### Requirement 3: Admin Category Creation

**User Story:** As an administrator, I want to create new categories, so that I can organize platform content.

#### Acceptance Criteria

1. WHEN an admin creates a category, THE Admin_API SHALL require JWT authentication
2. WHEN an admin creates a category, THE Admin_API SHALL verify the user has admin or staff role
3. WHEN an admin provides a name without a slug, THE Categories_Service SHALL auto-generate a slug from the name
4. WHEN an admin provides an explicit slug, THE Categories_Service SHALL validate slug uniqueness
5. WHEN an admin provides a parentId, THE Categories_Service SHALL validate the parent category exists
6. WHEN a category is created, THE Categories_Service SHALL record an audit log entry
7. THE Categories_Service SHALL set default values for isActive=true and sortOrder=0 if not provided

### Requirement 4: Admin Category Updates

**User Story:** As an administrator, I want to update existing categories, so that I can maintain accurate category information.

#### Acceptance Criteria

1. WHEN an admin updates a category, THE Admin_API SHALL require JWT authentication and authorization
2. WHEN an admin updates a category, THE Categories_Service SHALL allow partial updates
3. IF a category type is changed AND the category has dependent entities, THEN THE Categories_Service SHALL reject the update
4. WHEN an admin updates a slug, THE Categories_Service SHALL validate the new slug is unique
5. WHEN an admin updates a parentId, THE Categories_Service SHALL validate no circular references are created
6. WHEN a category is updated, THE Categories_Service SHALL record an audit log entry with changed fields

### Requirement 5: Category Slug Management

**User Story:** As a developer, I want slugs to be automatically generated and validated, so that categories have consistent URL-friendly identifiers.

#### Acceptance Criteria

1. WHEN a slug is auto-generated from a name, THE Categories_Service SHALL convert to lowercase
2. WHEN a slug is auto-generated from a name, THE Categories_Service SHALL replace spaces with hyphens
3. WHEN a slug is auto-generated from a name, THE Categories_Service SHALL remove special characters
4. WHEN a slug is provided explicitly, THE Categories_Repository SHALL enforce uniqueness constraints
5. THE Categories_Repository SHALL validate slugs contain only lowercase letters, numbers, and hyphens

### Requirement 6: Category Soft Deletion (Archive)

**User Story:** As an administrator, I want to archive categories, so that I can hide them from public view without losing data.

#### Acceptance Criteria

1. WHEN an admin archives a category, THE Categories_Service SHALL set isActive=false
2. WHEN an admin archives a category, THE Categories_Repository SHALL retain the record in the database
3. IF a category has active dependent entities, THEN THE Categories_Service SHALL reject the archive operation
4. WHEN a category is archived, THE Categories_Service SHALL record an audit log entry
5. WHEN the Public_API retrieves categories, archived categories SHALL NOT be included in results

### Requirement 7: Category Hard Deletion

**User Story:** As an administrator, I want to permanently delete categories, so that I can remove obsolete or incorrect categories.

#### Acceptance Criteria

1. WHEN an admin deletes a category, THE Admin_API SHALL require JWT authentication and authorization
2. WHEN an admin deletes a category, THE Categories_Repository SHALL permanently remove the record
3. IF a category has any dependent entities, THEN THE Categories_Service SHALL reject the deletion
4. WHEN a category is deleted, THE Categories_Service SHALL record an audit log entry

### Requirement 8: Category Reordering

**User Story:** As an administrator, I want to reorder categories, so that I can control their display sequence.

#### Acceptance Criteria

1. WHEN an admin reorders categories, THE Admin_API SHALL accept an array of id and sortOrder pairs
2. WHEN an admin reorders categories, THE Categories_Repository SHALL update all specified categories in a single transaction
3. WHEN categories are retrieved, THE Categories_Repository SHALL order by sortOrder ascending, then createdAt descending
4. WHEN categories are reordered, THE Categories_Service SHALL record an audit log entry

### Requirement 9: Category Type Validation

**User Story:** As a system, I want to enforce valid category types, so that categories are properly classified.

#### Acceptance Criteria

1. WHEN a category is created or updated, THE Categories_Service SHALL validate the type field
2. THE Categories_Service SHALL accept only these types: 'product', 'service', 'job', 'tender', 'course'
3. IF an invalid type is provided, THEN THE Admin_API SHALL return HTTP 400 Bad Request

### Requirement 10: DTO Validation

**User Story:** As a developer, I want all inputs validated, so that invalid data is rejected early.

#### Acceptance Criteria

1. WHEN a create request is received, THE Admin_API SHALL validate the CreateCategoryDto
2. WHEN an update request is received, THE Admin_API SHALL validate the UpdateCategoryDto
3. WHEN a query request is received, THE Public_API SHALL validate the QueryCategoriesDto
4. IF validation fails, THEN THE API SHALL return HTTP 400 Bad Request with error details
5. THE Admin_API SHALL trim whitespace from string fields
6. THE Admin_API SHALL validate name length between 2 and 100 characters
7. THE Admin_API SHALL validate slug length between 2 and 100 characters
8. THE Admin_API SHALL validate parentId is a valid UUID format

### Requirement 11: Pagination and Filtering

**User Story:** As a user, I want to paginate and filter category results, so that I can efficiently browse large category lists.

#### Acceptance Criteria

1. WHEN pagination parameters are provided, THE Categories_Repository SHALL apply page and limit values
2. THE Categories_Repository SHALL default to page=1 and limit=10 if not specified
3. THE Categories_Repository SHALL enforce a maximum limit of 100 items per page
4. WHEN a search term is provided, THE Categories_Repository SHALL filter by name or description
5. WHEN type filter is provided, THE Categories_Repository SHALL filter by category type
6. WHEN parentId filter is provided, THE Categories_Repository SHALL filter by parent category
7. THE Categories_Repository SHALL return total count, current page, and total pages in response

### Requirement 12: Authentication and Authorization

**User Story:** As a system administrator, I want admin endpoints protected, so that only authorized users can modify categories.

#### Acceptance Criteria

1. WHEN an admin endpoint is called without a JWT token, THE JWT_Guard SHALL return HTTP 401 Unauthorized
2. WHEN an admin endpoint is called with an invalid JWT token, THE JWT_Guard SHALL return HTTP 401 Unauthorized
3. WHEN an admin endpoint is called by a user without admin or staff role, THE Roles_Guard SHALL return HTTP 403 Forbidden
4. WHEN an admin endpoint is called with valid credentials and role, THE Admin_API SHALL process the request
5. THE Public_API SHALL NOT apply authentication or authorization guards

### Requirement 13: Audit Logging

**User Story:** As a compliance officer, I want all category mutations logged, so that I can track administrative actions.

#### Acceptance Criteria

1. WHEN a category is created, THE Categories_Service SHALL call Audit_Logs_Service to record the action
2. WHEN a category is updated, THE Categories_Service SHALL call Audit_Logs_Service with changed fields
3. WHEN a category is archived, THE Categories_Service SHALL call Audit_Logs_Service to record the action
4. WHEN a category is deleted, THE Categories_Service SHALL call Audit_Logs_Service to record the action
5. WHEN categories are reordered, THE Categories_Service SHALL call Audit_Logs_Service to record the action
6. THE Audit_Logs_Service SHALL record actorId, action type, entity type, entity ID, and timestamp

### Requirement 14: Error Handling

**User Story:** As a developer, I want meaningful error responses, so that I can debug and handle errors appropriately.

#### Acceptance Criteria

1. WHEN a category is not found by ID, THE Categories_Service SHALL throw an exception resulting in HTTP 404 Not Found
2. WHEN a category is not found by slug, THE Categories_Service SHALL throw an exception resulting in HTTP 404 Not Found
3. WHEN a slug uniqueness constraint is violated, THE Categories_Repository SHALL throw an exception resulting in HTTP 409 Conflict
4. WHEN an invalid parent ID is provided, THE Categories_Service SHALL throw an exception resulting in HTTP 400 Bad Request
5. WHEN a circular reference is detected, THE Categories_Service SHALL throw an exception resulting in HTTP 400 Bad Request
6. WHEN archiving a category with dependencies, THE Categories_Service SHALL throw an exception resulting in HTTP 409 Conflict
7. THE Admin_API SHALL return error responses with descriptive messages

### Requirement 15: Database Query Optimization

**User Story:** As a platform operator, I want category queries optimized, so that the API performs efficiently at scale.

#### Acceptance Criteria

1. THE Categories_Repository SHALL use indexed fields for filtering operations
2. THE Categories_Repository SHALL include parent and children relations only when explicitly needed
3. WHEN reordering categories, THE Categories_Repository SHALL execute updates in a single database transaction
4. THE Categories_Repository SHALL use Prisma parameterized queries to prevent SQL injection

### Requirement 16: Module Integration

**User Story:** As a developer, I want the categories module properly integrated, so that it works seamlessly with existing infrastructure.

#### Acceptance Criteria

1. THE Categories_Module SHALL be registered in the application module
2. THE Categories_Module SHALL import Database_Module for Prisma access
3. THE Categories_Module SHALL import Audit_Logs_Module for audit logging
4. THE Categories_Controller SHALL use CurrentUser decorator to extract actor ID from JWT
5. THE Categories_Controller SHALL use Roles decorator to specify required roles

