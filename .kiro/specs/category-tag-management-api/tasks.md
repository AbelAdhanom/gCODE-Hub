# Implementation Plan: Category/Tag Management API

## Overview

This plan implements a complete category management system for gCODE-Hub, including public browsing endpoints and administrative management endpoints with full audit logging. The implementation follows NestJS best practices with repository-service-controller layering, DTO validation, JWT authentication, and role-based authorization.

## Tasks

- [x] 1. Set up module structure and DTOs
  - Create categories module, controller, service, and repository files
  - Define all DTOs: CreateCategoryDto, UpdateCategoryDto, QueryCategoriesDto, ReorderCategoriesDto
  - Configure DTO validation decorators (class-validator)
  - Set up module imports (DatabaseModule, AuditLogsModule)
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 16.1, 16.2, 16.3_

- [x] 2. Implement Categories Repository
  - [x] 2.1 Implement basic CRUD operations
    - Create methods: create, findAll, findById, findBySlug, update, archive, delete
    - Implement Prisma query building with filtering (type, parentId, isActive, isArchived)
    - Add pagination support with page, limit, total count calculation
    - Add full-text search on name and description fields
    - _Requirements: 1.1, 1.2, 1.4, 1.5, 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 15.1, 15.2, 15.4_
  
  - [x] 2.2 Write property test for pagination consistency
    - **Property 4: Pagination Consistency**
    - **Validates: Requirements 1.4, 11.1, 11.7**
  
  - [x] 2.3 Write property test for type filtering
    - **Property 2: Type Filter Accuracy**
    - **Validates: Requirements 1.2, 11.5**
  
  - [x] 2.4 Implement hierarchical queries
    - Create findBySlugWithChildren method that includes parent and children relations
    - Add method to find all children for a given parentId
    - _Requirements: 1.3, 2.1, 2.2, 2.3_
  
  - [x] 2.5 Write property test for hierarchical data completeness
    - **Property 3: Hierarchical Data Completeness**
    - **Validates: Requirements 1.3, 2.1, 2.2, 2.3**
  
  - [x] 2.6 Implement reorder and dependency checking
    - Create reorder method with transaction support for batch updates
    - Implement countDependentEntities method (count products, services, jobs, tenders)
    - Add sort order query logic (sortOrder ASC, createdAt DESC)
    - _Requirements: 8.2, 8.3, 15.3_
  
  - [x] 2.7 Write property test for sort order preservation
    - **Property 15: Sort Order Preservation**
    - **Validates: Requirements 8.3**

- [x] 3. Implement Categories Service business logic
  - [x] 3.1 Implement slug generation and validation
    - Create generateSlug method (lowercase, spaces to hyphens, remove special chars)
    - Validate slug uniqueness by checking repository
    - Validate slug format (lowercase, alphanumeric, hyphens only)
    - _Requirements: 3.3, 5.1, 5.2, 5.3, 5.4, 5.5_
  
  - [x] 3.2 Write property test for slug generation idempotence
    - **Property 6: Slug Generation Idempotence**
    - **Validates: Requirements 3.3, 5.1, 5.2, 5.3**
  
  - [x] 3.3 Write property test for slug validation rules
    - **Property 12: Slug Validation Rules**
    - **Validates: Requirements 5.5, 10.7**
  
  - [x] 3.4 Implement parent validation and circular reference prevention
    - Validate parent exists before creating/updating category
    - Implement detectCircularReference method (traverse parent chain)
    - Validate maximum nesting depth (3 levels)
    - _Requirements: 2.4, 2.5, 3.5, 4.5_
  
  - [x] 3.5 Write property test for circular reference prevention
    - **Property 7: Circular Reference Prevention**
    - **Validates: Requirements 2.5, 4.5**
  
  - [x] 3.6 Write property test for parent validation
    - **Property 8: Parent Validation**
    - **Validates: Requirements 3.5**

