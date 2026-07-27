export default function Spinner({ size = 24, label = 'Loading...' }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <span
        className="spinner"
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
      <span className="spinner-wrap__label">{label}</span>
    </div>
  );
}
