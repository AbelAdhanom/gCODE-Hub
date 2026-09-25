# Design: Bulk Import Feature Integration

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Admin Frontend (React)                    │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ [Admin List Pages]                                   │  │
│  │  - AdminVacancyListPage                             │  │
│  │  - AdminProductListPage                             │  │
│  │  - AdminTenderListPage                              │  │
│  │  - InternshipManagementPage                         │  │
│  │  - ServiceManagementPage                            │  │
│  │                                                      │  │
│  │  [Bulk Import Button] → Opens Modal                 │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ BulkImportModal Component (Existing)                │  │
│  │  - Drag-drop upload zone                            │  │
│  │  - File preview (CSV/Excel)                         │  │
│  │  - Template download                                │  │
│  │  - Success/error messages                           │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ bulkImportService (Existing + Enhanced)             │  │
│  │  - importVacancies()                                │  │
│  │  - importProducts()                                 │  │
│  │  - importInternships()                              │  │
│  │  - importServices()                                 │  │
│  │  - importTenders()                                  │  │
│  │  - parseCSV()                                       │  │
│  │  - validateStructure()                              │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
└──────────────────────────┼──────────────────────────────────┘
                           │
                    HTTP POST (multipart)
                           │
┌──────────────────────────┼──────────────────────────────────┐
│                    NestJS Backend                            │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Bulk Import Controllers                              │  │
│  │  - vacancies.bulk-import                            │  │
│  │  - products.bulk-import                             │  │
│  │  - internships.bulk-import                          │  │
│  │  - services.bulk-import                             │  │
│  │  - tenders.bulk-import                              │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Bulk Import Services                                 │  │
│  │  - parseCsvFile()                                   │  │
│  │  - validateRows()                                   │  │
│  │  - checkDuplicates()                                │  │
│  │  - createBulkRecords()                              │  │
│  │  - generateImportReport()                           │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Database (Prisma)                                    │  │
│  │  - vacancies                                        │  │
│  │  - products                                         │  │
│  │  - internships                                      │  │
│  │  - services                                         │  │
│  │  - tenders                                          │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Frontend Design

### Page Integration Pattern

Each admin list page will follow this pattern:

```jsx
// Example: AdminVacancyListPage

const [showBulkImport, setShowBulkImport] = useState(false);

const handleBulkImport = async (file, preview) => {
  const result = await bulkImportService.importVacancies(file, preview);
  loadVacancies(); // Refresh list
  return result;
};

// In PageHeader:
<button className="btn btn-primary btn-sm" onClick={() => setShowBulkImport(true)}>
  📤 Bulk Import
</button>

// After table:
<BulkImportModal
  isOpen={showBulkImport}
  onClose={() => setShowBulkImport(false)}
  title="Bulk Import Vacancies"
  itemType="vacancy"
  onImport={handleBulkImport}
/>
```

### Component Props

**BulkImportModal:**
- `isOpen: boolean` - Modal visibility state
- `onClose: () => void` - Close callback
- `title: string` - Modal title (e.g., "Bulk Import Vacancies")
- `itemType: string` - Resource type (vacancy, product, internship, service, tender)
- `onImport: (file: File, preview: any[]) => Promise<any>` - Import handler

### bulkImportService Enhancement

The existing service will call the new backend endpoints:

```typescript
// admin/src/services/bulkImportService.js

importVacancies: async (csvFile, previewData) => {
  const token = localStorage.getItem('admin_auth_token');
  const formData = new FormData();
  formData.append('file', csvFile);

  const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/bulk-import`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to import vacancies');
  }

  return response.json();
};

// Similar for: importProducts, importInternships, importServices, importTenders
```

## Backend Design

### File Upload Handling

NestJS controller endpoint will use `@UseInterceptors(FileInterceptor('file'))`:

```typescript
// Example: vacancies.controller.ts

@Post('bulk-import')
@UseInterceptors(FileInterceptor('file'))
async bulkImport(@UploadedFile() file: Express.Multer.File) {
  // Validate file
  // Parse CSV/Excel
  // Validate rows
  // Create records
  // Return response
}
```

### CSV Parsing Strategy

1. Accept file via multipart/form-data
2. Parse file content (CSV or Excel) into rows
3. Extract headers and normalize column names
4. Map CSV columns to resource schema
5. Validate required fields
6. Check for duplicates
7. Bulk insert valid records

### Validation Flow

```
File Received
    ↓
[Validate File Type]
    ├─ If invalid format → Return 400
    └─ If valid → Parse
    ↓
[Parse CSV/Excel]
    ├─ If parse error → Return 400
    └─ If success → Extract rows
    ↓
[Validate Required Fields]
    ├─ If missing required → Return 400 (show which row failed)
    └─ If valid → Check duplicates
    ↓
[Check Duplicates]
    ├─ If duplicate found → Return 400 (show duplicate key)
    └─ If no duplicates → Insert
    ↓
[Bulk Create Records]
    ├─ If DB error → Return 500
    └─ If success → Return 200 with count
```

### Error Response Format

```json
{
  "statusCode": 400,
  "message": "Import validation failed",
  "details": {
    "rowIndex": 3,
    "error": "Missing required field: location",
    "row": { "title": "Software Engineer", "department": "IT" }
  }
}
```

### Success Response Format

```json
{
  "statusCode": 201,
  "message": "Bulk import successful",
  "data": {
    "totalRows": 10,
    "importedCount": 10,
    "failedCount": 0,
    "createdIds": ["uuid1", "uuid2", "..."],
    "importedAt": "2024-01-15T10:30:00Z"
  }
}
```

## Data Flow Example: Vacancy Import

1. **User Action:** Click "Bulk Import" button on AdminVacancyListPage
2. **Frontend:** BulkImportModal opens, user selects vacancies.csv
3. **Frontend:** Modal displays preview of first 5 rows
4. **User Action:** Click "Import" button
5. **Frontend:** bulkImportService.importVacancies() sends POST to `/api/v1/admin/vacancies/bulk-import`
6. **Backend:**
   - Parse CSV file
   - Extract headers: [title, department, location, salary, deadline, description]
   - Validate each row has required fields: [title, department, location]
   - Check if vacancy with same title+department exists (duplicate check)
   - If validation passes: Bulk insert into vacancies table
   - Return 201 with imported count
7. **Frontend:** Modal displays success message, page refreshes vacancy list
8. **User:** Sees newly imported vacancies in the list

## Database Considerations

- Use Prisma `createMany()` for bulk inserts (not individual creates)
- Transaction: Wrap in `$transaction()` for atomicity - either all succeed or all fail
- Indexes: Ensure indexes exist on fields used for duplicate checking (title, name, etc.)
- Query performance: Retrieving existing records for duplicate checks should use indexed lookups

## File Format Support

### CSV
- Delimiter: comma (,)
- Encoding: UTF-8
- Header row: required
- Max size: 10 MB

### Excel
- Format: .xlsx, .xls
- Sheets: Use first sheet only
- Header row: required
- Max size: 10 MB

## Security Considerations

- **Authentication:** All endpoints require Bearer token
- **Authorization:** Only admin role allowed (enforce in guards)
- **File Validation:** Check MIME type and file signature
- **File Size:** Limit to 10 MB
- **Input Sanitization:** Trim whitespace, validate field values
- **SQL Injection:** Use Prisma parameterized queries (safe by default)
- **Rate Limiting:** Consider applying rate limit to bulk-import endpoints
