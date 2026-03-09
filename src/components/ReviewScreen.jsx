// ReviewScreen.jsx
// Muestra las cartas en el orden que el jugador las dejó,
// alternando: [carta] [conexión] [carta] [conexión] [carta] …
// Si no hay texto de conexión entre dos cartas, esa carta se "desactiva" (gris).

const TYPE_META = {
  event: { label: 'Event',  color: '#4a9eff' },
  birth: { label: 'Birth',  color: '#4fcf70' },
  death: { label: 'Death',  color: '#e06c75' },
}

function TypeBadge({ type }) {
  const meta = TYPE_META[type] ?? { label: type, color: '#888' }
  return (
    <span style={{
      padding: '1px 7px', borderRadius: 3,
      fontSize: '.58rem', letterSpacing: '.1em', textTransform: 'uppercase',
      color: meta.color, border: `1px solid ${meta.color}44`,
      background: `${meta.color}11`, fontFamily: 'var(--font-mono)',
    }}>{meta.label}</span>
  )
}

// Tarjeta de evento/personaje
function WikiCard({ card, dimmed }) {
  return (
    <div style={{
      flex: '0 0 180px',
      background: dimmed ? 'transparent' : 'var(--surface)',
      border: `1px solid ${dimmed ? 'var(--border)' : 'var(--gold-dim)'}`,
      borderRadius: 8,
      padding: '14px 14px',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      opacity: dimmed ? 0.35 : 1,
      transition: 'opacity .3s, border-color .3s',
      minHeight: 200,
      filter: dimmed ? 'grayscale(1)' : 'none',
    }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:6 }}>
        <span style={{ fontFamily:'var(--font-mono)', fontSize:'.6rem', color:'var(--gold-dim)', letterSpacing:'.12em' }}>
          {card.year}
        </span>
        {card.type && <TypeBadge type={card.type} />}
      </div>
      <h4 style={{
        fontFamily: 'var(--font-display)', fontSize: '.88rem', fontWeight: 700,
        color: 'var(--text)', lineHeight: 1.25,
      }}>{card.title}</h4>
      {card.text && (
        <p style={{
          fontSize: '.65rem', color: 'var(--gold)', fontStyle: 'italic',
          lineHeight: 1.5, borderLeft: '2px solid var(--gold-dim)',
          paddingLeft: 7, padding: '4px 4px 4px 7px',
          background: 'rgba(201,168,76,.05)', borderRadius: '0 4px 4px 0',
        }}>
          {card.text.slice(0, 100)}{card.text.length > 100 ? '…' : ''}
        </p>
      )}
      <p style={{
        fontSize: '.7rem', color: 'var(--text-muted)', lineHeight: 1.6,
        flex: 1,
        overflow: 'hidden',
        display: '-webkit-box',
        WebkitLineClamp: 5,
        WebkitBoxOrient: 'vertical',
      }}>
        {card.extract}
      </p>
      <a href={card.url} target="_blank" rel="noopener noreferrer"
        style={{
          fontSize: '.62rem', color: 'var(--text-muted)', textDecoration: 'none',
          borderTop: '1px solid var(--border)', paddingTop: 6,
          transition: 'color .2s',
        }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--gold)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
      >↗ Wikipedia</a>
    </div>
  )
}

// Tarjeta de conexión: texto que el jugador escribió entre dos cartas
function ConnCard({ text }) {
  const empty = !text?.trim()
  return (
    <div style={{
      flex: '0 0 160px',
      border: `1px dashed ${empty ? 'var(--border)' : 'var(--gold-dim)'}`,
      borderRadius: 8,
      padding: '14px 14px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 10,
      background: empty ? 'transparent' : 'rgba(201,168,76,.04)',
      opacity: empty ? 0.4 : 1,
      minHeight: 200,
    }}>
      {empty ? (
        <span style={{ fontSize: '.7rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center' }}>
          no connection
        </span>
      ) : (
        <>
          <div style={{
            width: 24, height: 24, borderRadius: '50%',
            background: 'var(--gold)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '.75rem', color: 'var(--bg)', flexShrink: 0,
          }}>↔</div>
          <p style={{
            fontSize: '.76rem', color: 'var(--text)', lineHeight: 1.6,
            textAlign: 'center', fontStyle: 'italic',
          }}>
            {text}
          </p>
        </>
      )}
    </div>
  )
}

// ── Arrow between elements ──
function Arrow({ active }) {
  return (
    <div style={{
      flex: '0 0 28px',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: active ? 'var(--gold-dim)' : 'var(--border)',
      fontSize: '1.1rem',
      transition: 'color .3s',
    }}>→</div>
  )
}

export default function ReviewScreen({ columns, links, onNewGame }) {
  const linkKey = i => `${i}-${i+1}`

  // Construimos la secuencia de elementos:
  // carta0 → conn0 → carta1 → conn1 → carta2 → …
  const items = []
  columns.forEach((col, i) => {
    const prevLink = i > 0 ? links[linkKey(i-1)] : null
    const hasLink  = !!prevLink?.trim()

    // La carta se "apaga" si no está conectada a ninguno de sus vecinos
    const nextLink = links[linkKey(i)]
    const connected = (i === 0 && !!nextLink?.trim()) ||
                      (i === columns.length - 1 && hasLink) ||
                      (hasLink || !!nextLink?.trim())

    items.push({ type: 'card', card: col.card, dimmed: !connected })
    if (i < columns.length - 1) {
      items.push({ type: 'arrow', active: !!links[linkKey(i)]?.trim() })
      items.push({ type: 'conn',  text: links[linkKey(i)], idx: i })
      items.push({ type: 'arrow', active: !!links[linkKey(i)]?.trim() })
    }
  })

  const filledLinks = Object.values(links).filter(v => v?.trim()).length

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: '100%', padding: '20px 24px 16px', gap: 16, overflow: 'hidden',
    }}>

      {/* Header */}
      <div style={{ textAlign: 'center', flexShrink: 0 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontStyle: 'italic', color: 'var(--amber)' }}>
          Game Review
        </h2>
        <p style={{ fontSize: '.74rem', color: 'var(--text-muted)', marginTop: 3 }}>
          {filledLinks} of {columns.length - 1} connections established
        </p>
      </div>

      {/* Board */}
      <div style={{
        flex: 1, overflow: 'hidden',
        display: 'flex', alignItems: 'center',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'stretch',
          gap: 0,
          width: '100%',
          height: '100%',
          maxHeight: 360,
        }}>
          {items.map((item, idx) => {
            if (item.type === 'card')  return <WikiCard key={idx} card={item.card} dimmed={item.dimmed} />
            if (item.type === 'conn')  return <ConnCard key={idx} text={item.text} />
            if (item.type === 'arrow') return <Arrow    key={idx} active={item.active} />
            return null
          })}
        </div>
      </div>

      {/* CTA */}
      <div style={{ display:'flex', justifyContent:'center', flexShrink:0 }}>
        <button className="finish-btn" onClick={onNewGame}>
          New Game
        </button>
      </div>
    </div>
  )
}
