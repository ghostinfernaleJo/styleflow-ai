import { useState, useRef, useEffect } from 'react'
import { useStore } from '../store'
import { chatAPI, clientsAPI, analyzeAPI, jobsAPI } from '../services/api'
import { useNavigate } from 'react-router-dom'
import ImageCard from '../components/ImageCard'

const cardStyle = { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', marginBottom: '8px' }
const btnStyle = { background: '#0d9488', color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 16px', cursor: 'pointer', fontWeight: 600 }
const inpStyle = { width: '100%', padding: '10px', border: '1px solid #e2e8f0', borderRadius: '8px', outline: 'none' }

// --- Widgets ---

function BriefWidget({ data, onAccept, onCancel }) {
  const [subject, setSubject] = useState(data.subject || '')
  const [slides, setSlides] = useState(data.slides_count || 8)
  const [format, setFormat] = useState(data.format_key || 'instagram_square')

  return (
    <div style={{ ...cardStyle, borderLeft: '4px solid #f59e0b' }}>
      <h4 style={{ margin: '0 0 12px 0', color: '#b45309' }}>🪄 Configuration du Brief Assistant</h4>
      <div style={{ display: 'grid', gap: '8px' }}>
        <input style={inpStyle} value={subject} onChange={e => setSubject(e.target.value)} placeholder="Sujet..." />
        <div style={{ display: 'flex', gap: '8px' }}>
          <input style={inpStyle} type="number" value={slides} onChange={e => setSlides(Number(e.target.value))} min={2} max={12} title="Slides" />
          <select style={inpStyle} value={format} onChange={e => setFormat(e.target.value)}>
             <option value="instagram_square">Instagram Carré</option>
             <option value="linkedin_post">LinkedIn</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
        <button style={btnStyle} onClick={() => onAccept({ subject, slides_count: slides, format_key: format })}>✅ Valider & Lancer</button>
        <button style={{ ...btnStyle, background: '#f1f5f9', color: '#64748b' }} onClick={onCancel}>Annuler</button>
      </div>
    </div>
  )
}

function GenerationLauncherWidget({ data, onLaunch }) {
  const [loading, setLoading] = useState(false)
  const [jobResult, setJobResult] = useState(null)
  
  const handleLaunch = async () => {
    setLoading(true)
    try {
      // In a real app we would use jobsAPI directly, or redirect to GeneratePage with prefill
      onLaunch(data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ ...cardStyle, borderLeft: '4px solid #10b981' }}>
      <h4 style={{ margin: '0 0 8px 0', color: '#047857' }}>🚀 Prêt à générer</h4>
      <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 12px 0' }}>
        Format: {data.format_key} | Type: {data.type} | Modèle: {data.model_provider === 'huggingface' ? 'FLUX.1 (HF)' : 'Gemini'}
      </p>
      <button style={{ ...btnStyle, background: '#10b981', width: '100%' }} onClick={handleLaunch} disabled={loading}>
        {loading ? 'Redirection...' : '✨ Lancer la génération (1 crédit)'}
      </button>
    </div>
  )
}


// --- Main Page ---

const TaskSelectorWidget = ({ data, onAction }) => {
  return (
    <div style={{ ...cardStyle, borderLeft: '4px solid #6366f1' }}>
      <h4 style={{ margin: '0 0 8px 0', color: '#4338ca' }}>🗓️ Tâches en attente</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
        {data.tasks.map(t => (
          <div key={t.id} style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', cursor: 'pointer' }} 
               onClick={() => onAction('select_task', t)}>
            <p style={{ fontWeight: 600, fontSize: '0.85rem', margin: 0 }}>{t.title}</p>
            <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '2px 0 0 0' }}>{t.visual_type} · {t.due_date}</p>
          </div>
        ))}
      </div>
      <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Clique sur une tâche pour lancer la configuration.</p>
    </div>
  )
}

