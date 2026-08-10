import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search…', style }) {
  return (
    <div className="search-bar" style={style}>
      <Search size={16} className="search-icon" />
      <input
        className="input"
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ paddingLeft: 42 }}
      />
      {value && (
        <button onClick={() => onChange('')} style={{
          position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
          background: 'none', border: 'none', cursor: 'pointer', color: '#64748b',
          display: 'flex', padding: 2,
        }}>
          <X size={14} />
        </button>
      )}
    </div>
  );
}
