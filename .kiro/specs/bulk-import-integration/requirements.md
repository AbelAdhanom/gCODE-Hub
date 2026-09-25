# Requirements: Bulk Import Feature Integration

## Overview
Integrate the existing BulkImportModal component into 5 admin management pages to enable batch import of resources (vacancies, products, tenders, internships, services) via CSV/Excel files.

## Feature Scope
- Add "Bulk Import" button to action bars on 5 admin pages
- Integrate existing BulkImportModal component into each page
- Create backend bulk import endpoints for each resource type
- Implement CSV parsing, validation, and data persistence
- Handle duplicate entries and validation failures
- Support CSV and Excel file formats

## User Context
- Admin users managing multiple resources (vacancies, products, tenders, internships, services)
- Preference: Use identical modal implementation across all 5 pages
- Preference: Create resource-specific backend endpoints following REST conventions
- Focus: Make button and functionality work correctly

## Target Pages
1. AdminVacancyListPage.jsx
2. AdminProductListPage.jsx
3. AdminTenderListPage.jsx
4. InternshipManagementPage.jsx
5. ServiceManagementPage.jsx (and EventManagementPage.jsx if applicable)

## Functional Requirements

### Frontend Integration
1. **Bulk Import Button**
   - Add "Bulk Import" button to each page's action bar
   - Position alongside "Create" and "Refresh" buttons
   - Show upload icon with text label

2. **Modal Integration**
   - Reuse existing BulkImportModal component without resource-specific modifications
   - Pass `itemType` prop (vacancy, product, internship, service, tender) to modal
   - Modal handles drag-drop file upload, preview, and import triggering
   - Modal displays success/error messages

3. **Modal Trigger**
   - Button opens modal with `isOpen={true}`
   - On success, modal closes and page data refreshes
   - On error, user can retry with fixed file

### Backend API
1. **Endpoint Pattern**
   - Create resource-specific endpoints for each type:
     - `POST /api/v1/admin/vacancies/bulk-import`
     - `POST /api/v1/admin/products/bulk-import`
     - `POST /api/v1/admin/internships/bulk-import`
     - `POST /api/v1/admin/services/bulk-import`
     - `POST /api/v1/admin/tenders/bulk-import`

2. **File Processing**
   - Accept multipart/form-data with CSV or Excel file
   - Parse CSV headers and rows
   - Map CSV columns to resource fields
   - Validate each row against resource schema

3. **Validation & Persistence**
   - Validate required fields for each resource type
   - Check for duplicate entries (by title, name, or unique identifiers)
   - On validation error: return detailed error message
   - On success: create resources in database
   - Return success response with count of imported items

4. **Error Handling**
   - Return HTTP 400 with error message if validation fails
   - Return HTTP 401 if unauthorized
   - Return HTTP 400 if invalid file format
   - Return HTTP 400 if duplicate entry detected

## Data Validation Rules by Resource Type

### Vacancies
- Required: title, department, location
- Optional: salary, deadline, description
- Duplicates: Check by title + department combination

### Products
- Required: name, category, description
- Optional: price, status
- Duplicates: Check by name

### Internships
- Required: title, department, location
- Optional: duration, deadline, description
- Duplicates: Check by title + department combination

### Services
- Required: name, category, description
- Optional: price, status
- Duplicates: Check by name

### Tenders
- Required: title, category, description
- Optional: deadline, estimatedBudget
- Duplicates: Check by title

## Non-Functional Requirements
- File upload should handle up to 10 MB files
- Support for both CSV (.csv) and Excel (.xlsx, .xls) formats
- API response time: < 5 seconds for files with 1000 rows
- Error messages must be clear and actionable
- All endpoints require admin authentication (Bearer token)

## Out of Scope
- WebSocket progress notifications for large imports
- Scheduled/delayed imports
- Import history tracking (logs of past imports)
- Rollback functionality for failed imports
- UI customization per resource type
