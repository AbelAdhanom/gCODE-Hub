# Tasks: Bulk Import Feature Integration

## Phase 1: Frontend - Button Integration

### 1.1 Add Bulk Import Button to AdminVacancyListPage
- [ ] Open `admin/src/pages/admin/AdminVacancyListPage.jsx`
- [ ] Add `useState(false)` for `showBulkImport` state
- [ ] Create `handleBulkImport()` async function that calls `bulkImportService.importVacancies()`
- [ ] On success, call `loadVacancies()` to refresh the list
- [ ] Add button to PageHeader alongside "Create Vacancy" button:
  ```jsx
  <button className="btn btn-primary btn-sm" onClick={() => setShowBulkImport(true)}>
    📤 Bulk Import
  </button>
  ```
- [ ] Import BulkImportModal component at top of file
- [ ] Add `<BulkImportModal>` component at end of JSX with props: isOpen, onClose, title="Bulk Import Vacancies", itemType="vacancy", onImport={handleBulkImport}
- [ ] Test: Click button opens modal, close button closes modal, import button triggers import function

### 1.2 Add Bulk Import Button to AdminProductListPage
- [ ] Open `admin/src/pages/admin/AdminProductListPage.jsx`
- [ ] Repeat same pattern as 1.1 with:
  - State: `showBulkImport`
  - Function: `handleBulkImport()` calling `bulkImportService.importProducts()`
  - Title: "Bulk Import Products"
  - itemType: "product"
  - Success action: `loadProducts()`
- [ ] Test: Modal opens/closes, import triggers correctly

### 1.3 Add Bulk Import Button to AdminTenderListPage
- [ ] Open `admin/src/pages/admin/AdminTenderListPage.jsx`
- [ ] Repeat same pattern as 1.1 with:
  - State: `showBulkImport`
  - Function: `handleBulkImport()` calling `bulkImportService.importTenders()`
  - Title: "Bulk Import Tenders"
  - itemType: "tender"
  - Success action: `loadTenders()` or equivalent
- [ ] Test: Modal opens/closes, import triggers correctly

### 1.4 Add Bulk Import Button to InternshipManagementPage
- [ ] Open `admin/src/pages/admin/InternshipManagementPage.jsx`
- [ ] Repeat same pattern as 1.1 with:
  - State: `showBulkImport`
  - Function: `handleBulkImport()` calling `bulkImportService.importInternships()`
  - Title: "Bulk Import Internships"
  - itemType: "internship"
  - Success action: Refresh internship list
- [ ] Test: Modal opens/closes, import triggers correctly

### 1.5 Add Bulk Import Button to ServiceManagementPage
- [ ] Open `admin/src/pages/admin/ServiceManagementPage.jsx`
- [ ] Repeat same pattern as 1.1 with:
  - State: `showBulkImport`
  - Function: `handleBulkImport()` calling `bulkImportService.importServices()`
  - Title: "Bulk Import Services"
  - itemType: "service"
  - Success action: Refresh service list
- [ ] Test: Modal opens/closes, import triggers correctly

### 1.6 Verify All Buttons Have Consistent Style
- [ ] All 5 pages have "Bulk Import" button in PageHeader alongside other action buttons
- [ ] Button uses consistent class: `btn btn-primary btn-sm`
- [ ] Button has emoji icon (📤 or similar) for visual consistency
- [ ] Test across all 5 pages in browser

---

## Phase 2: Backend - NestJS Bulk Import Endpoints

### 2.1 Create Vacancies Bulk Import Endpoint
- [ ] Navigate to `backend/src/vacancies/`
- [ ] Ensure `vacancies.controller.ts` exists
- [ ] Add POST endpoint decorator: `@Post('bulk-import')`
- [ ] Import required modules: `FileInterceptor`, `UploadedFile`
- [ ] Add `@UseInterceptors(FileInterceptor('file'))` decorator
- [ ] Implement endpoint function:
  - Accept file via `@UploadedFile() file: Express.Multer.File`
  - Validate file (MIME type, size < 10MB)
  - Call `vacanciesService.bulkImport(file)` (to be created)
  - Return response with statusCode 201, message, and data (count, IDs)
- [ ] Test: POST with CSV file, verify response

### 2.2 Create VacanciesService.bulkImport Method
- [ ] Open `backend/src/vacancies/vacancies.service.ts`
- [ ] Add new method: `async bulkImport(file: Express.Multer.File): Promise<BulkImportResult>`
- [ ] Implement:
  - Parse CSV file buffer into rows
  - Extract headers from first row
  - Validate headers include required fields: [title, department, location]
  - For each row:
    - Validate required fields present and non-empty
    - Check if vacancy with same title+department exists (duplicate)
    - If invalid or duplicate: throw error with row details
  - If all rows valid: Use `prisma.vacancy.createMany()` in transaction
  - Return result with importedCount and createdIds
