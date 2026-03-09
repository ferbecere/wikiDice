// Dice.jsx
// Flujo al pulsar Roll:
//   1. Animación: ciclan valores aleatorios 800 ms
//   2. Se fijan los dados → onResultFixed(result) → padre empieza fetch de Wikipedia
//   3. Aparece el año con fade-in
//   4. Pausa de 1.5 s → onRoll(result) → padre abre el modal
//      (si el fetch ya terminó, el modal abre con datos; si no, abre con skeleton)

import { useState, useEffect, useRef } from 'react'

const MIN_YEAR = 1
const MAX_YEAR = 2025

export function rollDice() {
  let year, d3, d10
  do {
    d3  = Math.floor(Math.random() * 3)
    d10 = [0, 1, 2].map(() => Math.floor(Math.random() * 10))
    year = d3 * 1000 + d10[0] * 100 + d10[1] * 10 + d10[2]
  } while (year < MIN_YEAR || year > MAX_YEAR)
  return { d3, d10, year }
}

// ── Pip layouts (grid 3×3) ───────────────────────────────────────────────────
const CELL = { tl:0, tc:1, tr:2, ml:3, mc:4, mr:5, bl:6, bc:7, br:8 }
const PIP_MAP = {
  0: [],
  1: ['mc'],
  2: ['tr','bl'],
  3: ['tr','mc','bl'],
  4: ['tl','tr','bl','br'],
  5: ['tl','tr','mc','bl','br'],
  6: ['tl','tr','ml','mr','bl','br'],
  7: ['tl','tr','ml','mc','mr','bl','br'],
  8: ['tl','tc','tr','ml','mr','bl','bc','br'],
  9: ['tl','tc','tr','ml','mc','mr','bl','bc','br'],
}

function PipFace({ value, size = 64, pipSize = 8, color = 'var(--text)' }) {
  const active = new Set((PIP_MAP[value] ?? []).map(k => CELL[k]))
  return (
    <div style={{
      width: size, height: size,
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gridTemplateRows: 'repeat(3, 1fr)',
      padding: size * 0.14,
      gap: 2,
      boxSizing: 'border-box',
    }}>
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {active.has(i) && (
            <div style={{
              width: pipSize, height: pipSize,
              borderRadius: '50%',
              background: color,
              boxShadow: `0 0 4px ${color}66`,
            }} />
          )}
        </div>
      ))}
    </div>
  )
}

function Die({ value, isD3, label, rolling }) {
  const size   = isD3 ? 56 : 68
  const pipSize = isD3 ? 6 : 9
  const color  = isD3 ? 'var(--gold)' : 'var(--text)'
  const border = isD3 ? 'var(--gold-dim)' : 'var(--border)'
  const bg     = isD3 ? 'var(--surface)' : 'var(--surface2)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div
        className={rolling ? 'rolling' : ''}
        style={{
          width: size, height: size,
          background: bg,
          border: `1px solid ${border}`,
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: rolling ? `0 0 16px ${color}33` : 'none',
          transition: 'box-shadow .2s',
        }}
      >
        <PipFace value={value ?? 0} size={size} pipSize={pipSize} color={color} />
      </div>
      <span style={{
        fontSize: '.6rem', color: 'var(--text-muted)',
        letterSpacing: '.1em', textTransform: 'uppercase',
        fontFamily: 'var(--font-mono)',
      }}>
        {label}
      </span>
    </div>
  )
}

// ── Componente principal ─────────────────────────────────────────────────────
// onResultFixed(result) → disparado cuando los pips se fijan (inicio del prefetch)
// onRoll(result)        → disparado 1.5 s después (abrir modal)
export default function Dice({ values, onResultFixed, onRoll, disabled }) {
  const [display, setDisplay]       = useState(values ?? { d3: 1, d10: [1,1,1], year: null })
  const [rolling, setRolling]       = useState(false)
  const [yearVisible, setYearVisible] = useState(!!values?.year)
  const animRef = useRef(null)

  useEffect(() => {
    if (values?.year != null) { setDisplay(values); setYearVisible(true) }
  }, [values])

  function handleRoll() {
    if (disabled || rolling) return

    const result = rollDice()
    setRolling(true)
    setYearVisible(false)

    const INTERVAL = 80
    const DURATION = 800
    let elapsed = 0

    animRef.current = setInterval(() => {
      elapsed += INTERVAL
      setDisplay({
        d3:  Math.floor(Math.random() * 3),
        d10: [0,1,2].map(() => Math.floor(Math.random() * 10)),
        year: null,
      })

      if (elapsed >= DURATION) {
        clearInterval(animRef.current)
        setDisplay(result)
        setRolling(false)

        setTimeout(() => {
          setYearVisible(true)
          // ← prefetch arranca aquí, en cuanto el año es visible
          onResultFixed?.(result)

          // Abrimos el modal 1.5 s después
          setTimeout(() => onRoll(result), 1500)
        }, 120)
      }
    }, INTERVAL)
  }

  useEffect(() => () => clearInterval(animRef.current), [])

  const { d3, d10 } = display

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap: 32 }}>

      {/* Año */}
      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: '4.5rem', fontWeight: 700,
        color: 'var(--amber)', letterSpacing: '.15em',
        minHeight: 72, display: 'flex', alignItems: 'center',
        opacity: yearVisible ? 1 : 0,
        transform: yearVisible ? 'translateY(0)' : 'translateY(-8px)',
        transition: 'opacity .5s ease, transform .5s ease',
      }}>
        {display.year ?? ''}
      </div>

      {/* Dados */}
      <div style={{ display:'flex', alignItems:'flex-start', gap: 12 }}>
        <Die value={d3} isD3 label="millennium" rolling={rolling} />

        <div style={{ fontFamily:'var(--font-mono)', fontSize:'1.2rem', color:'var(--gold-dim)', marginTop: 18, padding:'0 4px' }}>+</div>

        {[0,1,2].map(i => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap: 12 }}>
            <Die
              value={d10?.[i]}
              label={i === 0 ? 'century' : i === 1 ? 'decade' : 'year'}
              rolling={rolling}
            />
            {i < 2 && (
              <div style={{ fontFamily:'var(--font-mono)', fontSize:'1.2rem', color:'var(--gold-dim)', marginTop: 18, padding:'0 4px' }}>+</div>
            )}
          </div>
        ))}
      </div>

      <button className="roll-btn" onClick={handleRoll} disabled={disabled || rolling}>
        {rolling ? 'Rolling…' : 'Roll the Dice'}
      </button>
    </div>
  )
}
