import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useStore } from '../store'
import { jobsAPI, clientsAPI, projectsAPI, analyzeAPI, carouselAPI } from '../services/api'
import { useJobPoller } from '../hooks/useJobPoller'
import TextLayerEditor from '../components/TextLayerEditor'
import ImageCard from '../components/ImageCard'
import SlideCounter from '../components/SlideCounter'
import StylePreview from '../components/StylePreview'
import AvatarSelector from '../components/AvatarSelector'

const FORMAT_OPTIONS = [
  { key: 'instagram_square',   label: 'Instagram Carré 1080×1080' },
  { key: 'instagram_portrait', label: 'Instagram Portrait 1080×1350' },
  { key: 'instagram_story',    label: 'Instagram Story 1080×1920' },
  { key: 'facebook_post',      label: 'Facebook Post 1200×630' },
  { key: 'youtube_thumbnail',  label: 'YouTube Thumbnail 1280×720' },
  { key: 'linkedin_post',      label: 'LinkedIn Post 1200×627' },
  { key: 'tiktok_cover',       label: 'TikTok Cover 1080×1920' },
  { key: 'flyer_a4_portrait',  label: 'Flyer A4 Portrait' },
  { key: 'flyer_square',       label: 'Flyer Carré 2000×2000' },
]

const TYPES  = ['single', 'story', 'carousel', 'thumbnail', 'flyer']
const MODES  = [
  { value: 'create', label: '✨ Créer' },
  { value: 'clone',  label: '🎨 Cloner & Personnaliser' },
]

