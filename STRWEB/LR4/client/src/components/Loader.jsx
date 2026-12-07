function Loader({ label = 'Загрузка…' }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
        <div className="spinner" />
        <span className="muted">{label}</span>
      </div>
    </div>
  );
}

export default Loader;