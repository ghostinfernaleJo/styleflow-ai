import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import { editorialAPI, clientsAPI } from '../services/api'

const card = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }

export default function CalendarPage() {
  const navigate = useNavigate()
  const [tasks, setTasks]       = useState([])
  const [clients, setClients]   = useState([])
  const [view, setView]         = useState('list') // list | month
  const [importing, setImporting] = useState(false)
  const [parsedTasks, setParsedTasks] = useState(null)
  const [selectedDate, setSelectedDate] = useState(new Date())

  const load = () => {
    editorialAPI.list().then(r => setTasks(r.data))
    clientsAPI.list().then(r => setClients(r.data))
  }
  useEffect(() => { load() }, [])

  const handleFileUpload = async (file) => {
    setImporting(true)
    try {
      const { data } = await editorialAPI.parse(file)
      setParsedTasks(data.tasks)
    } catch (err) { alert('Erreur lors du parsing du document') }
    finally { setImporting(false) }
  }

  const confirmImport = async () => {
    await editorialAPI.confirmImport(parsedTasks)
    setParsedTasks(null)
    load()
  }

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

  const getClientName = (id) => clients.find(c => c.id === id)?.name || '?'

  const filteredTasks = tasks.filter(t => {
    if (view === 'list') return true
    const d = new Date(t.due_date)
    return d.getDate() === selectedDate.getDate() && d.getMonth() === selectedDate.getMonth() && d.getFullYear() === selectedDate.getFullYear()
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>📅 Calendrier Éditorial</h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <label style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '8px 16px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', color: '#64748b' }}>
            {importing ? 'Analyse...' : '📎 Importer Brief (Word/PDF)'}
            <input type="file" hidden onChange={e => handleFileUpload(e.target.files[0])} accept=".docx,.pdf,.xlsx,.xls" />
          </label>
          <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '10px', padding: '4px' }}>
            <button onClick={() => setView('list')} style={{ border: 'none', background: view === 'list' ? '#fff' : 'transparent', padding: '6px 16px', borderRadius: '7px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', color: view === 'list' ? '#0f172a' : '#64748b' }}>Liste</button>
            <button onClick={() => setView('month')} style={{ border: 'none', background: view === 'month' ? '#fff' : 'transparent', padding: '6px 16px', borderRadius: '7px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', color: view === 'month' ? '#0f172a' : '#64748b' }}>Mois</button>
          </div>
        </div>
      </div>

      {parsedTasks && (
        <div style={{ ...card, border: '2px solid #0d9488', background: '#f0fdfa' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '16px' }}>📋 Validation de l'import (Gemini)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto', marginBottom: '16px' }}>
            {parsedTasks.map((t, i) => (
              <div key={i} style={{ background: '#fff', padding: '12px', borderRadius: '8px', border: '1px solid #99f6e4', display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{t.title}</p>
                  <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{t.due_date} · {t.visual_type} · {t.client_name || 'Client inconnu'}</p>
                </div>
                <span style={{ fontSize: '0.7rem', background: '#ccfbf1', color: '#0d9488', padding: '2px 8px', borderRadius: '99px', alignSelf: 'center' }}>Validé</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={confirmImport} style={{ background: '#0d9488', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Confirmer l'import</button>
            <button onClick={() => setParsedTasks(null)} style={{ background: 'transparent', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 20px', fontSize: '0.875rem', cursor: 'pointer' }}>Annuler</button>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: view === 'month' ? '300px 1fr' : '1fr', gap: '24px' }}>
        {view === 'month' && (
          <div>
            <Calendar onChange={setSelectedDate} value={selectedDate} locale="fr-FR" tileClassName={({ date }) => {
              const hasTask = tasks.some(t => new Date(t.due_date).toDateString() === date.toDateString())
              return hasTask ? 'has-task' : null
            }} />
            <style>{`.has-task { background: #ccfbf1 !important; color: #0d9488 !important; font-weight: 700 !important; border-radius: 8px; }`}</style>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#475569' }}>
            {view === 'month' ? `Échéances du ${selectedDate.toLocaleDateString('fr-FR')}` : 'Toutes les échéances'}
          </h2>
          {filteredTasks.map(t => (
            <div key={t.id} style={{ ...card, padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ textAlign: 'center', minWidth: '50px' }}>
                <p style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>{new Date(t.due_date).toLocaleDateString('fr-FR', { month: 'short' })}</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>{new Date(t.due_date).getDate()}</p>
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>{t.title}</p>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{getClientName(t.client_id)} · {t.visual_type}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '0.7rem', padding: '4px 10px', borderRadius: '99px', background: t.status === 'done' ? '#dcfce7' : '#fef3c7', color: t.status === 'done' ? '#166534' : '#92400e', fontWeight: 600 }}>
                  {t.status === 'done' ? 'Livré' : 'À faire'}
                </span>
                {t.status !== 'done' && (
                  <button onClick={() => handleGenerate(t)} style={{ background: '#0d9488', color: '#fff', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                    → Générer
                  </button>
                )}
              </div>
            </div>
          ))}
          {filteredTasks.length === 0 && <p style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', fontSize: '0.875rem' }}>Aucune tâche sur cette période.</p>}
        </div>
      </div>
    </div>
  )
}