const card  = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }
const inp   = { width: '100%', padding: '10px 14px', border: '1px solid #e2e8f0', borderRadius: '10px', fontSize: '0.875rem', fontFamily: 'Inter, sans-serif', outline: 'none', color: '#1e293b', boxSizing: 'border-box' }
const lbl   = { display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#374151', marginBottom: '8px' }
const btnSm = (active) => ({
  padding: '8px 0', borderRadius: '10px', fontSize: '0.813rem', fontWeight: 500,
  border: `2px solid ${active ? '#0d9488' : '#e2e8f0'}`,
  background: active ? '#0d9488' : '#fff',
  color: active ? '#fff' : '#64748b', cursor: 'pointer',
})

export default function GeneratePage() {
  const { user, updateCredits } = useStore()
  const location = useLocation()
  const prefill  = location.state?.prefill || {}

  const [clients,   setClients]   = useState([])
  const [projects,  setProjects]  = useState([])
  const [clientId,  setClientId]  = useState(prefill.client_id  || '')
  const [projectId, setProjectId] = useState(prefill.project_id || '')
  const [taskId,    setTaskId]    = useState(prefill.task_id    || null)
  const [type,      setType]      = useState(prefill.type       || 'single')
  const [mode,      setMode]      = useState('create')
  const [formatKey, setFormatKey] = useState(prefill.format_key || 'instagram_square')
  const [slides,    setSlides]    = useState(8)
  const [subject,   setSubject]   = useState(prefill.subject    || '')
  
  // UX Unification States
  const [refFile, setRefFile] = useState(null)
  const [refImageUrl, setRefImageUrl] = useState('')
  const [refLoading, setRefLoading] = useState(false)
  
  const [photoUrl, setPhotoUrl] = useState('')

  const [briefLoading, setBriefLoading] = useState(false)

  const [userTexts,   setUserTexts]   = useState([])
  const [smartFields, setSmartFields] = useState({})
  const [modelProvider, setModelProvider] = useState(prefill.model_provider || 'google')
  const [activeClient, setActiveClient] = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [jobId,    setJobId]    = useState(null)

  // Smart Carousel States
  const [showSmartModal, setShowSmartModal] = useState(false)
  const [smartBriefData, setSmartBriefData] = useState(null)
  const [smartBriefLoading, setSmartBriefLoading] = useState(false)

  const job = useJobPoller(jobId)

  useEffect(() => { clientsAPI.list().then(r => setClients(r.data)).catch(() => {}) }, [])

  useEffect(() => {
    if (type === 'thumbnail') setFormatKey('youtube_thumbnail')
    if (type === 'story')     setFormatKey('instagram_story')
    if (type === 'flyer')     setFormatKey('flyer_a4_portrait')
  }, [type])

  useEffect(() => {
    if (clientId) {
      projectsAPI.listByClient(clientId).then(r => setProjects(r.data)).catch(() => {})
      setActiveClient(clients.find(c => c.id === clientId) || null)
    } else {
      setProjects([])
      setActiveClient(null)
    }
  }, [clientId, clients])

  useEffect(() => {
    if (job?.status === 'done' || job?.status === 'error') {
      setLoading(false)
      if (job.status === 'error') setError(job.error_msg || 'Erreur de génération')
    }
  }, [job?.status])

  // Handlers for integrated AI tools
  const handleAnalyzeReference = async () => {
    if (!refFile) return
    setRefLoading(true)
    try {
      const { data } = await analyzeAPI.analyzeVisual(refFile)
      setRefImageUrl(data.reference_image_url)
      // On extrait aussi le sujet principal s'il est vide
      if (!subject) setSubject(`Style visuel : ${data.analysis.visual_type}. ${data.analysis.detected_texts ? 'Textes: ' + data.analysis.detected_texts.join(', ') : ''}`)
    } catch (err) {
      alert("Erreur d'analyse : " + (err.response?.data?.detail || err.message))
    } finally {
        setRefLoading(false)
    }
  }

  // (validation photo déléguée au composant AvatarSelector)

  const handleGenerateBrief = async () => {
    if (!subject) {
      alert("Saisissez d'abord un sujet court pour que l'IA puisse générer le brief.")
      return
    }
    setBriefLoading(true)
    try {
      const { data } = await carouselAPI.generateBrief({
          subject: subject,
          client_id: clientId || null,
          slides_count: slides
      })
      setSubject(JSON.stringify(data, null, 2))
    } catch (err) {
      alert("Erreur de génération de brief : " + (err.response?.data?.detail || err.message))
    } finally {
      setBriefLoading(false)
    }
  }

  const creditsNeeded = type === 'carousel' ? slides : type === 'thumbnail' ? 2 : 1
  const canGenerate   = (user?.credits ?? 0) >= creditsNeeded && subject.trim() && !loading && (mode !== 'clone' || refImageUrl)

  const handleGenerate = async () => {
    // ---- 🪄 SMART CAROUSEL INTERCEPTOR ----
    const isCarouselIntent = /carrousel/i.test(subject) || /carousel/i.test(subject) || /slide/i.test(subject);
    const isAlreadyFormatted = subject.trim().startsWith('{');
    
    if (isCarouselIntent && !isAlreadyFormatted) {
      // Détecter le nombre de slides ("6 slides", "6 slide")
      const match = subject.match(/(\d+)\s*slides?/i);
      const detectedSlides = match ? parseInt(match[1], 10) : 5;
      
      setSmartBriefLoading(true);
      setShowSmartModal(true);
      setError('');
      
      try {
        const { data } = await carouselAPI.generateBrief({
            subject: subject,
            client_id: clientId || null,
            slides_count: detectedSlides
        });
        setSmartBriefData(data);
        setType('carousel');
        setSlides(detectedSlides);
      } catch (err) {
        alert("L'IA n'a pas pu créer le brief : " + (err.response?.data?.detail || err.message));
        setShowSmartModal(false);
      } finally {
        setSmartBriefLoading(false);
      }
      return; // On arrête là, la suite se fera via le bouton "Valider & Générer" du modal
    }
    // ---------------------------------------
    
    executeGeneration(subject);
  }

  const executeGeneration = async (finalSubject) => {
    setLoading(true); setError(''); setJobId(null)
    try {
      const { data } = await jobsAPI.create({
        client_id:           clientId  || null,
        project_id:          projectId || null,
        task_id:             taskId,
        type,
        mode,
        subject:             finalSubject.trim(),
        format_key:          formatKey,
        slides_count:        type === 'carousel' ? slides : 1,
        user_texts:          userTexts,
        has_text_overlay:    userTexts.length > 0,
        reference_image_url: mode === 'clone' && refImageUrl ? refImageUrl : null,
        personal_photo_url:  photoUrl || null,
        model_provider:      modelProvider,
      })
      setJobId(data.job_id)
      updateCredits(data.credits_remaining)
    } catch (err) {
      setError(err.response?.data?.detail || 'Erreur lors de la génération')
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
        {taskId ? '📋 Générer depuis le brief' : '✨ Générer un visuel'}
      </h1>

      {/* Client + Projet */}
      <div style={card}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={lbl}>Client</label>
            <select value={clientId} onChange={e => setClientId(e.target.value)} style={inp}>
              <option value="">Style libre</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>Projet</label>
            <select value={projectId} onChange={e => setProjectId(e.target.value)} style={inp} disabled={!clientId}>
              <option value="">Sans projet</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {activeClient && <StylePreview client={activeClient} />}

      {/* Mode */}
      <div style={card}>
        <label style={lbl}>Mode de génération</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {MODES.map(m => (
            <button key={m.value} onClick={() => setMode(m.value)} style={btnSm(mode === m.value)}>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Image de référence INVISIBLE API (Mode Cloner) */}
      {mode === 'clone' && (
        <div style={{ ...card, borderLeft: '4px solid #0ea5e9' }}>
          <label style={lbl}>🎨 Image source (Ex: design de Pinterest)</label>
          {refImageUrl ? (
            <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', padding: '12px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.875rem', color: '#0284c7', fontWeight: 600 }}>✅ ADN de l'image extrait et lié à la génération.</span>
              <button onClick={() => { setRefImageUrl(''); setRefFile(null) }} style={{ border: 'none', background: 'transparent', color: '#0ea5e9', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}>Changer</button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <input type="file" accept="image/*" onChange={e => setRefFile(e.target.files[0])} style={{ ...inp, flex: 1 }} />
              <button 
                onClick={handleAnalyzeReference} disabled={!refFile || refLoading}
                style={{ background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 16px', fontWeight: 600, cursor: (!refFile || refLoading) ? 'not-allowed' : 'pointer', opacity: (!refFile || refLoading) ? 0.6 : 1, whiteSpace: 'nowrap' }}
              >
                {refLoading ? 'Analyse Gemini...' : 'Extraire le Style'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Avatar — Sélecteur de visage réutilisable */}
      <div style={{ ...card, borderLeft: photoUrl ? '4px solid #10b981' : '4px solid #8b5cf6' }}>
        <label style={lbl}>👤 Insérer un avatar (optionnel)</label>
        {photoUrl && (
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '10px 14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.875rem', color: '#15803d', fontWeight: 600 }}>✅ Avatar sélectionné — prêt à être intégré dans la génération.</span>
            <button
              onClick={() => setPhotoUrl('')}
              style={{ border: 'none', background: 'transparent', color: '#15803d', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}
            >Désélectionner</button>
          </div>
        )}
        <AvatarSelector selectedUrl={photoUrl} onSelect={setPhotoUrl} />
      </div>

      {/* Type de visuel */}
      <div style={card}>
        <label style={lbl}>Type de visuel</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
          {TYPES.map(t => (
            <button key={t} onClick={() => setType(t)} style={btnSm(type === t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
          </div>
        </div>

        {/* Choix du Modèle */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginTop: 0 }}>🤖 Intelligence Artificielle</h3>
          <div style={{ display: 'flex', gap: '16px' }}>
            <label style={{ flex: 1, cursor: 'pointer', border: modelProvider === 'google' ? '2px solid #0d9488' : '1px solid #e2e8f0', padding: '12px', borderRadius: '8px', background: modelProvider === 'google' ? '#f0fdfa' : '#fff' }}>
              <input type="radio" name="provider" value="google" checked={modelProvider === 'google'} onChange={() => setModelProvider('google')} style={{ marginRight: '8px' }} />
              <strong>Google Gemini</strong>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Idéal pour le respect des consignes et du texte.</div>
            </label>
            <label style={{ flex: 1, cursor: 'pointer', border: modelProvider === 'huggingface' ? '2px solid #0d9488' : '1px solid #e2e8f0', padding: '12px', borderRadius: '8px', background: modelProvider === 'huggingface' ? '#f0fdfa' : '#fff' }}>
              <input type="radio" name="provider" value="huggingface" checked={modelProvider === 'huggingface'} onChange={() => setModelProvider('huggingface')} style={{ marginRight: '8px' }} />
              <strong>HF FLUX.1</strong>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Qualité photoréaliste et artistique supérieure.</div>
            </label>
          </div>
        </div>

        {/* Options de Format */}
      <div style={card}>
        <label style={lbl}>Format / Plateforme</label>
        <select value={formatKey} onChange={e => setFormatKey(e.target.value)} style={inp}>
          {FORMAT_OPTIONS.map(f => (
            <option key={f.key} value={f.key}>{f.label}</option>
          ))}
        </select>
      </div>

      {/* Slides (carousel) */}
      {type === 'carousel' && (
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
            <label style={{ ...lbl, marginBottom: 0 }}>Nombre de slides</label>
            <button 
              onClick={handleGenerateBrief} 
              disabled={briefLoading}
              style={{ background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, cursor: briefLoading ? 'progress' : 'pointer', opacity: briefLoading ? 0.7 : 1 }}
            >
              🪄 Générer un Brief depuis le sujet
            </button>
          </div>
          <SlideCounter value={slides} onChange={setSlides} />
        </div>
      )}

      {/* Sujet */}
      <div style={card}>
        <label style={lbl}>Décrivez votre visuel (ou saisissez un sujet pour le brief)</label>
        <textarea
          value={subject} onChange={e => setSubject(e.target.value)}
          maxLength={5000} rows={5}
          placeholder="Ex: Concert Gospel le 15 avril, 18h, église centrale..."
          style={{ ...inp, resize: 'vertical' }}
        />
        <p style={{ fontSize: '0.75rem', color: '#94a3b8', textAlign: 'right', marginTop: '4px' }}>
          {subject.length}/5000
        </p>
        {activeClient?.prompt_mere && (
          <div style={{ background: '#f0fdf4', borderRadius: '10px', padding: '10px', marginTop: '12px', border: '1px solid #bbf7d0' }}>
            <p style={{ fontSize: '0.7rem', fontWeight: 600, color: '#15803d', marginBottom: '4px' }}>Style actif — {activeClient.name}</p>
            <p style={{ fontSize: '0.75rem', color: '#166534', fontStyle: 'italic', lineHeight: '1.4' }}>
              {activeClient.prompt_mere.substring(0, 150)}{activeClient.prompt_mere.length > 150 ? '...' : ''}
            </p>
          </div>
        )}
      </div>

      {/* Textes sur image */}
      <div style={card}>
        <label style={lbl}>Textes spécifiques superposés (optionnel)</label>
        <TextLayerEditor layers={userTexts} onChange={setUserTexts} />
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '12px', padding: '14px', fontSize: '0.875rem' }}>
          {error}
        </div>
      )}

      {/* Bouton Générer */}
      <button
        onClick={handleGenerate}
        disabled={!canGenerate}
        style={{
          background: canGenerate ? 'linear-gradient(135deg, #0d9488, #059669)' : '#cbd5e1',
          color: '#fff', border: 'none', borderRadius: '12px',
          padding: '16px', fontSize: '1rem', fontWeight: 600,
          cursor: canGenerate ? 'pointer' : 'not-allowed',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {loading
          ? '⏳ Génération en cours...'
          : mode === 'clone' && !refImageUrl 
            ? 'Extraire le style d\'abord' 
            : `Générer — ${creditsNeeded} crédit${creditsNeeded > 1 ? 's' : ''}`}
      </button>

      {loading && (
        <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.875rem', padding: '12px' }}>
          Nano Banana est en train de créer votre visuel... 🎨
        </div>
      )}

      {job?.status === 'done' && job.result_urls?.length > 0 && (
        <ImageCard urls={job.result_urls} type={type} />
      )}

      {/* MODAL SMART CAROUSEL */}
      {showSmartModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '32px', width: '90%', maxWidth: '600px', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}>
            <h2 style={{ marginTop: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🪄 Préparation de votre Carrousel
            </h2>
            
            {smartBriefLoading ? (
              <div style={{ padding: '40px 0', textAlign: 'center', color: '#64748b' }}>
                <p style={{ fontSize: '1.1rem', fontWeight: 500 }}>Nano Banana analyse votre idée...</p>
                <p style={{ fontSize: '0.875rem' }}>Création du brief en cours</p>
              </div>
            ) : smartBriefData ? (
              <div>
                <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
                  <h3 style={{ margin: '0 0 12px 0', color: '#0d9488', fontSize: '1.1rem' }}>{smartBriefData.title || 'Brief Généré'}</h3>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    <span style={{ background: '#e0e7ff', color: '#4338ca', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600 }}>{smartBriefData.slides?.length || slides} slides</span>
                    {smartBriefData.global_style && <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem' }}>{smartBriefData.global_style}</span>}
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {smartBriefData.slides?.map((s, i) => (
                      <div key={i} style={{ background: '#fff', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', gap: '12px' }}>
                        <div style={{ background: '#0f172a', color: '#fff', width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.875rem', flexShrink: 0 }}>
                          {s.index || (i+1)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' }}>{s.title}</div>
                          {s.subtitle && <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '2px' }}>{s.subtitle}</div>}
                          {s.image_subject && <div style={{ color: '#0d9488', fontSize: '0.75rem', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>🖼️ {s.image_subject}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button onClick={() => setShowSmartModal(false)} style={{ padding: '12px 20px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontWeight: 600, cursor: 'pointer' }}>
                    Annuler
                  </button>
                  <button 
                    onClick={() => {
                      const finalJson = JSON.stringify(smartBriefData, null, 2);
                      setSubject(finalJson);
                      setShowSmartModal(false);
                      executeGeneration(finalJson);
                    }} 
                    style={{ padding: '12px 24px', borderRadius: '10px', border: 'none', background: '#0d9488', color: '#fff', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(13, 148, 136, 0.2)' }}
                  >
                    Valider & Générer ({slides} crédits)
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

    </div>
  )
}
