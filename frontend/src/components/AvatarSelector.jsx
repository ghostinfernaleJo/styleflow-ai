import { useState, useEffect } from 'react'
import { avatarsAPI } from '../services/api'

export default function AvatarSelector({ selectedUrl, onSelect }) {
  const [avatars, setAvatars]       = useState([])
  const [loading, setLoading]       = useState(true)
  const [uploading, setUploading]   = useState(false)
  const [showForm, setShowForm]     = useState(false)
  const [newName, setNewName]       = useState('')
  const [newFile, setNewFile]       = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [feedback, setFeedback]     = useState(null) // { type: 'success'|'error', msg }

  const load = async () => {
    try {
      const { data } = await avatarsAPI.list()
      setAvatars(data)
    } catch { /* silencieux */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setNewFile(f)
    setPreviewUrl(URL.createObjectURL(f))
  }

  const handleCreate = async () => {
    if (!newName.trim() || !newFile) {
      setFeedback({ type: 'error', msg: 'Nom et photo sont obligatoires.' })
      return
    }
    setUploading(true)
    setFeedback(null)
    try {
      const { data } = await avatarsAPI.create(newName.trim(), newFile)
      setFeedback({ type: 'success', msg: `✅ Avatar "${data.name}" créé !` })
      setNewName('')
      setNewFile(null)
      setPreviewUrl(null)
      setShowForm(false)
      await load()
    } catch (err) {
      setFeedback({
        type: 'error',
        msg: '❌ ' + (err.response?.data?.detail || 'Erreur lors de la création.')
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id, name, e) => {
    e.stopPropagation()
    if (!confirm(`Supprimer l'avatar "${name}" ?`)) return
    try {
      await avatarsAPI.delete(id)
      if (selectedUrl && avatars.find(a => a.id === id)?.image_url === selectedUrl) {
        onSelect(null)
      }
      await load()
    } catch { /* silencieux */ }
  }

  const handleSelect = (avatar) => {
    // Toggle : clic sur le même avatar le désélectionne
    onSelect(selectedUrl === avatar.image_url ? null : avatar.image_url)
  }

  /* ─── Styles ─── */
  const s = {
    wrap:    { display: 'flex', flexDirection: 'column', gap: '12px' },
    grid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(86px, 1fr))', gap: '10px' },
    card:    (active) => ({
      position: 'relative', cursor: 'pointer', borderRadius: '14px',
      border: active ? '3px solid #0d9488' : '3px solid transparent',
      background: active ? '#f0fdfa' : '#f8fafc',
      boxShadow: active ? '0 0 0 3px rgba(13,148,136,.25)' : '0 1px 4px rgba(0,0,0,.08)',
      transition: 'all .2s', overflow: 'hidden',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '8px 6px 6px',
    }),
    img:     { width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', marginBottom: '6px' },
    name:    { fontSize: '0.7rem', fontWeight: 600, color: '#334155', textAlign: 'center',
               whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' },
    del:     { position: 'absolute', top: '4px', right: '4px', background: 'rgba(239,68,68,.85)',
               border: 'none', borderRadius: '50%', width: '18px', height: '18px',
               color: '#fff', fontSize: '0.65rem', cursor: 'pointer',
               display: 'flex', alignItems: 'center', justifyContent: 'center',
               fontWeight: 700, lineHeight: 1 },
    badge:   { position: 'absolute', bottom: '32px', right: '6px', background: '#0d9488',
               borderRadius: '50%', width: '18px', height: '18px',
               display: 'flex', alignItems: 'center', justifyContent: 'center',
               fontSize: '0.7rem', color: '#fff' },
    addBtn:  { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
               gap: '4px', cursor: 'pointer', borderRadius: '14px', border: '2px dashed #cbd5e1',
               background: showForm ? '#f0fdfa' : '#fff', minHeight: '96px',
               color: '#64748b', fontSize: '0.75rem', fontWeight: 600, transition: 'all .2s' },
    form:    { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' },
    inp:     { width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: '8px',
               fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'Inter,sans-serif' },
    btn:     (c) => ({ padding: '9px 16px', borderRadius: '8px', border: 'none', fontWeight: 600,
               fontSize: '0.813rem', cursor: 'pointer', background: c, color: '#fff', transition: 'opacity .15s' }),
    preview: { width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #0d9488' },
  }

  return (
    <div style={s.wrap}>

      {/* Grille des avatars */}
      {loading ? (
        <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Chargement des avatars…</p>
      ) : (
        <div style={s.grid}>
          {avatars.map(av => {
            const active = selectedUrl === av.image_url
            return (
              <div key={av.id} style={s.card(active)} onClick={() => handleSelect(av)} title={av.name}>
                <button style={s.del} onClick={(e) => handleDelete(av.id, av.name, e)} title="Supprimer">✕</button>
                <img src={av.thumbnail_url || av.image_url} alt={av.name} style={s.img} />
                {active && <div style={s.badge}>✓</div>}
                <span style={s.name}>{av.name}</span>
              </div>
            )
          })}

          {/* Bouton Ajouter */}
          <div style={s.addBtn} onClick={() => setShowForm(v => !v)} title="Ajouter un avatar">
            <span style={{ fontSize: '1.3rem' }}>{showForm ? '✕' : '+'}</span>
            <span>{showForm ? 'Annuler' : 'Ajouter'}</span>
          </div>
        </div>
      )}

      {avatars.length === 0 && !loading && (
        <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '-4px' }}>
          Aucun avatar enregistré. Cliquez sur "Ajouter" pour créer votre premier visage réutilisable.
        </p>
      )}

      {/* Formulaire de création */}
      {showForm && (
        <div style={s.form}>
          <p style={{ margin: 0, fontSize: '0.813rem', fontWeight: 700, color: '#0f172a' }}>
            🧑 Nouvel avatar
          </p>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {previewUrl && <img src={previewUrl} alt="preview" style={s.preview} />}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                style={s.inp}
                type="text"
                placeholder="Nom (ex: Sophie - Pro)"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                maxLength={50}
              />
              <input
                style={{ ...s.inp, padding: '6px 10px' }}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
          </div>

          {feedback && (
            <p style={{
              margin: 0, fontSize: '0.78rem', fontWeight: 500,
              color: feedback.type === 'success' ? '#059669' : '#dc2626'
            }}>
              {feedback.msg}
            </p>
          )}

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button style={{ ...s.btn('#64748b'), background: '#f1f5f9', color: '#475569' }}
              onClick={() => { setShowForm(false); setFeedback(null); setNewName(''); setNewFile(null); setPreviewUrl(null) }}>
              Annuler
            </button>
            <button
              style={{ ...s.btn('#0d9488'), opacity: uploading ? 0.6 : 1 }}
              onClick={handleCreate}
              disabled={uploading}
            >
              {uploading ? '⏳ Validation Gemini…' : '💾 Enregistrer l\'avatar'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
