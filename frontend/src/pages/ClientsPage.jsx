import { useState, useEffect } from 'react'
import { clientsAPI, reversePromptAPI } from '../services/api'

const card = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px' }
const inp = {
  width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0',
  borderRadius: '10px', fontSize: '0.875rem', fontFamily: 'Inter, sans-serif',
  outline: 'none', color: '#1e293b'
}
const lbl = { fontSize: '0.75rem', color: '#64748b', display: 'block', marginBottom: '4px' }

export default function ClientsPage() {
  const [clients, setClients]   = useState([])
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState({ name: '', sector: '', color_primary: '#000000', color_secondary: '#FFFFFF', color_accent: '', prompt_mere: '', delivery_formats: ['1:1'] })
  const [logoFile, setLogoFile] = useState(null)
  const [saving, setSaving]     = useState(false)
  const [analyzing, setAnalyzing] = useState(false)

  const load = () => clientsAPI.list().then(r => setClients(r.data))
  useEffect(() => { load() }, [])

  const openNew  = () => { setForm({ name: '', sector: '', color_primary: '#000000', color_secondary: '#FFFFFF', color_accent: '', prompt_mere: '', delivery_formats: ['1080x1080'] }); setEditing('new') }
  const openEdit = (c) => { setForm({ ...c }); setEditing(c) }

  const save = async () => {
    setSaving(true)
    try {
      let client
      if (editing === 'new') {
        const r = await clientsAPI.create(form)
        client = r.data
      } else {
        await clientsAPI.update(editing.id, form)
        client = { ...editing, ...form }
      }
      if (logoFile) await clientsAPI.uploadLogo(client.id, 'main', logoFile)
      await load()
      setEditing(null); setLogoFile(null)
    } finally { setSaving(false) }
  }

  const handleReversePrompt = async (files) => {
    if (!editing || editing === 'new') return
    setAnalyzing(true)
    try {
      const { data } = await reversePromptAPI.analyze(editing.id, Array.from(files))
      setForm(f => ({ ...f, prompt_mere: data.suggested_prompt_mere }))
    } catch (err) { alert('Analyse échouée') }
    finally { setAnalyzing(false) }
  }

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>🏢 Clients</h1>
        <button onClick={openNew} style={{ background: '#0d9488', color: '#fff', border: 'none', borderRadius: '10px', padding: '10px 18px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>+ Nouveau client</button>
      </div>

      {editing && (
        <div style={{ ...card, padding: '24px' }}>
          <h2 style={{ fontWeight: 600, color: '#1e293b', marginBottom: '16px' }}>{editing === 'new' ? 'Nouveau client' : `Modifier — ${editing.name}`}</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={lbl}>Nom *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} style={inp} />
            </div>
            <div>
              <label style={lbl}>Secteur</label>
              <input value={form.sector} onChange={e => setForm(f => ({ ...f, sector: e.target.value }))} style={inp} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={lbl}>Couleur Primaire</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="color" value={form.color_primary} onChange={e => setForm(f => ({ ...f, color_primary: e.target.value }))} style={{ height: '38px', width: '40px', padding: '0', border: 'none', background: 'none', cursor: 'pointer' }} />
                <input value={form.color_primary} onChange={e => setForm(f => ({ ...f, color_primary: e.target.value }))} style={inp} />
              </div>
            </div>
            <div>
              <label style={lbl}>Secondaire</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="color" value={form.color_secondary} onChange={e => setForm(f => ({ ...f, color_secondary: e.target.value }))} style={{ height: '38px', width: '40px', padding: '0', border: 'none', background: 'none', cursor: 'pointer' }} />
                <input value={form.color_secondary} onChange={e => setForm(f => ({ ...f, color_secondary: e.target.value }))} style={inp} />
              </div>
            </div>
            <div>
              <label style={lbl}>Accent</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input type="color" value={form.color_accent} onChange={e => setForm(f => ({ ...f, color_accent: e.target.value }))} style={{ height: '38px', width: '40px', padding: '0', border: 'none', background: 'none', cursor: 'pointer' }} />
                <input value={form.color_accent} onChange={e => setForm(f => ({ ...f, color_accent: e.target.value }))} style={inp} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={lbl}>Logo client</label>
              <input type="file" accept="image/*" onChange={e => setLogoFile(e.target.files[0])} />
            </div>
            <div>
              <label style={lbl}>Extraire style d'images (Gemini Vision)</label>
              <input type="file" multiple accept="image/*" onChange={e => handleReversePrompt(e.target.files)} disabled={editing === 'new' || analyzing} />
              {analyzing && <span style={{ fontSize: '0.7rem', color: '#0d9488' }}>Analyse en cours...</span>}
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={lbl}>Prompt Mère (ADN Visuel)</label>
            <textarea value={form.prompt_mere} onChange={e => setForm(f => ({ ...f, prompt_mere: e.target.value }))} rows={4} style={{ ...inp, resize: 'vertical' }} placeholder="Décrivez le style visuel de ce client..." />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={save} disabled={!form.name || saving} style={{ background: '#0d9488', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', opacity: !form.name || saving ? 0.5 : 1 }}>{saving ? 'Enregistrement...' : 'Enregistrer'}</button>
            <button onClick={() => setEditing(null)} style={{ background: '#fff', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 20px', fontSize: '0.875rem', cursor: 'pointer' }}>Annuler</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {clients.map(c => (
          <div key={c.id} style={{ ...card, display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
            {c.logo_url ? <img src={c.logo_url} style={{ width: '48px', height: '48px', borderRadius: '10px', objectFit: 'contain', background: '#f8fafc' }} /> : <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#f0fdfa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f766e', fontWeight: 700 }}>{c.name[0]}</div>}
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, color: '#1e293b' }}>{c.name}</p>
              <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: c.color_primary }} />
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: c.color_secondary }} />
              </div>
            </div>
            <button onClick={() => openEdit(c)} style={{ fontSize: '0.8rem', border: '1px solid #e2e8f0', padding: '6px 14px', borderRadius: '8px', color: '#64748b', background: '#fff', cursor: 'pointer' }}>Modifier</button>
          </div>
        ))}
      </div>
    </div>
  )
}
