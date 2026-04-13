import { useState } from 'react'
import { analyzeAPI } from '../services/api'

const cardStyle = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '24px' }

export default function AnalyzePage() {
  const [clonerFile, setClonerFile] = useState(null)
  const [clonerResult, setClonerResult] = useState(null)
  const [clonerLoading, setClonerLoading] = useState(false)
  
  const [photoFile, setPhotoFile] = useState(null)
  const [photoResult, setPhotoResult] = useState(null)
  const [photoLoading, setPhotoLoading] = useState(false)

  const handleClonerAnalyze = async () => {
    if (!clonerFile) return
    setClonerLoading(true)
    setClonerResult(null)
    try {
      const { data } = await analyzeAPI.uploadReference(clonerFile)
      setClonerResult(data)
    } catch (err) {
      alert("Erreur lors de l'analyse : " + (err.response?.data?.detail || err.message))
    } finally {
      setClonerLoading(false)
    }
  }

  const handlePhotoValidate = async () => {
    if (!photoFile) return
    setPhotoLoading(true)
    setPhotoResult(null)
    try {
      const { data } = await analyzeAPI.validatePhoto(photoFile)
      setPhotoResult(data)
    } catch (err) {
      alert("Erreur de validation : " + (err.response?.data?.detail || err.message))
    } finally {
      setPhotoLoading(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    alert("URL copiée dans le presse-papier !")
  }

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>🔍 Analyseur Visuel (Gemini 2.5 Flash)</h1>
      <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
        Cet outil utilise l'IA pour extraire l'ADN visuel d'une image existante (Mode Cloner) ou valider une photo personnelle avant de l'intégrer dans une génération.
      </p>

      {/* ───────────────────────────────────────────────────────── */}
      {/* MODE CLONER */}
      {/* ───────────────────────────────────────────────────────── */}
      <div style={{ ...cardStyle, borderLeft: '4px solid #0ea5e9' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#0369a1', marginBottom: '8px' }}>🎨 Extraire l'ADN Visuel (Mode Cloner)</h2>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '16px' }}>
          Uploadez une image d'inspiration (ex: Pinterest). L'IA en extraira les couleurs, les textes, la composition, et vous donnera une URL à coller dans la page de génération.
        </p>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <input 
            type="file" 
            accept="image/*" 
            onChange={e => setClonerFile(e.target.files[0])} 
            style={{ flex: 1, padding: '10px', border: '1px dashed #cbd5e1', borderRadius: '8px' }}
          />
          <button 
            onClick={handleClonerAnalyze} 
            disabled={!clonerFile || clonerLoading}
            style={{ 
              background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: '8px', 
              padding: '12px 24px', fontWeight: 600, cursor: (!clonerFile || clonerLoading) ? 'not-allowed' : 'pointer',
              opacity: (!clonerFile || clonerLoading) ? 0.6 : 1
            }}
          >
            {clonerLoading ? 'Analyse en cours...' : '🧠 Analyser l\'image'}
          </button>
        </div>

        {clonerResult && (
          <div style={{ marginTop: '24px', background: '#f0f9ff', padding: '16px', borderRadius: '12px', border: '1px solid #bae6fd' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0284c7' }}>✅ Analyse terminée</h3>
              <button 
                onClick={() => copyToClipboard(clonerResult.reference_image_url)}
                style={{ background: '#fff', border: '1px solid #0ea5e9', color: '#0ea5e9', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
              >
                📋 Copier l'URL
              </button>
            </div>
            
            <p style={{ fontSize: '0.75rem', fontFamily: 'monospace', background: '#fff', padding: '8px', borderRadius: '6px', marginBottom: '16px', overflowWrap: 'break-word', border: '1px solid #e0f2fe' }}>
              {clonerResult.reference_image_url}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#38bdf8', textTransform: 'uppercase' }}>Structure Visuelle</p>
                <p style={{ fontSize: '0.875rem', color: '#334155' }}>Type : {clonerResult.analysis.visual_type}</p>
                <p style={{ fontSize: '0.875rem', color: '#334155' }}>Cible : {clonerResult.analysis.audience}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#38bdf8', textTransform: 'uppercase' }}>Textes Détectés</p>
                <ul style={{ paddingLeft: '16px', margin: '4px 0', fontSize: '0.875rem', color: '#334155' }}>
                  {clonerResult.analysis.detected_texts?.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────── */}
      {/* VALIDATION PHOTO PERSONNELLE */}
      {/* ───────────────────────────────────────────────────────── */}
      <div style={{ ...cardStyle, borderLeft: '4px solid #8b5cf6' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#5b21b6', marginBottom: '8px' }}>👤 Valider une photo personnelle</h2>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '16px' }}>
          Avant d'utiliser une photo personnelle dans une génération, Gemini doit vérifier que le visage est bien visible et de bonne qualité.
        </p>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <input 
            type="file" 
            accept="image/*" 
            onChange={e => setPhotoFile(e.target.files[0])} 
            style={{ flex: 1, padding: '10px', border: '1px dashed #cbd5e1', borderRadius: '8px' }}
          />
          <button 
            onClick={handlePhotoValidate} 
            disabled={!photoFile || photoLoading}
            style={{ 
              background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: '8px', 
              padding: '12px 24px', fontWeight: 600, cursor: (!photoFile || photoLoading) ? 'not-allowed' : 'pointer',
              opacity: (!photoFile || photoLoading) ? 0.6 : 1
            }}
          >
            {photoLoading ? 'Vérification...' : '🔍 Vérifier la photo'}
          </button>
        </div>

        {photoResult && (
          <div style={{ marginTop: '24px', background: photoResult.is_valid ? '#f5f3ff' : '#fef2f2', padding: '16px', borderRadius: '12px', border: `1px solid ${photoResult.is_valid ? '#ddd6fe' : '#fecaca'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: photoResult.is_valid ? '#6d28d9' : '#b91c1c' }}>
                {photoResult.is_valid ? '✅ Photo Validée !' : '❌ Photo Rejetée'}
              </h3>
              {photoResult.is_valid && (
                <button 
                  onClick={() => copyToClipboard(photoResult.photo_url)}
                  style={{ background: '#fff', border: '1px solid #8b5cf6', color: '#8b5cf6', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  📋 Copier l'URL
                </button>
              )}
            </div>
            
            <p style={{ fontSize: '0.875rem', color: '#334155', fontWeight: 500 }}>
              {photoResult.feedback}
            </p>

            {photoResult.is_valid && (
              <p style={{ fontSize: '0.75rem', fontFamily: 'monospace', background: '#fff', padding: '8px', borderRadius: '6px', marginTop: '16px', overflowWrap: 'break-word', border: '1px solid #ede9fe' }}>
                {photoResult.photo_url}
              </p>
            )}
            
            {!photoResult.is_valid && (
              <p style={{ fontSize: '0.875rem', color: '#b91c1c', marginTop: '12px', fontWeight: 600 }}>
                💡 Veuillez utiliser une photo avec un éclairage de face, sans lunettes de soleil, non coupée.
              </p>
            )}
          </div>
        )}
      </div>

    </div>
  )
}
