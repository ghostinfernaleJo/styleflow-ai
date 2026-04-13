import { useState } from 'react'

const DEFAULT_LAYER = {
  id: '', text: '', x: 50, y: 80,
  size: 40, color: '#FFFFFF', bold: false, align: 'center'
}

const inp = {
  width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0',
  borderRadius: '8px', fontSize: '0.875rem', fontFamily: 'Inter, sans-serif',
  outline: 'none', color: '#1e293b'
}

export default function TextLayerEditor({ layers, onChange }) {
  const [form, setForm]         = useState({ ...DEFAULT_LAYER, id: Date.now().toString() })
  const [showForm, setShowForm] = useState(false)

  const addLayer = () => {
    if (!form.text.trim()) return
    onChange([...layers, { ...form }])
    setForm({ ...DEFAULT_LAYER, id: Date.now().toString() })
    setShowForm(false)
  }

  const removeLayer = (id) => onChange(layers.filter(l => l.id !== id))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {layers.map(layer => (
        <div key={layer.id} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 12px', background: '#f8fafc', borderRadius: '8px', fontSize: '0.875rem'
        }}>
          <div>
            <span style={{ fontWeight: 500 }}>"{layer.text}"</span>
            <span style={{ color: '#94a3b8', marginLeft: '8px' }}>
              {layer.x}%, {layer.y}% — {layer.size}px
            </span>
          </div>
          <button onClick={() => removeLayer(layer.id)}
            style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}>
            ✕
          </button>
        </div>
      ))}

      {showForm ? (
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input style={inp} type="text" placeholder="Votre texte..." value={form.text}
            onChange={e => setForm(f => ({ ...f, text: e.target.value }))} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>Position X (%)</label>
              <input type="range" min={0} max={100} value={form.x}
                onChange={e => setForm(f => ({ ...f, x: +e.target.value }))} style={{ width: '100%', accentColor: '#0d9488' }} />
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{form.x}%</span>
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>Position Y (%)</label>
              <input type="range" min={0} max={100} value={form.y}
                onChange={e => setForm(f => ({ ...f, y: +e.target.value }))} style={{ width: '100%', accentColor: '#0d9488' }} />
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{form.y}%</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>Taille (px)</label>
              <input type="range" min={12} max={120} value={form.size}
                onChange={e => setForm(f => ({ ...f, size: +e.target.value }))} style={{ width: '100%', accentColor: '#0d9488' }} />
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{form.size}px</span>
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>Couleur</label>
              <input type="color" value={form.color}
                onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                style={{ width: '100%', height: '36px', borderRadius: '6px', border: '1px solid #e2e8f0', cursor: 'pointer' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginBottom: '4px' }}>Alignement</label>
              <select value={form.align} onChange={e => setForm(f => ({ ...f, align: e.target.value }))}
                style={{ ...inp, padding: '8px' }}>
                <option value="left">Gauche</option>
                <option value="center">Centre</option>
                <option value="right">Droite</option>
              </select>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={form.bold} onChange={e => setForm(f => ({ ...f, bold: e.target.checked }))} />
            Texte en gras
          </label>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={addLayer}
              style={{ background: '#0d9488', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '0.875rem', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
              Ajouter
            </button>
            <button onClick={() => setShowForm(false)}
              style={{ background: '#fff', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 16px', fontSize: '0.875rem', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowForm(true)}
          style={{
            width: '100%', border: '2px dashed #e2e8f0', borderRadius: '12px',
            padding: '12px', fontSize: '0.875rem', color: '#94a3b8', background: 'none',
            cursor: 'pointer', transition: 'color 0.15s, border-color 0.15s', fontFamily: 'Inter, sans-serif'
          }}>
          + Ajouter un texte sur l'image
        </button>
      )}
    </div>
  )
}
