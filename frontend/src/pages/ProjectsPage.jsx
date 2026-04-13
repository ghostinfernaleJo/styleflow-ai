import { useState, useEffect } from 'react'
import { jobsAPI, projectsAPI, clientsAPI } from '../services/api'
import { buildFilename } from '../utils/filename'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'

const card = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }
const btn = { border: '1px solid #e2e8f0', borderRadius: '8px', padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, background: '#fff', cursor: 'pointer', color: '#64748b' }

export default function ProjectsPage() {
  const [clients, setClients] = useState([])
  const [projects, setProjects] = useState([])
  const [jobs, setJobs]         = useState([])
  const [selectedClient, setSelectedClient] = useState('')
  const [selectedProject, setSelectedProject] = useState('')
  const [selectedJobs, setSelectedJobs]       = useState([])
  const [downloading, setDownloading]         = useState(false)

  useEffect(() => {
    clientsAPI.list().then(r => setClients(r.data))
    loadJobs()
  }, [])

  useEffect(() => {
    if (selectedClient) projectsAPI.listByClient(selectedClient).then(r => setProjects(r.data))
    else setProjects([])
    loadJobs()
  }, [selectedClient, selectedProject])

  const loadJobs = () => {
    jobsAPI.list({ client_id: selectedClient, project_id: selectedProject }).then(r => setJobs(r.data))
  }

  const toggleSelect = (id) => {
    setSelectedJobs(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const handleDownload = async () => {
    if (selectedJobs.length === 0) return
    setDownloading(true)
    const zip = new JSZip()
    const jobsToDownload = jobs.filter(j => selectedJobs.includes(j.id))

    for (const job of jobsToDownload) {
      const client = clients.find(c => c.id === job.client_id)
      const project = projects.find(p => p.id === job.project_id)
      
      for (let i = 0; i < job.result_urls.length; i++) {
        const url = job.result_urls[i]
        const name = buildFilename({
          clientName: client?.name,
          projectName: project?.name,
          type: job.type,
          format: job.format,
          index: i + 1
        })
        try {
          const resp = await fetch(url)
          const blob = await resp.blob()
          zip.file(name, blob)
        } catch (e) { console.error('Erreur téléchargement', url) }
      }
    }

    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, `StyleFlow_Export_${new Date().toISOString().slice(0, 10)}.zip`)
    setDownloading(false)
  }

  const updateAnnotation = async (id, val) => {
    await jobsAPI.annotate(id, val)
    setJobs(jobs.map(j => j.id === id ? { ...j, annotation: val } : j))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>🖼️ Projets & Galerie</h1>
        {selectedJobs.length > 0 && (
          <button onClick={handleDownload} disabled={downloading} style={{ background: '#0d9488', color: '#fff', border: 'none', borderRadius: '10px', padding: '10px 20px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
            {downloading ? 'Préparation...' : `Télécharger ZIP (${selectedJobs.length})`}
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <select value={selectedClient} onChange={e => { setSelectedClient(e.target.value); setSelectedProject(''); }} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.875rem' }}>
          <option value="">Tous les clients</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={selectedProject} onChange={e => setSelectedProject(e.target.value)} disabled={!selectedClient} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.875rem' }}>
          <option value="">Tous les projets</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {jobs.filter(j => j.status === 'done').map(j => (
          <div key={j.id} style={{ ...card, border: selectedJobs.includes(j.id) ? '2px solid #0d9488' : '1px solid #e2e8f0' }}>
            <div style={{ position: 'relative', aspectRatio: j.format === '9:16' ? '9/16' : (j.format === '16:9' ? '16/9' : '1/1'), background: '#f1f5f9' }}>
              <img src={j.result_urls[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <input type="checkbox" checked={selectedJobs.includes(j.id)} onChange={() => toggleSelect(j.id)} style={{ position: 'absolute', top: '12px', right: '12px', width: '20px', height: '20px', cursor: 'pointer' }} />
              {j.result_urls.length > 1 && (
                <div style={{ position: 'absolute', bottom: '12px', right: '12px', background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem' }}>
                  +{j.result_urls.length - 1} images
                </div>
              )}
            </div>
            <div style={{ padding: '12px' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>{j.type} · {j.format}</p>
              <p style={{ fontSize: '0.8rem', color: '#1e293b', marginTop: '4px', height: '2.4em', overflow: 'hidden' }}>{j.prompt}</p>
              <input value={j.annotation || ''} onChange={e => updateAnnotation(j.id, e.target.value)} placeholder="Ajouter une note..." style={{ width: '100%', border: 'none', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px', fontSize: '0.75rem', marginTop: '10px', outline: 'none' }} />
            </div>
          </div>
        ))}
      </div>
      
      {jobs.length === 0 && (
        <div style={{ textAlign: 'center', padding: '100px 0', border: '2px dashed #e2e8f0', borderRadius: '24px', color: '#94a3b8' }}>
          Aucun visuel généré pour ce filtre.
        </div>
      )}
    </div>
  )
}
