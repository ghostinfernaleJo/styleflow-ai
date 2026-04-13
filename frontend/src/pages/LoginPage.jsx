import { useState } from 'react'
import { useStore } from '../store'
import { useNavigate } from 'react-router-dom'

const inp = {
  width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0',
  borderRadius: '10px', fontSize: '0.9rem', fontFamily: 'Inter, sans-serif',
  outline: 'none', color: '#1e293b', background: '#fff'
}

export default function LoginPage() {
  const { login, register } = useStore()
  const navigate = useNavigate()

  const [mode, setMode]         = useState('login')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [name, setName]         = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (mode === 'login') await login(email, password)
      else                  await register(email, password, name)
      navigate('/')
    } catch (err) {
      const d = err.response?.data?.detail
      if (Array.isArray(d)) setError(d[0].msg || 'Erreur de validation')
      else if (typeof d === 'string') setError(d)
      else setError('Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f172a 0%, #134e4a 100%)', fontFamily: 'Inter, sans-serif'
    }}>
      <div style={{
        background: '#fff', borderRadius: '20px', padding: '40px', width: '100%', maxWidth: '420px',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f766e', letterSpacing: '-0.03em' }}>
            StyleFlow AI
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '4px' }}>
            {mode === 'login' ? 'Connectez-vous à votre espace' : 'Créez votre compte'}
          </p>
        </div>

        <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {mode === 'register' && (
            <input style={inp} type="text" placeholder="Votre nom" value={name}
              onChange={e => setName(e.target.value)} required />
          )}
          <input style={inp} type="email" placeholder="Email" value={email}
            onChange={e => setEmail(e.target.value)} required />
          <input style={inp} type="password" placeholder="Mot de passe" value={password}
            onChange={e => setPassword(e.target.value)} required />

          {error && (
            <p style={{ color: '#dc2626', fontSize: '0.8rem', background: '#fef2f2',
              padding: '10px 14px', borderRadius: '8px', border: '1px solid #fecaca' }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}
            style={{
              background: loading ? '#94a3b8' : '#0d9488', color: '#fff', border: 'none',
              borderRadius: '10px', padding: '14px', fontSize: '0.95rem', fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.2s',
              fontFamily: 'Inter, sans-serif'
            }}>
            {loading ? 'Chargement...' : (mode === 'login' ? 'Se connecter' : 'Créer le compte')}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: '#64748b' }}>
          {mode === 'login' ? "Pas encore de compte ? " : "Déjà un compte ? "}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
            style={{ color: '#0d9488', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
            {mode === 'login' ? "S'inscrire" : "Se connecter"}
          </button>
        </p>

        <p style={{ textAlign: 'center', marginTop: '12px', fontSize: '0.75rem', color: '#94a3b8' }}>
          Compte démo : <strong>demo@styleflow.ai</strong> / <strong>styleflow123</strong>
        </p>
      </div>
    </div>
  )
}
