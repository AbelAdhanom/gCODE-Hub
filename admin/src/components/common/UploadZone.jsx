import { useState, useRef } from 'react';
import { Upload, File, X } from 'lucide-react';

function fileSize(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export default function UploadZone({ label, accept = '*', multiple = false, files, setFiles, error }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const addFiles = (incoming) => {
    const arr = Array.from(incoming);
    setFiles(prev => multiple ? [...prev, ...arr] : arr);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));

  return (
    <div>
      {label && <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, color: '#030359' }}>{label}</label>}
      <div
        className={`upload-zone ${dragging ? 'drag-over' : ''} ${error ? 'error' : ''}`}
        style={error ? { borderColor: '#ef4444' } : {}}
        onClick={() => inputRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <Upload size={28} color={dragging ? '#8b5cf6' : '#64748b'} style={{ margin: '0 auto 10px', display: 'block' }} />
        <p style={{ fontWeight: 600, color: dragging ? '#8b5cf6' : '#64748b', fontSize: '0.9rem' }}>
          {dragging ? 'Drop here' : 'Click to browse or drag & drop'}
        </p>
        <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 4 }}>
          {accept !== '*' ? `Accepted: ${accept}` : 'Any file type'} {multiple ? '(multiple allowed)' : ''}
        </p>
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} style={{ display: 'none' }}
          onChange={e => addFiles(e.target.files)} />
      </div>

      {error && <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 6 }}>{error}</p>}

      {files.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {files.map((f, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
              background: '#f8fafc', borderRadius: 8,
              border: '1px solid #e2e8f0',
              minWidth: 0,
            }}>
              <File size={18} color="#030359" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '0.85rem', color: '#334155', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={f.name}>{f.name}</span>
              <span style={{ fontSize: '0.75rem', color: '#64748b', flexShrink: 0 }}>{fileSize(f.size)}</span>
              <button onClick={e => { e.stopPropagation(); removeFile(i); }} style={{
                background: 'none', border: 'none', cursor: 'pointer', color: '#64748b',
                display: 'flex', padding: 2,
              }}>
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}