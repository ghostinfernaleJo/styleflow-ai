import { useState, useEffect } from 'react'
import { jobsAPI } from '../services/api'
import ImageCard   from '../components/ImageCard'

const FILTERS = ['tous', 'done', 'pending', 'error']
const STATUS_STYLE = {
  done:       { background: '#f0fdfa', color: '#0f766e' },
  pending:    { background: '#fffbeb', color: '#b45309' },
  processing: { background: '#eff6ff', color: '#1d4ed8' },
  error:      { background: '#fef2f2', color: '#dc2626' },
}

export default function JobsPage() {
  const [jobs,   setJobs]   = useState([])
  const [filter, setFilter] = useState('tous')
  const [open,   setOpen]   = useState(null)

  useEffect(() => { jobsAPI.list().then(r => setJobs(r.data)) }, [])

  const filtered = filter === 'tous' ? jobs : jobs.filter(j => j.status === filter)

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>🕐 Historique des jobs</h1>

      <div style={{ display: 'flex', gap: '8px' }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: '6px 16px', borderRadius: '20px', fontSize: '0.875rem', border: 'none',
              background: filter === f ? '#0d9488' : '#f1f5f9',
              color: filter === f ? '#fff' : '#64748b',
              cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'Inter, sans-serif'
            }}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', overflow: 'hidden' }}>
        {filtered.map(j => (
          <div key={j.id}>
            <div
              onClick={() => setOpen(open === j.id ? null : j.id)}
              style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px', borderBottom: '1px solid #f8fafc', cursor: 'pointer' }}>
              {j.result_urls?.[0]
                ? <img src={j.result_urls[0]} alt="" style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }} />
                : <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: '#f1f5f9', flexShrink: 0 }} />
              }
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '0.875rem', color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.prompt}</p>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>
                  {j.type} · {j.credits_used} crédit(s) · {new Date(j.created_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <span style={{ fontSize: '0.75rem', padding: '4px 12px', borderRadius: '20px', fontWeight: 500, flexShrink: 0, ...(STATUS_STYLE[j.status] || {}) }}>
                {j.status}
              </span>
            </div>
            {open === j.id && j.result_urls?.length > 0 && (
              <div style={{ padding: '16px 20px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                <ImageCard urls={j.result_urls} type={j.type} />
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <p style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', fontSize: '0.875rem' }}>Aucun job trouvé.</p>
        )}
      </div>
    </div>
  )
}