- [x] 4. Checkpoint - Ensure core validation logic works
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement Categories Service CRUD operations
  - [x] 5.1 Implement create method
    - Accept CreateCategoryDto and actorId
    - Generate slug if not provided, validate if provided
    - Validate parent exists if parentId provided
    - Set defaults (isActive=true, sortOrder=0)
    - Call repository.create, wrap in try-catch for uniqueness errors
    - Call auditLogsService.record with action='create'
    - Return ApiResponse with created category
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_
  
  - [x] 5.2 Write property test for default value application
    - **Property 10: Default Value Application**
    - **Validates: Requirements 3.7**
  
  - [x] 5.3 Write property test for audit trail on create
    - **Property 9: Audit Trail Completeness (create)**
    - **Validates: Requirements 3.6, 13.1**
  
  - [x] 5.4 Implement update method
    - Accept id, UpdateCategoryDto, and actorId
    - Fetch existing category, throw NotFoundException if not found
    - Validate slug uniqueness if slug is being changed
    - Validate parentId if being changed (exists, no circular ref)
    - Reject type change if category has dependent entities
    - Call repository.update
    - Call auditLogsService.record with action='update' and changed fields
    - Return ApiResponse with updated category
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_
  
  - [x] 5.5 Write property test for partial update isolation
    - **Property 11: Partial Update Isolation**
    - **Validates: Requirements 4.2**
  
  - [x] 5.6 Write property test for audit trail on update
    - **Property 9: Audit Trail Completeness (update)**
    - **Validates: Requirements 4.6, 13.2**
  
  - [x] 5.7 Implement archive method (soft delete)
    - Accept id and actorId
    - Fetch existing category, throw NotFoundException if not found
    - Check for dependent entities, throw ConflictException if found
    - Call repository.archive (sets isActive=false)
    - Call auditLogsService.record with action='archive'
    - Return ApiResponse with archived category
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 5.8 Write property test for archive state transition
    - **Property 13: Archive State Transition**
    - **Validates: Requirements 6.1, 6.2**
  
  - [x] 5.9 Implement delete method (hard delete)
    - Accept id and actorId
    - Fetch existing category, throw NotFoundException if not found
    - Check for dependent entities, throw ConflictException if found
    - Call repository.delete
    - Call auditLogsService.record with action='delete'
    - Return ApiResponse with success message
    - _Requirements: 7.1, 7.2, 7.3, 7.4_
  
  - [x] 5.10 Write property test for hard delete permanence
    - **Property 14: Hard Delete Permanence**
    - **Validates: Requirements 7.2**
  
  - [x] 5.11 Implement reorder method
    - Accept ReorderCategoriesDto and actorId
    - Validate all category IDs exist
    - Call repository.reorder with transaction support
    - Call auditLogsService.record with action='reorder'
    - Return ApiResponse with success message
    - _Requirements: 8.1, 8.2, 8.4_

- [x] 6. Implement public query methods in Categories Service
  - [x] 6.1 Implement getPublished method
    - Accept QueryCategoriesDto
    - Force isActive=true filter
    - Call repository.findAll with filters
    - Return paginated results
    - _Requirements: 1.1, 1.2, 1.4, 1.5_
  
  - [x] 6.2 Write property test for active filter completeness
    - **Property 1: Active Filter Completeness**
    - **Validates: Requirements 1.1, 6.5**
  
  - [x] 6.3 Implement getBySlug method
    - Accept slug string
    - Call repository.findBySlugWithChildren
    - Throw NotFoundException if not found
    - Return category with parent and children
    - _Requirements: 1.3_
  
  - [x] 6.4 Implement getByType method
    - Accept type string and QueryCategoriesDto
    - Validate type is in enum
    - Call repository.findByType with filters
    - Return paginated results
    - _Requirements: 1.2, 9.1, 9.2_
  
  - [x] 6.5 Write property test for type validation enforcement
    - **Property 16: Type Validation Enforcement**
    - **Validates: Requirements 9.1, 9.2, 9.3**

