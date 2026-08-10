import { useState, useRef } from 'react';
import { Upload, File, X } from 'lucide-react';
import { fileSize } from '../../utils';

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
      {label && <label style={{ display: 'block', marginBottom: 6 }}>{label}</label>}
      <div
        className={`upload-zone ${dragging ? 'drag-over' : ''} ${error ? 'error' : ''}`}
        style={error ? { borderColor: 'var(--error)' } : {}}
        onClick={() => inputRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <Upload size={28} color={dragging ? 'var(--teal-500)' : 'var(--slate-400)'} style={{ margin: '0 auto 10px', display: 'block' }} />
        <p style={{ fontWeight: 600, color: dragging ? 'var(--teal-700)' : 'var(--slate-600)', fontSize: '0.9rem' }}>
          {dragging ? 'Drop here' : 'Click to browse or drag & drop'}
        </p>
        <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 4 }}>
          {accept !== '*' ? `Accepted: ${accept}` : 'Any file type'} {multiple ? '(multiple allowed)' : ''}
        </p>
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} style={{ display: 'none' }}
          onChange={e => addFiles(e.target.files)} />
      </div>

      {error && <p className="error-msg mt-4">{error}</p>}

      {files.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {files.map((f, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px',
              background: 'rgba(20,184,166,0.06)', borderRadius: 8,
              border: '1px solid rgba(20,184,166,0.2)',
            }}>
              <File size={15} color="var(--teal-600)" />
              <span style={{ fontSize: '0.85rem', color: '#e2e8f0', flex: 1, truncate: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{f.name}</span>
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
