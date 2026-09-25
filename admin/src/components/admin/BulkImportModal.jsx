import { useState, useRef } from 'react';
import { Upload, X, AlertCircle, CheckCircle, File } from 'lucide-react';
import './BulkImportModal.css';

export default function BulkImportModal({ isOpen, onClose, title, onImport, itemType }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [preview, setPreview] = useState([]);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    const validTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.endsWith('.csv')) {
      setError('Please upload a CSV or Excel file');
      return;
    }

    setFile(selectedFile);
    setError(null);
    setSuccess(false);
    parseFile(selectedFile);
  };

  const parseFile = (selectedFile) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          setError('File must contain header and at least one data row');
          return;
        }

        // Parse CSV (simple parser)
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        const dataRows = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim());
          const obj = {};
          headers.forEach((header, index) => {
            obj[header] = values[index] || '';
          });
          return obj;
        }).filter(row => Object.values(row).some(v => v)); // Filter empty rows

        if (dataRows.length === 0) {
          setError('No valid data rows found in file');
          return;
        }

        setPreview(dataRows.slice(0, 5)); // Show first 5 rows
        setError(null);
      } catch (err) {
        setError('Error parsing file: ' + err.message);
        setFile(null);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleImport = async () => {
    if (!file || preview.length === 0) {
      setError('Please select a valid file');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await onImport(file, preview);
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setFile(null);
        setPreview([]);
        setSuccess(false);
      }, 2000);
    } catch (err) {
      setError(err.message || 'Import failed');
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const templates = {
      vacancy: 'title,department,location,salary,deadline,description\nSoftware Engineer,IT,Addis Ababa,120000-150000,2024-12-31,Senior developer position',
      product: 'name,category,description,price,status\nWeb Development,Development,Custom web solutions,Contact,active',
      internship: 'title,department,duration,location,deadline,description\nInternship,Technology,3 months,Addis Ababa,2024-12-31,Learn practical skills',
      service: 'name,category,description,price,status\nConsulting,Consulting,Business consultation,Contact,active',
      tender: 'title,category,description,deadline,estimatedBudget\nIT Project,Technology,System upgrade,2024-12-31,500000'
    };

    const template = templates[itemType] || templates.vacancy;
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(template));
    element.setAttribute('download', `bulk-import-template-${itemType}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!isOpen) return null;

  return (
    <div className="bulk-import-overlay">
      <div className="bulk-import-modal">
        {/* Header */}
        <div className="bulk-import-header">
          <div className="bulk-import-title">
            <Upload size={20} />
            <h2>{title || 'Bulk Import'}</h2>
          </div>
          <button onClick={onClose} className="bulk-import-close">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="bulk-import-content">
          {/* Upload Area */}
          <div 
            className="bulk-import-dropzone"
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('drag-over');
            }}
            onDragLeave={(e) => {
              e.currentTarget.classList.remove('drag-over');
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('drag-over');
              if (e.dataTransfer.files?.[0]) {
                handleFileChange({ target: { files: e.dataTransfer.files } });
              }
            }}
          >
            <div className="dropzone-content">
              <File size={40} />
              <p>Drag and drop your CSV/Excel file here</p>
              <p className="dropzone-subtext">or click to browse</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="browse-btn"
              >
                Browse Files
              </button>
            </div>
          </div>

          {/* File Info */}
          {file && (
            <div className="file-info">
              <div className="file-name">
                <File size={16} />
                <span>{file.name}</span>
                <span className="file-size">({(file.size / 1024).toFixed(2)} KB)</span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="import-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="import-success">
              <CheckCircle size={16} />
              <span>Import successful!</span>
            </div>
          )}

          {/* Preview */}
          {preview.length > 0 && (
            <div className="import-preview">
              <h3>Preview ({preview.length} rows)</h3>
              <div className="preview-table">
                <table>
                  <thead>
                    <tr>
                      {Object.keys(preview[0]).map(key => (
                        <th key={key}>{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, idx) => (
                      <tr key={idx}>
                        {Object.values(row).map((value, vIdx) => (
                          <td key={vIdx}>{value?.substring(0, 50)}...</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Template Download */}
          <div className="template-section">
            <p className="template-info">Need help? Download a template file to get started</p>
            <button onClick={downloadTemplate} className="template-btn">
              📥 Download Template
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="bulk-import-footer">
          <button onClick={onClose} className="cancel-btn">
            Cancel
          </button>
          <button 
            onClick={handleImport} 
            disabled={!file || loading || success}
            className="import-btn"
          >
            {loading ? 'Importing...' : 'Import'}
          </button>
        </div>
      </div>
    </div>
  );
}