- [x] 7. Implement admin query methods in Categories Service
  - [x] 7.1 Implement findAll (admin version)
    - Accept QueryCategoriesDto (allow isArchived filter)
    - Call repository.findAll without forcing isActive=true
    - Return paginated results
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_
  
  - [x] 7.2 Write property test for pagination metadata accuracy
    - **Property 17: Pagination Metadata Accuracy**
    - **Validates: Requirements 11.7**
  
  - [x] 7.3 Write property test for default pagination values
    - **Property 18: Default Pagination Values**
    - **Validates: Requirements 11.2**
  
  - [x] 7.4 Implement findById method
    - Accept id string
    - Call repository.findById with parent and children relations
    - Throw NotFoundException if not found
    - Return category
    - _Requirements: none specific, supporting method_

- [x] 8. Checkpoint - Ensure service layer is complete
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement Public Categories Controller
  - [x] 9.1 Create PublicCategoriesController with public routes
    - Add @Controller('api/v1/public/categories') decorator
    - No guards applied (public access)
    - _Requirements: 1.6, 12.5_
  
  - [x] 9.2 Implement GET /api/v1/public/categories endpoint
    - Accept QueryCategoriesDto query parameters
    - Call categoriesService.getPublished
    - Return paginated response
    - _Requirements: 1.1, 1.2, 1.4, 1.5_
  
  - [x] 9.3 Implement GET /api/v1/public/categories/:slug endpoint
    - Accept slug path parameter
    - Call categoriesService.getBySlug
    - Return category with children
    - Handle NotFoundException → HTTP 404
    - _Requirements: 1.3, 14.2_
  
  - [x] 9.4 Implement GET /api/v1/public/categories/type/:type endpoint
    - Accept type path parameter
    - Accept QueryCategoriesDto query parameters
    - Call categoriesService.getByType
    - Return paginated response
    - Handle validation errors → HTTP 400
    - _Requirements: 1.2, 9.1, 9.2, 9.3_

- [x] 10. Implement Admin Categories Controller
  - [x] 10.1 Create AdminCategoriesController with admin routes
    - Add @Controller('api/v1/admin/categories') decorator
    - Apply @UseGuards(JwtAuthGuard, RolesGuard)
    - Apply @Roles(RoleName.admin, RoleName.staff)
    - Inject CategoriesService
    - _Requirements: 3.1, 3.2, 4.1, 7.1, 12.1, 12.2, 12.3, 12.4, 16.4, 16.5_
  
  - [x] 10.2 Implement GET /api/v1/admin/categories endpoint
    - Accept QueryCategoriesDto query parameters
    - Call categoriesService.findAll
    - Return paginated response
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_
  
  - [x] 10.3 Implement GET /api/v1/admin/categories/:id endpoint
    - Accept id path parameter (UUID)
    - Call categoriesService.findById
    - Return category
    - Handle NotFoundException → HTTP 404
    - _Requirements: 14.1_
  
  - [x] 10.4 Implement POST /api/v1/admin/categories endpoint
    - Accept CreateCategoryDto body
    - Use @CurrentUser() decorator to extract actor
    - Call categoriesService.create(dto, actor.id)
    - Return HTTP 201 with created category
    - Handle validation errors → HTTP 400
    - Handle slug conflict → HTTP 409
    - Handle invalid parent → HTTP 400
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 10.1, 10.6, 10.7, 10.8, 14.3, 14.4_
  
  - [x] 10.5 Implement PATCH /api/v1/admin/categories/:id endpoint
    - Accept id path parameter (UUID)
    - Accept UpdateCategoryDto body
    - Use @CurrentUser() decorator to extract actor
    - Call categoriesService.update(id, dto, actor.id)
    - Return HTTP 200 with updated category
    - Handle validation errors → HTTP 400
    - Handle not found → HTTP 404
    - Handle slug conflict → HTTP 409
    - Handle circular reference → HTTP 400
    - Handle type change with dependencies → HTTP 409
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 10.2, 14.1, 14.3, 14.4, 14.5_
  
  - [x] 10.6 Implement PATCH /api/v1/admin/categories/:id/archive endpoint
    - Accept id path parameter (UUID)
    - Use @CurrentUser() decorator to extract actor
    - Call categoriesService.archive(id, actor.id)
    - Return HTTP 200 with archived category
    - Handle not found → HTTP 404
    - Handle dependencies → HTTP 409
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 14.1, 14.6_
  
  - [x] 10.7 Implement DELETE /api/v1/admin/categories/:id endpoint
    - Accept id path parameter (UUID)
    - Use @CurrentUser() decorator to extract actor
    - Call categoriesService.delete(id, actor.id)
    - Return HTTP 204 or HTTP 200 with success message
    - Handle not found → HTTP 404
    - Handle dependencies → HTTP 409
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 14.1, 14.6_
  
  - [x] 10.8 Implement PATCH /api/v1/admin/categories/reorder endpoint
    - Accept ReorderCategoriesDto body
    - Use @CurrentUser() decorator to extract actor
    - Call categoriesService.reorder(dto, actor.id)
    - Return HTTP 200 with success message
    - Handle validation errors → HTTP 400
    - _Requirements: 8.1, 8.2, 8.4_

