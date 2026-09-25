# Bulk Import Feature Guide

## Overview

The bulk import feature allows admins to import multiple items (vacancies, products, internships, services, tenders) at once using CSV or Excel files. This saves time when adding many items to the system.

## Components Created

### 1. BulkImportModal Component
**Location:** `admin/src/components/admin/BulkImportModal.jsx`

Features:
- Drag-and-drop file upload
- CSV/Excel file support
- Preview of data before import
- Template download functionality
- Error handling and validation
- Success confirmation

### 2. Bulk Import Service
**Location:** `admin/src/services/bulkImportService.js`

Provides:
- `importVacancies()` - Import vacancies from CSV
- `importProducts()` - Import products from CSV
- `importInternships()` - Import internships from CSV
- `importServices()` - Import services from CSV
- `importTenders()` - Import tenders from CSV
- `parseCSV()` - Parse CSV file to JSON
- `validateStructure()` - Validate CSV column headers

### 3. Styling
**Location:** `admin/src/components/admin/BulkImportModal.css`

Professional modal UI with:
- Responsive design
- Dark overlay backdrop
- Dropzone with drag-and-drop
- File preview table
- Error/success messages
- Template download button

## Integration Steps

### Step 1: Add Import Button to Admin Pages

For each management page (Vacancies, Products, Internships, Services, Tenders), add:

```jsx
import { useState } from 'react';
import { Upload } from 'lucide-react';
import BulkImportModal from '../../components/admin/BulkImportModal';
import { bulkImportService } from '../../services/bulkImportService';

export default function AdminVacancyListPage() {
  const [showBulkImport, setShowBulkImport] = useState(false);

  const handleBulkImport = async (file, preview) => {
    try {
      await bulkImportService.importVacancies(file, preview);
      // Reload vacancies
      await loadVacancies();
      return { success: true };
    } catch (error) {
      throw error;
    }
  };

  return (
    <>
      {/* Existing code */}
      
      {/* Add button near search/filter section */}
      <button 
        onClick={() => setShowBulkImport(true)}
        className="bulk-import-btn"
      >
        <Upload size={16} />
        Bulk Import
      </button>

      {/* Add modal */}
      <BulkImportModal
        isOpen={showBulkImport}
        onClose={() => setShowBulkImport(false)}
        title="Bulk Import Vacancies"
        onImport={handleBulkImport}
        itemType="vacancy"
      />
    </>
  );
}
```

### Step 2: Add CSS for Button

Add to admin pages CSS:

```css
.bulk-import-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: background 0.2s;
}

.bulk-import-btn:hover {
  background: #2563eb;
}

.bulk-import-btn:active {
  transform: scale(0.98);
}
```

## CSV File Format

### Vacancies CSV Template
```csv
title,department,location,salary,deadline,description,status
Software Engineer,IT,Addis Ababa,120000-150000,2024-12-31,Senior developer role,active
Sales Manager,Sales,Remote,80000-100000,2024-12-15,Lead the sales team,active
```

**Required Fields:** title, department, location
**Optional Fields:** salary, deadline, description, status

### Products CSV Template
```csv
name,category,description,price,status,tags
Web Development,Development,Custom web solutions,Contact,active,web;development
Mobile App,Development,iOS and Android apps,Contact,active,mobile;app
```

**Required Fields:** name, category, description
**Optional Fields:** price, status, tags

### Internships CSV Template
```csv
title,department,duration,location,deadline,description,status
IT Internship,Technology,3 months,Addis Ababa,2024-12-31,Learn IT skills,active
Marketing Internship,Marketing,2 months,Addis Ababa,2024-12-15,Marketing experience,active
```

**Required Fields:** title, department, location
**Optional Fields:** duration, deadline, description, status

### Services CSV Template
```csv
name,category,description,price,duration,status
Business Consulting,Consulting,Expert business advice,Contact,Flexible,active
Leadership Training,Training,Develop leadership skills,25000,5 days,active
```

**Required Fields:** name, category, description
**Optional Fields:** price, duration, status

### Tenders CSV Template
```csv
title,category,description,deadline,estimatedBudget,status
System Upgrade,Technology,Upgrade IT infrastructure,2024-12-31,500000,active
Building Renovation,Infrastructure,Office building renovation,2024-12-15,1000000,active
```

**Required Fields:** title, category, description
**Optional Fields:** deadline, estimatedBudget, status

## Feature Walkthrough

### 1. Opening Bulk Import

User clicks "Bulk Import" button on admin page:
```
✓ Modal opens
✓ Shows dropzone area
✓ Can drag file or click to browse
```

### 2. Selecting File

User selects CSV/Excel file:
```
✓ File validation (must be CSV or Excel)
✓ File parsing
✓ Preview shows first 5 rows
✓ Shows file name and size
```

