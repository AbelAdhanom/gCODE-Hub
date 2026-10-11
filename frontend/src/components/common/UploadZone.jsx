import { useState, useRef } from 'react';
import { Upload, File, X } from 'lucide-react';
import { fileSize } from '../../utils';
import { useTranslation } from 'react-i18next';

export default function UploadZone({ label, accept = '*', multiple = false, files, setFiles, error }) {
  const { t } = useTranslation();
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
          {dragging ? t('common.dropHere') : t('common.browseOrDrop')}
        </p>
        <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 4 }}>
          {accept !== '*' ? `${t('common.accepted')}: ${accept}` : t('common.anyFileType')} {multiple ? `(${t('common.multipleAllowed')})` : ''}
        </p>
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} style={{ display: 'none' }}
          onChange={e => addFiles(e.target.files)} />
      </div>

      {error && <p className="error-msg mt-4">{error}</p>}

      {files.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {files.map((f, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
              background: '#f8fafc', borderRadius: 8,
              border: '1px solid #cbd5e1',
              minWidth: 0,
            }}>
              <File size={18} color="#030359" style={{ flexShrink: 0 }} />
              <span className="upload-file-name" title={f.name}>{f.name}</span>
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