- [ ] Use Prisma transaction: `this.prisma.$transaction()`
- [ ] Test: Import valid CSV, verify records created

### 2.3 Create Products Bulk Import Endpoint & Service Method
- [ ] In `backend/src/products/products.controller.ts`:
  - Add `@Post('bulk-import')` endpoint (same pattern as vacancies)
- [ ] In `backend/src/products/products.service.ts`:
  - Add `async bulkImport(file: Express.Multer.File)` method
  - Required fields: [name, category, description]
  - Duplicate check: by name
  - Use `prisma.product.createMany()`
- [ ] Test: Import valid products CSV

### 2.4 Create Tenders Bulk Import Endpoint & Service Method
- [ ] In `backend/src/tenders/tenders.controller.ts`:
  - Add `@Post('bulk-import')` endpoint
- [ ] In `backend/src/tenders/tenders.service.ts`:
  - Add `async bulkImport(file: Express.Multer.File)` method
  - Required fields: [title, category, description]
  - Duplicate check: by title
  - Use `prisma.tender.createMany()`
- [ ] Test: Import valid tenders CSV

### 2.5 Create Internships Bulk Import Endpoint & Service Method
- [ ] In `backend/src/` (check if internships module exists):
  - If not exists: Create `internships/` directory with controller, service, module
  - Add `@Post('bulk-import')` endpoint
- [ ] In service:
  - Add `async bulkImport(file: Express.Multer.File)` method
  - Required fields: [title, department, location]
  - Duplicate check: by title+department
  - Use `prisma.internship.createMany()` (or equivalent model name)
- [ ] Test: Import valid internships CSV

### 2.6 Create Services Bulk Import Endpoint & Service Method
- [ ] In `backend/src/services/services.controller.ts`:
  - Add `@Post('bulk-import')` endpoint
- [ ] In `backend/src/services/services.service.ts`:
  - Add `async bulkImport(file: Express.Multer.File)` method
  - Required fields: [name, category, description]
  - Duplicate check: by name
  - Use `prisma.service.createMany()`
- [ ] Test: Import valid services CSV

### 2.7 Create CSV Parsing Utility Function
- [ ] Create `backend/src/common/utils/csv-parser.ts`
- [ ] Implement `parseCsvBuffer(buffer: Buffer, encoding?: string): string[][]`
  - Parse CSV content from buffer
  - Handle both simple CSV and Excel files (use csv-parser package)
  - Return 2D array: rows with columns
- [ ] Implement `normalizeHeaders(headers: string[]): string[]`
  - Trim whitespace
  - Convert to lowercase
  - Replace spaces with underscores
- [ ] Export for use in all bulk import services
- [ ] Test: Parse sample CSV files

### 2.8 Create Duplicate Check Utility
- [ ] Create `backend/src/common/utils/duplicate-checker.ts`
- [ ] Implement `checkDuplicate(field: string, value: string, model: PrismaModel): Promise<boolean>`
  - Check if record with field value already exists
  - Return true if duplicate found, false otherwise
- [ ] Support composite keys (e.g., title+department)
- [ ] Test: Verify duplicate detection works

### 2.9 Add Error Handling Across Endpoints
- [ ] Wrap all bulk-import endpoints in try-catch
- [ ] Handle errors:
  - 400 Bad Request: Invalid file, parse error, validation error, duplicate
  - 401 Unauthorized: No token or invalid token
  - 413 Payload Too Large: File > 10MB
  - 500 Internal Server Error: Database error
- [ ] Return consistent error response format with statusCode, message, details
- [ ] Test: Send invalid files, verify error responses

### 2.10 Add File Size and Type Validation
- [ ] Create middleware or validator: `backend/src/common/validators/file-validator.ts`
- [ ] Check file size ≤ 10MB
- [ ] Check MIME type: application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/csv
- [ ] Apply to all bulk-import endpoints
- [ ] Test: Upload large file (>10MB), verify rejection

---

## Phase 3: Integration Testing

### 3.1 Frontend Integration Tests
- [ ] Test button visibility on all 5 pages
- [ ] Test modal opens on button click
- [ ] Test modal closes on X button and Cancel button
- [ ] Test file selection opens file picker
- [ ] Test drag-drop file selection
- [ ] Test CSV preview displays correctly
- [ ] Test template download functionality

