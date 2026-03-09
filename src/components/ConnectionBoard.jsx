import { useState, useRef } from 'react'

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
    }}>
      {meta.label}
    </span>
  )
}

export default function ConnectionBoard({ cards, onFinish }) {
  const [columns, setColumns] = useState(cards.map(c => ({ card: c })))
  const [links, setLinks]     = useState({})
  const [openLink, setOpenLink] = useState(null)
  const dragSrc = useRef(null)

  // ── Drag & drop ──
  function onDragStart(e, i) {
    dragSrc.current = i
    setTimeout(() => e.target.style.opacity = '0.4', 0)
  }
  function onDragEnd(e) {
    e.target.style.opacity = '1'
    dragSrc.current = null
  }
  function onDragOver(e) { e.preventDefault() }
  function onDrop(e, destIdx) {
    e.preventDefault()
    const srcIdx = dragSrc.current
    if (srcIdx === null || srcIdx === destIdx) return
    setColumns(prev => {
      const next = [...prev]
      ;[next[srcIdx], next[destIdx]] = [next[destIdx], next[srcIdx]]
      return next
    })
  }

  // ── Links ──
  const linkKey = i => `${i}-${i + 1}`
  const setLink = (i, val) => setLinks(prev => ({ ...prev, [linkKey(i)]: val }))

  return (
    <div style={{
      display: 'grid',
      gridTemplateRows: 'auto 1fr auto',
      height: '100%',
      padding: '16px 20px 12px',
      gap: 12,
      overflow: 'hidden',
    }}>

      {/* Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontStyle: 'italic', color: 'var(--amber)' }}>
          Connect your cards
        </h2>
        <p style={{ fontSize: '.72rem', color: 'var(--text-muted)', marginTop: 3 }}>
          Drag to reorder · Click <strong style={{ color: 'var(--gold)' }}>⊕</strong> between cards to write a connection
        </p>
      </div>

      {/* Board */}
      <div style={{ display: 'flex', gap: 0, height: '100%', overflow: 'hidden' }}>
        {columns.map((col, i) => {
          const card = col.card
          return (
            <div key={i} style={{ display: 'flex', flex: 1, minWidth: 0 }}>

              {/* ── Card column ── */}
              <div
                style={{ flex: 1, padding: '6px 6px', minWidth: 0, borderRadius: 8, transition: 'background .2s' }}
                onDragOver={onDragOver}
                onDrop={e => onDrop(e, i)}
              >
                <div
                  draggable
                  onDragStart={e => onDragStart(e, i)}
                  onDragEnd={onDragEnd}
                  style={{
                    height: '100%',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    padding: '14px 16px',
                    cursor: 'grab',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    overflowY: 'auto',
                    transition: 'border-color .2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--gold-dim)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  {/* Top row: year + type */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '.62rem', color: 'var(--gold-dim)', letterSpacing: '.12em' }}>
                      {card.year}
                    </span>
                    {card.type && <TypeBadge type={card.type} />}
                  </div>

                  {/* Title */}
                  <h4 style={{
                    fontFamily: 'var(--font-display)', fontSize: '.95rem', fontWeight: 700,
                    color: 'var(--text)', lineHeight: 1.25, flexShrink: 0,
                  }}>
                    {card.title}
                  </h4>

                  {/* Historical context from the year article */}
                  {card.text && (
                    <p style={{
                      fontSize: '.7rem', color: 'var(--gold)', fontStyle: 'italic',
                      lineHeight: 1.55, borderLeft: '2px solid var(--gold-dim)',
                      paddingLeft: 9, flexShrink: 0,
                      background: 'rgba(201,168,76,.05)',
                      borderRadius: '0 4px 4px 0',
                      padding: '6px 6px 6px 9px',
                    }}>
                      {card.text}
                    </p>
                  )}

                  {/* Divider */}
                  <div style={{ borderTop: '1px solid var(--border)', flexShrink: 0 }} />

                  {/* Full extract — no clamp, scrollable with the card */}
                  <p style={{
                    fontSize: '.76rem', color: 'var(--text-muted)',
                    lineHeight: 1.7, flex: 1,
                  }}>
                    {card.extract}
                  </p>

                  {/* Footer: Wikipedia link */}
                  <a
                    href={card.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      fontSize: '.65rem', color: 'var(--text-muted)',
                      textDecoration: 'none', letterSpacing: '.07em',
                      borderTop: '1px solid var(--border)', paddingTop: 8, flexShrink: 0,
                      transition: 'color .2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--gold)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                  >
                    ↗ Open on Wikipedia
                  </a>
                </div>
              </div>

              {/* ── Connector ── */}
              {i < columns.length - 1 && (
                <div style={{
                  width: 44, flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative',
                }}>
                  {/* vertical line */}
                  <div style={{
                    position: 'absolute', top: 0, bottom: 0, left: '50%',
                    width: 1, background: 'var(--border)', transform: 'translateX(-50%)',
                  }} />

                  <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <button
                      onClick={() => setOpenLink(prev => prev === i ? null : i)}
                      title="Add connection"
                      style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: links[linkKey(i)] ? 'var(--gold)' : 'var(--surface2)',
                        border: `1px solid ${links[linkKey(i)] ? 'var(--gold)' : 'var(--border)'}`,
                        color: links[linkKey(i)] ? 'var(--bg)' : 'var(--gold-dim)',
                        fontSize: '.75rem', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'background .2s, border-color .2s, color .2s',
                      }}
                    >
                      {links[linkKey(i)] ? '✓' : '⊕'}
                    </button>

                    {/* link preview label */}
                    {links[linkKey(i)] && !openLink === i && (
                      <span style={{
                        writingMode: 'vertical-rl', fontSize: '.6rem',
                        color: 'var(--gold-dim)', maxHeight: 80,
                        overflow: 'hidden', textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}>
                        {links[linkKey(i)]}
                      </span>
                    )}

                    {/* Popover editor */}
                    {openLink === i && (
                      <div style={{
                        position: 'absolute', top: 30, left: '50%', transform: 'translateX(-50%)',
                        width: 210, background: 'var(--surface2)',
                        border: '1px solid var(--gold-dim)', borderRadius: 8,
                        padding: 12, zIndex: 20,
                        boxShadow: '0 8px 32px rgba(0,0,0,.5)',
                      }}>
                        <p style={{ fontSize: '.6rem', color: 'var(--gold-dim)', letterSpacing: '.1em', marginBottom: 6 }}>
                          CONNECTION
                        </p>
                        <textarea
                          autoFocus
                          rows={4}
                          placeholder="What links these two cards?"
                          value={links[linkKey(i)] ?? ''}
                          onChange={e => setLink(i, e.target.value)}
                          onBlur={() => setOpenLink(null)}
                          style={{
                            width: '100%', background: 'var(--bg)',
                            border: '1px solid var(--border)', borderRadius: 4,
                            color: 'var(--text)', fontFamily: 'var(--font-body)',
                            fontSize: '.78rem', padding: '8px', resize: 'none', outline: 'none',
                            lineHeight: 1.6,
                          }}
                        />
                        <p style={{ fontSize: '.58rem', color: 'var(--text-muted)', marginTop: 5 }}>
                          Click outside to save
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Finish */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button className="finish-btn" onClick={() => onFinish({ columns, links })}>
          Finish & Review
        </button>
      </div>
    </div>
  )
}
