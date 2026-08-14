export default function SearchBar({ value, onChange, placeholder, style }) {
  return (
    <div style={style}>
      <input
        type="text"
        className="input"
        placeholder={placeholder || "Search..."}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
