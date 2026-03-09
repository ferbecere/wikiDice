// CardModal: recibe `cardsPromise` (ya iniciado) en vez de disparar el fetch aquí.
// Si llega antes de abrir el modal → sin skeleton. Si no → skeleton normal.

import { useEffect, useState } from 'react'

const TYPE_META = {
  event: { label: 'Event',  color: '#4a9eff', bg: 'rgba(74,158,255,.12)' },
  birth: { label: 'Birth',  color: '#4fcf70', bg: 'rgba(79,207,112,.12)' },
  death: { label: 'Death',  color: '#e06c75', bg: 'rgba(224,108,117,.12)' },
}

function TypeBadge({ type }) {
  const meta = TYPE_META[type] ?? { label: type, color: '#888', bg: 'rgba(136,136,136,.1)' }
  return (
    <span style={{
      padding: '2px 8px', borderRadius: 4,
      fontSize: '.62rem', letterSpacing: '.1em', textTransform: 'uppercase',
      color: meta.color, background: meta.bg,
      border: `1px solid ${meta.color}33`,
      fontFamily: 'var(--font-mono)',
    }}>{meta.label}</span>
  )
}

function SidePanel({ card, onClose }) {
  if (!card) return null
  return (
    <div style={{
      width: 300, flexShrink: 0,
      background: 'var(--surface2)',
      border: '1px solid var(--border)',
      borderRadius: 8,
      display: 'flex', flexDirection: 'column',
      animation: 'slideIn .22s ease',
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0,
      }}>
        <TypeBadge type={card.type} />
        <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:'1rem' }}>✕</button>
      </div>
      <div style={{ padding:'14px 16px', overflowY:'auto', flex: 1 }}>
        <h3 style={{ fontFamily:'var(--font-display)', fontSize:'1.05rem', color:'var(--text)', lineHeight:1.3, marginBottom:10 }}>
          {card.title}
        </h3>
        {card.text && (
          <div style={{
            padding:'8px 10px', background:'rgba(201,168,76,.06)',
            border:'1px solid var(--gold-dim)', borderRadius:6,
            fontSize:'.74rem', color:'var(--gold)', lineHeight:1.6, marginBottom:12, fontStyle:'italic',
          }}>{card.text}</div>
        )}
        <p style={{ fontSize:'.78rem', color:'var(--text-muted)', lineHeight:1.7 }}>{card.extract}</p>
        <a href={card.url} target="_blank" rel="noopener noreferrer" style={{
          display:'inline-flex', alignItems:'center', gap:6,
          marginTop:18, padding:'7px 14px',
          border:'1px solid var(--border)', borderRadius:6,
          color:'var(--text-muted)', fontSize:'.73rem',
          letterSpacing:'.08em', textDecoration:'none',
          transition:'border-color .2s, color .2s',
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='var(--gold-dim)'; e.currentTarget.style.color='var(--gold)' }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-muted)' }}
        >↗ Open on Wikipedia</a>
      </div>
    </div>
  )
}

export default function CardModal({ year, cardsPromise, onSelect, onClose }) {
  const [cards, setCards]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [side, setSide]       = useState(null)

  // Consumimos la promise que el padre ya inició (puede estar resuelta o no)
  useEffect(() => {
    setSide(null)
    setLoading(true)
    setError(null)
    cardsPromise
      .then(data => {
        setCards(data)
        if (data.length === 0) setError('No results found for this year. Try rerolling.')
      })
      .catch(err => setError(`Could not load data: ${err.message}`))
      .finally(() => setLoading(false))
  }, [cardsPromise])

  useEffect(() => {
    const h = e => {
      if (e.key === 'Escape') { if (side) setSide(null); else onClose() }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose, side])

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal-inner fade-enter" style={{ maxWidth: side ? 1200 : 960 }}>

        <p className="modal-title">Articles for <span>{year}</span></p>

        {loading && (
          <div>
            <p style={{ fontSize:'.78rem', color:'var(--text-muted)', textAlign:'center', marginBottom:12 }}>
              Fetching from Wikipedia…
            </p>
            <div className="loading-cards">
              {[1,2,3,4].map(i => <div key={i} className="card-skeleton" />)}
            </div>
          </div>
        )}

        {error && <p style={{ color:'var(--danger)', fontSize:'.85rem', textAlign:'center', padding:'20px 0' }}>{error}</p>}

        {!loading && cards.length > 0 && (
          <div style={{ display:'flex', gap:16, width:'100%' }}>
            <div style={{ display:'flex', gap:12, flex:1 }}>
              {cards.map(card => (
                <article key={card.id} className="wiki-card" style={{ flex:1, position:'relative' }}
                  onClick={() => onSelect(card)}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:8 }}>
                    <span className="card-year">{card.year}</span>
                    <TypeBadge type={card.type} />
                  </div>
                  <h3 className="card-title">{card.title}</h3>
                  {card.text && (
                    <p style={{
                      fontSize:'.7rem', color:'var(--gold-dim)', fontStyle:'italic',
                      lineHeight:1.5, borderLeft:'2px solid var(--gold-dim)',
                      paddingLeft:8, marginBottom:4,
                    }}>
                      {card.text.slice(0,120)}{card.text.length > 120 ? '…' : ''}
                    </p>
                  )}
                  <p className="card-extract">{card.extract}</p>
                  <div style={{ display:'flex', gap:8, marginTop:'auto', paddingTop:10 }}
                       onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => setSide(p => p?.id === card.id ? null : card)}
                      style={{
                        flex:1, padding:'6px 0', background:'transparent',
                        border:'1px solid var(--border)', borderRadius:4,
                        color:'var(--text-muted)', fontSize:'.68rem',
                        letterSpacing:'.08em', cursor:'pointer',
                        transition:'border-color .2s, color .2s',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor='var(--gold-dim)'; e.currentTarget.style.color='var(--gold)' }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-muted)' }}
                    >
                      {side?.id === card.id ? '← close' : 'read more'}
                    </button>
                    <a href={card.url} target="_blank" rel="noopener noreferrer"
                      style={{
                        padding:'6px 10px', background:'transparent',
                        border:'1px solid var(--border)', borderRadius:4,
                        color:'var(--text-muted)', fontSize:'.68rem',
                        textDecoration:'none', cursor:'pointer',
                        transition:'border-color .2s, color .2s',
                      }}
                      onClick={e => e.stopPropagation()}
                      onMouseEnter={e => { e.currentTarget.style.borderColor='var(--gold-dim)'; e.currentTarget.style.color='var(--gold)' }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-muted)' }}
                      title="Open on Wikipedia"
                    >↗</a>
                  </div>
                  <span className="card-select-hint" style={{ marginTop:6 }}>↩ Select this card</span>
                </article>
              ))}
            </div>
            {side && <SidePanel card={side} onClose={() => setSide(null)} />}
          </div>
        )}

        {/* ← cambio de texto */}
        <button className="modal-close" onClick={onClose}>✕ close to re-roll</button>
      </div>
    </div>
  )
}
