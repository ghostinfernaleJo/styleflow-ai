import { useState, useEffect } from 'react'
import { carouselAPI, clientsAPI } from '../services/api'
import { useNavigate } from 'react-router-dom'

const cardStyle = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }
const inpStyle = { width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: '10px', fontSize: '0.875rem', fontFamily: 'Inter, sans-serif', outline: 'none', color: '#1e293b', boxSizing: 'border-box' }
const lblStyle = { display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#374151', marginBottom: '8px' }

export default function CarouselPage() {
  const navigate = useNavigate()
  const [clients, setClients] = useState([])
  
  // Section Brief
  const [briefSubject, setBriefSubject] = useState('')
  const [briefClient, setBriefClient] = useState('')
  const [briefSlides, setBriefSlides] = useState(8)
  const [briefLoading, setBriefLoading] = useState(false)
  const [generatedBrief, setGeneratedBrief] = useState(null)

  // Section Template
  const [templateName, setTemplateName] = useState('')
  const [templateClient, setTemplateClient] = useState('')
  const [templateFiles, setTemplateFiles] = useState([])
  const [templateLoading, setTemplateLoading] = useState(false)
  const [templateResult, setTemplateResult] = useState(null)
  
  const [templatesList, setTemplatesList] = useState([])

  useEffect(() => {
    clientsAPI.list().then(r => setClients(r.data)).catch(() => {})
    loadTemplates()
  }, [])

  const loadTemplates = () => carouselAPI.listTemplates().then(r => setTemplatesList(r.data)).catch(() => {})

  const handleGenerateBrief = async () => {
    if (!briefSubject) return
    setBriefLoading(true)
    setGeneratedBrief(null)
    try {
      const { data } = await carouselAPI.generateBrief({
        subject: briefSubject,
        client_id: briefClient || null,
        slides_count: briefSlides
      })
      setGeneratedBrief(data)
    } catch (err) {
      alert("Erreur génération brief: " + (err.response?.data?.detail || err.message))
    } finally {
      setBriefLoading(false)
    }
  }

  const handleAnalyzeTemplate = async () => {
    if (templateFiles.length === 0 || !templateName) return
    setTemplateLoading(true)
    try {
      const filesArray = Array.from(templateFiles)
      const { data } = await carouselAPI.analyzeTemplate(filesArray)
      
      // Auto-save the template
      await carouselAPI.saveTemplate({
        name: templateName,
        client_id: templateClient || null,
        slides: data.slides,
        style_prompt: data.style_prompt,
        color_palette: data.color_palette,
        dimensions: data.dimensions
      })
      
      setTemplateResult(data)
      setTemplateName('')
      setTemplateFiles([])
      loadTemplates()
      alert("Template analysé et sauvegardé avec succès ! 🎉")
    } catch (err) {
      alert("Erreur analyse template: " + (err.response?.data?.detail || err.message))
    } finally {
      setTemplateLoading(false)
    }
  }

  const sendBriefToGeneration = () => {
    navigate('/generate', {
      state: {
        prefill: {
          type: 'carousel',
          client_id: briefClient,
          subject: JSON.stringify(generatedBrief, null, 2),
        }
      }
    })
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>🎠 Carousel Intelligent (Gemini 2.5)</h1>
      <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
        Générez des briefs stratégiques complets ou analysez vos meilleurs templates existants pour les réutiliser.
      </p>

      {/* ───────────────────────────────────────────────────────── */}
      {/* 1. GÉNÉRER UN BRIEF */}
      {/* ───────────────────────────────────────────────────────── */}
      <div style={{ ...cardStyle, borderLeft: '4px solid #10b981' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#047857', marginBottom: '16px' }}>📝 Générer un Brief Carousel</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={lblStyle}>Sujet</label>
            <input value={briefSubject} onChange={e => setBriefSubject(e.target.value)} placeholder="Ex: 5 astuces SEO" style={inpStyle} />
          </div>
          <div>
            <label style={lblStyle}>Style Client</label>
            <select value={briefClient} onChange={e => setBriefClient(e.target.value)} style={inpStyle}>
              <option value="">Générique</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={lblStyle}>Slides</label>
            <input type="number" min="2" max="12" value={briefSlides} onChange={e => setBriefSlides(Number(e.target.value))} style={inpStyle} />
          </div>
        </div>

        <button 
          onClick={handleGenerateBrief} 
          disabled={!briefSubject || briefLoading}
          style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', padding: '12px 24px', fontWeight: 600, cursor: (!briefSubject || briefLoading) ? 'not-allowed' : 'pointer', opacity: (!briefSubject || briefLoading) ? 0.6 : 1 }}
        >
          {briefLoading ? 'Génération IA en cours...' : '✨ Générer le brief'}
        </button>

        {generatedBrief && (
          <div style={{ marginTop: '24px', background: '#f0fdf4', padding: '16px', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#15803d' }}>{generatedBrief.title}</h3>
              <button 
                onClick={sendBriefToGeneration}
                style={{ background: '#059669', border: 'none', color: '#fff', borderRadius: '6px', padding: '8px 16px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
              >
                ➡️ Utiliser ce brief pour générer
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {generatedBrief.slides?.map((slide, i) => (
                <div key={i} style={{ background: '#fff', padding: '12px', borderRadius: '8px', border: '1px solid #dcfce7' }}>
                  <span style={{ fontSize: '0.7rem', background: '#10b981', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontWeight: 700, marginRight: '8px' }}>
                    Slide {slide.index}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#047857', textTransform: 'uppercase' }}>{slide.role}</span>
                  <p style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b', marginTop: '4px' }}>{slide.title}</p>
                  {slide.body && <p style={{ fontSize: '0.875rem', color: '#475569', marginTop: '4px' }}>{slide.body}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────── */}
      {/* 2. ANALYSER & SAUVEGARDER UN TEMPLATE */}
      {/* ───────────────────────────────────────────────────────── */}
      <div style={{ ...cardStyle, borderLeft: '4px solid #f59e0b' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#b45309', marginBottom: '16px' }}>📥 Ajouter un Template Visuel</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 2fr', gap: '16px', marginBottom: '16px', alignItems: 'end' }}>
          <div>
            <label style={lblStyle}>Nom du Template *</label>
            <input value={templateName} onChange={e => setTemplateName(e.target.value)} placeholder="Ex: Carousel Éducatif Noir/Orange" style={inpStyle} />
          </div>
          <div>
            <label style={lblStyle}>Client rattaché</label>
            <select value={templateClient} onChange={e => setTemplateClient(e.target.value)} style={inpStyle}>
              <option value="">Générique</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={lblStyle}>Images (Slides 1 à N) *</label>
            <input type="file" multiple accept="image/*" onChange={e => setTemplateFiles(e.target.files)} style={inpStyle} />
          </div>
        </div>

        <button 
          onClick={handleAnalyzeTemplate} 
          disabled={!templateName || templateFiles.length === 0 || templateLoading}
          style={{ background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '8px', padding: '12px 24px', fontWeight: 600, cursor: (!templateName || templateFiles.length === 0 || templateLoading) ? 'not-allowed' : 'pointer', opacity: (!templateName || templateFiles.length === 0 || templateLoading) ? 0.6 : 1 }}
        >
          {templateLoading ? 'Analyse Gemini en cours...' : '🔄 Analyser & Sauvegarder Template'}
        </button>
      </div>

      {/* ───────────────────────────────────────────────────────── */}
      {/* 3. LISTE DES TEMPLATES */}
      {/* ───────────────────────────────────────────────────────── */}
      {templatesList.length > 0 && (
        <div style={cardStyle}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#0f172a', marginBottom: '16px' }}>📚 Vos Templates Sauvegardés</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
            {templatesList.map(t => (
              <div key={t.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column' }}>
                <p style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>{t.name}</p>
                <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '12px' }}>{t.dimensions} • {t.slides_count} slides</p>
                <div style={{ display: 'flex', gap: '4px', overflowX: 'auto', marginBottom: '12px' }}>
                  {t.preview_urls?.map((url, i) => (
                    <img key={i} src={url} alt={`Slide ${i}`} style={{ height: '40px', width: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
                  ))}
                </div>
                <button 
                  onClick={() => {
                    setBriefClient(t.client_id || '')
                    // Note: Here we would ideally set the template in the brief generation
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  style={{ marginTop: 'auto', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', padding: '8px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Générer un brief avec ce style
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}
