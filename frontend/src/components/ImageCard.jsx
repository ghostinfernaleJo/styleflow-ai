import { useState } from 'react'

export default function ImageCard({ urls = [], type }) {
  const [current, setCurrent] = useState(0)
  const isCarousel = urls.length > 1

  if (!urls.length) return null

  return (
    <div style={{ borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', background: '#fff' }}>
      <div style={{ position: 'relative' }}>
        <img
          src={urls[current]}
          alt={`Visuel ${current + 1}`}
          referrerPolicy="no-referrer"
          style={{ width: '100%', objectFit: 'contain', maxHeight: '400px', display: 'block' }}
        />
        {isCarousel && (
          <>
            <button
              onClick={() => setCurrent(i => Math.max(0, i - 1))}
              disabled={current === 0}
              style={{
                position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)',
                background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%',
                width: '32px', height: '32px', cursor: 'pointer', fontSize: '1.2rem',
                opacity: current === 0 ? 0.3 : 1
              }}>‹</button>
            <button
              onClick={() => setCurrent(i => Math.min(urls.length - 1, i + 1))}
              disabled={current === urls.length - 1}
              style={{
                position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)',
                background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%',
                width: '32px', height: '32px', cursor: 'pointer', fontSize: '1.2rem',
                opacity: current === urls.length - 1 ? 0.3 : 1
              }}>›</button>
            <div style={{ position: 'absolute', bottom: '8px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '4px' }}>
              {urls.map((_, i) => (
                <button key={i} onClick={() => setCurrent(i)}
                  style={{ width: '8px', height: '8px', borderRadius: '50%', border: 'none', cursor: 'pointer',
                    background: i === current ? '#fff' : 'rgba(255,255,255,0.4)' }} />
              ))}
            </div>
          </>
        )}
      </div>
      <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
          {isCarousel ? `Slide ${current + 1} / ${urls.length}` : type}
        </span>
        <a
          href={urls[current]}
          download={`styleflow_${type}_${current + 1}.jpg`}
          rel="noreferrer"
          target="_blank"
          style={{ fontSize: '0.8rem', background: '#0d9488', color: '#fff', padding: '6px 14px', borderRadius: '8px', textDecoration: 'none' }}>
          ⬇ Télécharger
        </a>
      </div>
    </div>
  )
}