### 3.2 End-to-End Import Tests (Vacancies)
- [ ] Create test CSV file with 5 valid vacancies
- [ ] Upload via browser
- [ ] Verify preview shows data
- [ ] Click Import
- [ ] Wait for success message
- [ ] Verify new vacancies appear in list
- [ ] Test duplicate prevention: upload same file again, verify error

### 3.3 End-to-End Import Tests (Products)
- [ ] Repeat 3.2 pattern for products import

### 3.4 End-to-End Import Tests (Other Resources)
- [ ] Repeat 3.2 pattern for tenders, internships, services

### 3.5 Error Handling Tests
- [ ] Upload file with missing required field → Verify error message
- [ ] Upload file with duplicate entry → Verify error message
- [ ] Upload invalid file format (e.g., .txt) → Verify error message
- [ ] Upload file > 10MB → Verify error message
- [ ] Upload file without auth token → Verify 401 error

### 3.6 Large File Tests
- [ ] Create CSV with 1000 rows (valid data)
- [ ] Upload and import
- [ ] Verify all 1000 records created
- [ ] Check import time < 5 seconds

---

## Phase 4: Documentation & Testing

### 4.1 Update API Documentation
- [ ] Add endpoints to API docs (Swagger/OpenAPI if available):
  - `POST /api/v1/admin/vacancies/bulk-import`
  - `POST /api/v1/admin/products/bulk-import`
  - `POST /api/v1/admin/tenders/bulk-import`
  - `POST /api/v1/admin/internships/bulk-import`
  - `POST /api/v1/admin/services/bulk-import`
- [ ] Document request body (multipart file)
- [ ] Document response format (success and error)
- [ ] Include example CSV structure for each resource type

### 4.2 Create CSV Template Files
- [ ] Update BULK_IMPORT_GUIDE.md with complete examples
- [ ] Include sample data for each resource type
- [ ] Document column mappings
- [ ] Document required vs optional fields
- [ ] Document validation rules

### 4.3 Unit Tests for CSV Parser
- [ ] Test parsing valid CSV
- [ ] Test parsing Excel file
- [ ] Test header normalization
- [ ] Test empty file handling
- [ ] Test malformed CSV handling

### 4.4 Unit Tests for Duplicate Checker
- [ ] Test single field duplicate check
- [ ] Test composite field duplicate check (title+department)
- [ ] Test case sensitivity
- [ ] Test non-existent fields

### 4.5 Integration Tests for Bulk Import Services
- [ ] Test valid import: all records created
- [ ] Test invalid row: error thrown at correct row
- [ ] Test duplicate: error thrown with duplicate details
- [ ] Test transaction rollback on error: no partial data saved

### 4.6 E2E Tests with Cypress
- [ ] Test complete workflow for each resource type
- [ ] Test error workflows
- [ ] Test UI updates after import
- [ ] Add tests to `cypress/e2e/admin-pages.cy.js`

---

## Implementation Notes

### Reusable BulkImportModal
The existing BulkImportModal component requires minimal changes:
- Already accepts itemType prop and uses it for template download
- Already calls onImport callback with file and preview
- No need to customize per resource type

### API Endpoint Naming
Each resource gets its own bulk-import endpoint to maintain REST conventions:
- `POST /api/v1/admin/{resource}/bulk-import`
- Rationale: Clear, follows resource-based routing, allows future resource-specific features

### File Parsing Strategy
Consider using a library like `csv-parser` or `papaparse` for robust CSV handling:
- Handles quoted fields, escaped commas, multi-line values
- Better than naive split(',') approach

### Transaction Safety
Wrap all database operations in Prisma transaction:
- All records succeed or all fail (no partial imports)
- Prevents half-imported data scenarios
- Use: `await prisma.$transaction([...])`

### Error Messages
Provide actionable error messages in responses:
- Include row number and specific field that failed
- Show the problematic data value
- Suggest corrective action
- Example: "Row 5: Missing required field 'location'. Found: {title: 'Engineer', department: 'IT'}"

---

## Success Criteria

✅ All 5 pages have "Bulk Import" button visible and functional
✅ BulkImportModal opens and closes on all pages
✅ File upload triggers correct backend endpoint
✅ Backend parses CSV/Excel files correctly
✅ Validation rules applied per resource type
✅ Duplicate detection prevents duplicate entries
✅ Successful imports create records in database
✅ Failed imports return clear error messages
✅ List pages refresh automatically after import
✅ E2E tests pass for all 5 resource types
✅ Error handling tested for all scenarios
✅ Performance: Import 1000 records < 5 seconds
✅ API documentation updated
✅ CSV template guide available to users