export default function ChatPage() {
  const { user } = useStore()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([
    { role: 'model', content: "👋 Bonjour ! Je suis StyleFlow Studio, votre assistant IA de copie et direction artistique.\nQue voulez-vous créer aujourd'hui ?" }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  useEffect(() => { scrollToBottom() }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isTyping) return
    const userMsg = { role: 'user', content: input }
    const text = input.trim()
    setInput('')
    setMessages(prev => [...prev, userMsg])
    setIsTyping(true)

    try {
      const sanitizedHistory = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content || `[Widget: ${m.widgetType}]`,
        has_attachment: m.has_attachment || false
      }))
      const { data } = await chatAPI.interact({ messages: sanitizedHistory })
      if (data.type === 'message') {
        setMessages(prev => [...prev, { role: 'model', content: data.text }])
      } else if (data.type === 'widget') {
        setMessages(prev => [...prev, { role: 'model', isWidget: true, widgetType: data.widget_type, widgetData: data.data }])
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', content: "❌ Oups, j'ai eu un problème de connexion avec le serveur IA." }])
    } finally {
      setIsTyping(false)
    }
  }

  const handleWidgetAction = (action, widgetData) => {
    if (action === 'launch') {
      // Rediriger vers la page classique GenerationPage avec les bons paramètres pré-remplis
      navigate('/generate', {
        state: {
          prefill: {
            type: widgetData.slides_count > 1 ? 'carousel' : 'single',
            format_key: widgetData.format_key,
            subject: widgetData.subject,
            client_id: widgetData.client_id,
            model_provider: widgetData.model_provider
          }
        }
      })
    }
    
    if (action === 'select_task') {
      const task = widgetData
      const text = `Je veux m'occuper de la tâche : "${task.title}". C'est pour ${task.visual_type}. Voici le brief : ${task.brief}`
      setMessages(prev => [...prev, { role: 'user', content: text }])
      
      const sanitizedHistory = [...messages, { role: 'user', content: text }].map(m => ({
        role: m.role,
        content: m.content || `[Widget: ${m.widgetType}]`,
        has_attachment: m.has_attachment || false
      }))
      
      setIsTyping(true)
      chatAPI.interact({ messages: sanitizedHistory }).then(res => {
        setIsTyping(false)
        if (res.data.type === 'widget') {
          setMessages(prev => [...prev, { role: 'model', isWidget: true, widgetType: res.data.widget_type, widgetData: res.data.data }])
        } else {
          setMessages(prev => [...prev, { role: 'model', content: res.data.text }])
        }
      }).catch(() => {
        setIsTyping(false)
        setMessages(prev => [...prev, { role: 'model', content: "❌ Oups, j'ai eu un problème de connexion avec le serveur IA." }])
      })
    }
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', height: '80vh', display: 'flex', flexDirection: 'column', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
      <div style={{ padding: '16px 24px', background: '#fff', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a' }}>🤖 StyleFlow Studio (Beta)</h2>
        <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Propulsé par Gemini 2.5 Flash</span>
      </div>

      <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{
              maxWidth: '85%',
              padding: m.isWidget ? '0' : '12px 16px',
              borderRadius: '16px',
              borderBottomLeftRadius: m.role === 'model' ? '4px' : '16px',
              borderBottomRightRadius: m.role === 'user' ? '4px' : '16px',
              background: m.isWidget ? 'transparent' : m.role === 'user' ? '#0d9488' : '#fff',
              color: m.isWidget ? 'inherit' : m.role === 'user' ? '#fff' : '#1e293b',
              boxShadow: m.isWidget ? 'none' : '0 2px 4px rgba(0,0,0,0.02)',
              border: m.isWidget ? 'none' : m.role === 'model' ? '1px solid #e2e8f0' : 'none',
              fontSize: '0.95rem',
              lineHeight: '1.5',
              whiteSpace: 'pre-wrap'
            }}>
              {m.isWidget ? (
                (() => {
                  switch (m.widgetType) {
                    case 'brief_editor':
                      return <BriefWidget data={m.widgetData} onAccept={(d) => handleWidgetAction('launch', d)} onCancel={() => {}} />
                    case 'generation_launcher':
                      return <GenerationLauncherWidget data={m.widgetData} onLaunch={(d) => handleWidgetAction('launch', d)} />
                    case 'task_selector':
                      return <TaskSelectorWidget data={m.widgetData} onAction={(actionType, d) => handleWidgetAction(actionType, d)} />
                    case 'client_selector':
                      return (
                        <div style={{ ...cardStyle }}>
                          <p>Veuillez spécifier le client dans votre texte, le sélecteur visuel est en cours de création.</p>
                        </div>
                      )
                    default:
                      return null
                  }
                })()
              ) : (
                m.content
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div style={{ alignSelf: 'flex-start', background: '#fff', padding: '12px 16px', borderRadius: '16px', border: '1px solid #e2e8f0', color: '#94a3b8', fontSize: '0.85rem' }}>
            L'assistant réfléchit...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '16px', background: '#fff', borderTop: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '0 16px', fontSize: '1.25rem', cursor: 'grab', color: '#64748b' }} title="Bientôt: Uploader une image de référence">📎</button>
          <input
            style={{ ...inpStyle, flex: 1, borderRadius: '12px', padding: '14px 16px', fontSize: '1rem' }}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Ex: Fais-moi un carrousel LinkedIn de 6 slides sur le marketing..."
            disabled={isTyping}
          />
          <button style={{ ...btnStyle, borderRadius: '12px', padding: '0 24px', fontSize: '1rem' }} onClick={handleSend} disabled={isTyping || !input.trim()}>
            Envoyer
          </button>
        </div>
      </div>
    </div>
  )
}
