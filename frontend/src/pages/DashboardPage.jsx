import { useState, useEffect } from 'react'
import { useStore }            from '../store'
import { jobsAPI, clientsAPI } from '../services/api'
import { Link }                from 'react-router-dom'

const STATUS_STYLE = {
  done:       { background: '#f0fdfa', color: '#0f766e' },
  pending:    { background: '#fffbeb', color: '#b45309' },
  processing: { background: '#eff6ff', color: '#1d4ed8' },
  error:      { background: '#fef2f2', color: '#dc2626' },
}

const card = {
  background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '20px'
}

export default function DashboardPage() {
  const { user }                = useStore()
  const [jobs, setJobs]         = useState([])
  const [clientCount, setCount] = useState(0)

  useEffect(() => {
    jobsAPI.list().then(r => setJobs(r.data))
    clientsAPI.list().then(r => setCount(r.data.length))
  }, [])

  const doneJobs    = jobs.filter(j => j.status === 'done').length
  const now         = new Date()
  const thisMonth   = jobs.filter(j => {
    const d = new Date(j.created_at)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const creditsUsed = thisMonth.reduce((a, j) => a + j.credits_used, 0)

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
          Bonjour, {user?.name?.split(' ')[0]} 👋
        </h1>
        <Link to="/generate" style={{
          background: '#0d9488', color: '#fff', padding: '10px 20px',
          borderRadius: '10px', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600
        }}>
          ✨ Générer un visuel
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' }}>
        {[
          { label: 'Crédits restants', value: user?.credits ?? '...', color: '#0f766e' },
          { label: 'Visuels générés',  value: doneJobs,               color: '#1e293b' },
          { label: 'Crédits ce mois',  value: creditsUsed,            color: '#1e293b' },
          { label: 'Clients actifs',   value: clientCount,            color: '#1e293b' },
        ].map(({ label, value, color }) => (
          <div key={label} style={card}>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '4px' }}>{label}</p>
            <p style={{ fontSize: '1.75rem', fontWeight: 700, color }}>{value}</p>
          </div>
        ))}
      </div>

      <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontWeight: 600, color: '#1e293b' }}>Dernières générations</h2>
          <Link to="/jobs" style={{ fontSize: '0.8rem', color: '#0d9488', textDecoration: 'none' }}>Voir tout →</Link>
        </div>
        {jobs.slice(0, 5).map(j => (
          <div key={j.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 20px', borderBottom: '1px solid #f8fafc' }}>
            {j.result_urls?.[0]
              ? <img src={j.result_urls[0]} alt="" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
              : <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: '#f1f5f9' }} />
            }
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '0.875rem', color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.prompt}</p>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>{j.type} · {j.credits_used} crédit(s)</p>
            </div>
            <span style={{ fontSize: '0.75rem', padding: '4px 10px', borderRadius: '20px', fontWeight: 500, ...(STATUS_STYLE[j.status] || {}) }}>
              {j.status}
            </span>
          </div>
        ))}
        {jobs.length === 0 && (
          <p style={{ textAlign: 'center', padding: '32px', color: '#94a3b8', fontSize: '0.875rem' }}>
            Aucune génération. <Link to="/generate" style={{ color: '#0d9488' }}>Créer votre premier visuel</Link>
          </p>
        )}
      </div>
    </div>
  )
}
