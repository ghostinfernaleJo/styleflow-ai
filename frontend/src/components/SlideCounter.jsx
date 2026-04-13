export default function SlideCounter({ value, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <label style={{ fontSize: '0.875rem', color: '#475569', whiteSpace: 'nowrap' }}>Nombre de slides</label>
      <input
        type="range" min={2} max={8} step={1} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ flex: 1, accentColor: '#0d9488' }}
      />
      <span style={{ fontSize: '0.875rem', fontWeight: 600, minWidth: '20px', textAlign: 'center' }}>{value}</span>
      <span style={{ fontSize: '0.75rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>{value} crédits</span>
    </div>
  )
}