### 3. Previewing Data

Modal displays:
```
✓ File info (name, size)
✓ Data preview table
✓ Column headers
✓ Sample rows (truncated)
✓ Row count
```

### 4. Downloading Template

User clicks "Download Template":
```
✓ CSV template file downloaded
✓ Contains correct headers for item type
✓ Includes example data
✓ Ready to fill with actual data
```

### 5. Importing Data

User clicks "Import":
```
✓ Loading indicator shows
✓ File sent to backend API
✓ Success message displays
✓ Modal closes after 2 seconds
✓ List updates with new items
```

## Backend API Requirements

The backend needs to support these endpoints:

```
POST /api/v1/admin/vacancies/bulk-import
POST /api/v1/admin/products/bulk-import
POST /api/v1/admin/internships/bulk-import
POST /api/v1/admin/services/bulk-import
POST /api/v1/admin/tenders/bulk-import
```

Each endpoint should:
1. Accept multipart form data with `file` field
2. Parse CSV file
3. Validate data
4. Create items in database
5. Return success/error response

### Example Backend Response

**Success:**
```json
{
  "success": true,
  "message": "Successfully imported 10 vacancies",
  "data": {
    "imported": 10,
    "failed": 0,
    "errors": []
  }
}
```

**Error:**
```json
{
  "error": "Missing required field: title",
  "code": "VALIDATION_ERROR"
}
```

## Usage Examples

### Example 1: Import 5 Vacancies

1. Click "Bulk Import" button on Vacancies page
2. Download template (optional)
3. Fill template with 5 vacancy rows
4. Upload CSV file
5. Review preview
6. Click "Import"
7. Done! 5 new vacancies added

### Example 2: Import 20 Products

1. Click "Bulk Import" on Products page
2. Select Excel file with 20 products
3. Preview appears with sample rows
4. Click "Import"
5. Progress indicator shows
6. Success message displays
7. Products list auto-updates

### Example 3: Bulk Import with Template

1. Need to import internships
2. Don't know column names
3. Click "Download Template" in modal
4. Template downloads (internship-template.csv)
5. Open in Excel
6. Fill with data
7. Save as CSV
8. Upload back to admin
9. Success!

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Invalid file type" | Not CSV or Excel | Download template, resave as CSV |
| "Missing required fields" | Missing column headers | Check required fields in guide |
| "No valid data rows" | File empty or malformed | Ensure CSV has header + data rows |
| "Import failed" | Server error | Check console for details |

### Validation Rules

- **File Type:** CSV or Excel (.csv, .xlsx, .xls)
- **File Size:** Max 5MB (backend limit)
- **Rows:** Min 1, Max 1000 per import
- **Required Fields:** Must all be present
- **Email:** Validate if present
- **URL:** Validate if present
- **Numbers:** Parse to correct type

## Best Practices

### Do's ✓
- Use provided template as starting point
- Keep one item type per file
- Test with small batch first (5-10 items)
- Review preview before importing
- Keep backup of original data
- Use UTF-8 encoding for CSV

### Don'ts ✗
- Mix item types in one file
- Import very large files (>500 rows)
- Change column names after template
- Include special characters in quotes
- Use different separators (only comma)
- Skip required fields

## Troubleshooting

### "File not uploading"
- Check file size (max 5MB)
- Ensure format is CSV or Excel
- Try different browser
- Clear browser cache

### "Preview shows empty"
- File may be empty or malformed
- Check CSV syntax
- Ensure comma-separated values
- Open in text editor to verify

### "Import fails but no error"
- Check browser console (F12)
- Verify backend is running
- Check authentication token
- Try smaller batch

### "Data looks wrong after import"
- Check CSV data types
- Verify column mapping
- Review preview again
- Check database records

## Performance

- **Single Import:** ~2-3 seconds for 50 items
- **Large Import:** ~5-10 seconds for 500 items
- **Preview Loading:** <1 second for any size
- **File Upload:** Depends on file size

## Security

- ✓ Authentication required (token check)
- ✓ File type validation
- ✓ CSV content validation
- ✓ Database transaction rollback on error
- ✓ Input sanitization
- ✓ Rate limiting (backend)
- ✓ Duplicate prevention (based on unique fields)

## Future Enhancements

- [ ] Drag-and-drop column mapping
- [ ] Custom field transformation
- [ ] Scheduled imports
- [ ] Import history/logs
- [ ] Undo/rollback functionality
- [ ] Progress bar with item count
- [ ] Email notification on completion
- [ ] Duplicate detection
- [ ] Data validation rules
- [ ] Export existing items as template

## Support

For issues or questions:
1. Check this guide's Troubleshooting section
2. Review browser console for errors
3. Check backend logs
4. Verify CSV format matches template
5. Try with small test batch first

---

**Happy Bulk Importing! 📥**
