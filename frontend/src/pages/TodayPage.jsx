import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import { useStore }            from '../store'
import { editorialAPI, clientsAPI } from '../services/api'

const cardStyle = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }

export default function TodayPage() {
  const { user, setTodayCount } = useStore()
  const navigate = useNavigate()
  const [data, setData]       = useState(null)
  const [clients, setClients] = useState([])

  useEffect(() => {
    editorialAPI.today().then(r => {
      setData(r.data)
      const count = r.data.today.urgent + r.data.today.normal
      setTodayCount(count)
    })
    clientsAPI.list().then(r => setClients(r.data))
  }, [])

  const getClientName = (clientId) =>
    clients.find(c => c.id === clientId)?.name || 'Client inconnu'

  const handleGenerate = (task) => {
    navigate('/generate', {
      state: {
        prefill: {
          task_id:     task.id,
          client_id:   task.client_id,
          type:        task.visual_type,
          format:      task.format,
          subject:     task.brief || task.title,
        }
      }
    })
  }

  if (!data) return <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Chargement...</div>

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {data.late_count > 0 && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '16px', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '1.25rem' }}>⚠️</span>
          <div>
            <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#991b1b' }}>{data.late_count} tâche{data.late_count > 1 ? 's' : ''} en retard</p>
            <p style={{ fontSize: '0.75rem', color: '#b91c1c' }}>Ces tâches auraient dû être livrées avant aujourd'hui.</p>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>Bonjour, {user?.name?.split(' ')[0]} 👋</h1>
          <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '4px' }}>
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ textAlign: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '8px 16px' }}>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Aujourd'hui</p>
            <p style={{ fontSize: '1.25rem', font_weight: 700, fontWeight: 700, color: '#0d9488' }}>{data.today.urgent + data.today.normal}</p>
          </div>
          <div style={{ textAlign: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '8px 16px' }}>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Crédits</p>
            <p style={{ fontSize: '1.25rem', font_weight: 700, fontWeight: 700, color: '#1e293b' }}>{user?.credits}</p>
          </div>
        </div>
      </div>

      {data.tasks_urgent.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.05em' }}>🔴 Urgent — {data.tasks_urgent.length}</p>
          {data.tasks_urgent.map(t => (
            <div key={t.id} style={{ ...cardStyle, borderLeft: '4px solid #ef4444', background: '#fef2f2' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b' }}>{t.title}</p>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{t.visual_type} · {t.format} · <span style={{ color: '#0d9488', fontWeight: 500 }}>{getClientName(t.client_id)}</span></p>
              </div>
              <button onClick={() => handleGenerate(t)} style={{ background: '#0d9488', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>→ Générer</button>
            </div>
          ))}
        </div>
      )}

      {data.tasks_normal.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.05em' }}>🟠 À faire — {data.tasks_normal.length}</p>
          {data.tasks_normal.map(t => (
            <div key={t.id} style={{ ...cardStyle, borderLeft: '4px solid #f59e0b', background: '#fffbeb' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b' }}>{t.title}</p>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{t.visual_type} · {t.format} · <span style={{ color: '#0d9488', fontWeight: 500 }}>{getClientName(t.client_id)}</span></p>
              </div>
              <button onClick={() => handleGenerate(t)} style={{ background: '#0d9488', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>→ Générer</button>
            </div>
          ))}
        </div>
      )}

      {data.today.urgent === 0 && data.today.normal === 0 && data.late_count === 0 && (
        <div style={{ textAlign: 'center', padding: '64px 0', color: '#94a3b8' }}>
          <p style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</p>
          <p style={{ fontWeight: 600, color: '#475569' }}>Tout est à jour !</p>
          <p style={{ fontSize: '0.875rem', marginTop: '4px' }}>Aucune tâche pour aujourd'hui.</p>
          <button onClick={() => navigate('/generate')} style={{ marginTop: '20px', background: '#0d9488', color: '#fff', border: 'none', borderRadius: '10px', padding: '10px 20px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Générer un visuel libre</button>
        </div>
      )}
    </div>
  )
}
