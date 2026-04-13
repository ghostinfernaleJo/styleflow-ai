export default function StylePreview({ client }) {
  if (!client) return null
  const colors = [client.color_primary, client.color_secondary, client.color_accent].filter(Boolean)

  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px' }}>
      <p style={{ fontSize: '0.75rem', fontWeight: 500, color: '#64748b', marginBottom: '12px' }}>Style actif — {client.name}</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {client.logo_url && (
          <img src={client.logo_url} alt={client.name}
            style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'contain', background: '#f8fafc', border: '1px solid #f1f5f9' }} />
        )}
        <div style={{ display: 'flex', gap: '8px' }}>
          {colors.map((color, i) => (
            <div key={i} style={{ width: '24px', height: '24px', borderRadius: '50%', border: '1px solid #e2e8f0', backgroundColor: color }} title={color} />
          ))}
        </div>
        {client.font_primary && (
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{client.font_primary}</span>
        )}
      </div>
      {client.prompt_mere && (
        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '8px', fontStyle: 'italic', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          "{client.prompt_mere.substring(0, 120)}..."
        </p>
      )}
    </div>
  )
}
