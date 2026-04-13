import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../store'

const NAV = [
  { to: '/',         label: '🏠 Tableau de bord', badge: true },
  { to: '/chat',     label: '🤖 Studio Chat (Nouveau)' },
  { to: '/generate', label: '✨ Générer Classique' },
  { to: '/carousel', label: '🎠 Templates Carousel' },
  { to: '/clients',  label: '🏢 Clients' },
  { to: '/projects', label: '🖼️ Projets' },
  { to: '/calendar', label: '🗓️ Calendrier' },
]

export default function Layout() {
  const { user, logout, todayCount } = useStore()
  const navigate = useNavigate()

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      <aside style={{
        width: '240px', background: '#fff', borderRight: '1px solid #e2e8f0',
        display: 'flex', flexDirection: 'column', padding: '20px 0', flexShrink: 0
      }}>
        <div style={{ padding: '0 20px 24px', borderBottom: '1px solid #f1f5f9', marginBottom: '12px' }}>
          <p style={{ fontWeight: 800, color: '#0f766e', fontSize: '1.25rem', letterSpacing: '-0.02em' }}>StyleFlow</p>
          <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px', fontWeight: 600, textTransform: 'uppercase' }}>Intelligence Visuelle v3.0</p>
        </div>

        <nav style={{ flex: 1, overflowY: 'auto' }}>
          {NAV.map(({ to, label, badge }) => (
            <NavLink key={to} to={to} end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 20px', fontSize: '0.9rem',
                borderLeft: `3px solid ${isActive ? '#0d9488' : 'transparent'}`,
                background: isActive ? '#f0fdfa' : 'transparent',
                color: isActive ? '#0d9488' : '#64748b',
                fontWeight: isActive ? 600 : 500,
                textDecoration: 'none', transition: 'all 0.1s',
              })}>
              <span>{label}</span>
              {badge && todayCount > 0 && (
                <span style={{ background: '#ef4444', color: '#fff', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '99px', minWidth: '18px', textAlign: 'center' }}>
                  {todayCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div style={{ margin: '0 16px 16px', padding: '16px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div>
              <p style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600 }}>MON SOLDE</p>
              <p style={{ fontSize: '0.6rem', color: '#0d9488', fontWeight: 700, textTransform: 'uppercase' }}>
                PALIER {user?.tier || 'FREE'}
              </p>
            </div>
            <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0d9488' }}>{user?.credits ?? 0}</p>
          </div>
          <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden', marginBottom: '12px' }}>
            <div style={{
              height: '100%', background: '#0d9488', borderRadius: '3px', transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              width: `${Math.min(100, ((user?.credits || 0) / (user?.tier === 'pro' ? 500 : user?.tier === 'starter' ? 30 : 2)) * 100)}%`
            }} />
          </div>
          {user?.tier !== 'pro' && (
            <button style={{
              width: '100%', padding: '8px', background: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)',
              color: '#fff', border: 'none', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 600,
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(13, 148, 136, 0.2)'
            }}>
              🚀 Passer à Pro
            </button>
          )}
        </div>

        <div style={{ padding: '16px 20px', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#0d9488', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem' }}>
              {user?.name?.[0] || 'U'}
            </div>
            {user?.tier === 'pro' && (
              <div title="Membre Pro" style={{ position: 'absolute', bottom: -2, right: -2, background: '#fbbf24', border: '2px solid #fff', borderRadius: '50%', width: '12px', height: '12px' }} />
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
            <button onClick={() => { logout(); navigate('/login') }}
              style={{ fontSize: '0.7rem', color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              Déconnexion
            </button>
          </div>
        </div>

      </aside>

      <main style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
        <Outlet />
      </main>
    </div>
  )
}