- [x] 11. Configure module registration and exports
  - [x] 11.1 Create CategoriesModule
    - Register CategoriesRepository, CategoriesService, PublicCategoriesController, AdminCategoriesController
    - Import DatabaseModule for Prisma access
    - Import AuditLogsModule for audit logging
    - Export CategoriesService for potential use by other modules
    - _Requirements: 16.1, 16.2, 16.3_
  
  - [x] 11.2 Register CategoriesModule in AppModule
    - Add CategoriesModule to imports array in app.module.ts
    - _Requirements: 16.1_

- [x] 12. Write integration tests for authentication and authorization
  - Test admin endpoints without JWT token → HTTP 401
  - Test admin endpoints with invalid JWT token → HTTP 401
  - Test admin endpoints with user role (not admin/staff) → HTTP 403
  - Test admin endpoints with valid admin credentials → Success
  - Test public endpoints without authentication → Success
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [x] 13. Write integration tests for error scenarios
  - Test creating category with duplicate slug → HTTP 409
  - Test updating category with invalid parent → HTTP 400
  - Test archiving category with active products → HTTP 409
  - Test deleting category with dependencies → HTTP 409
  - Test retrieving non-existent category → HTTP 404
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7_

- [x] 14. Write property test for DTO validation
  - **Property 19: DTO Validation Enforcement**
  - **Validates: Requirements 10.6**
  - Test name length < 2 → rejection
  - Test name length > 100 → rejection
  - Test slug format with uppercase → rejection
  - Test slug format with spaces → rejection
  - Test invalid UUID for parentId → rejection

- [x] 15. Write property test for search result accuracy
  - **Property 5: Search Result Accuracy**
  - **Validates: Requirements 1.5, 11.4**

- [x] 16. Final checkpoint - Integration and end-to-end verification
  - Run full test suite (unit + property + integration)
  - Test complete workflow: create category → assign to product → retrieve via public API
  - Test hierarchy workflow: create parent → create children → retrieve hierarchy
  - Test archive workflow: archive category → verify hidden from public API
  - Test reorder workflow: reorder categories → verify new order persists
  - Verify all audit logs are created correctly
  - Ensure all tests pass, ask the user if questions arise.

## Task Dependency Graph

```
1 (DTOs & Module) → 2 (Repository) → 3 (Service Logic) → 4 (Checkpoint)
                                   ↓
                    5 (Service CRUD) → 6 (Public Query) → 7 (Admin Query) → 8 (Checkpoint)
                                                        ↓
                                          9 (Public Controller) → 10 (Admin Controller) → 11 (Module Registration)
                                                                                        ↓
                                                          12 (Auth/Authz Tests) → 13 (Error Tests)
                                                                                ↓
                                                                 14 (DTO Validation) → 15 (Search Accuracy) → 16 (Final Checkpoint)
```

All property-based tests (marked with Property #) run alongside their corresponding implementation tasks.

## Notes

- Tasks marked with `*` are optional testing tasks for comprehensive coverage
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at logical breakpoints
- Property tests validate universal correctness properties across all inputs
- Integration tests validate auth/authz and error handling with real infrastructure
- The design uses TypeScript with NestJS, so all implementations will use TypeScript syntax
- Prisma ORM is used for database operations with existing Category schema
- Audit logging is handled by existing AuditLogsService
- Authentication and authorization use existing JWT and Roles guards
