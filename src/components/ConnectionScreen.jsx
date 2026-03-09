// ConnectionScreen.jsx
// Pantalla final: las 5 cartas en columnas, con cajas de texto entre ellas.
// Implementamos drag & drop nativo (HTML5 Drag & Drop API) para reordenar las cartas.
// useState aquí gestiona el orden de las cartas y los textos de los vínculos.

import { useState, useRef } from 'react'

export default function ConnectionScreen({ selectedCards, onRestart }) {
  // Orden de las cartas (array de índices) — permite reordenarlas
  const [order, setOrder] = useState(selectedCards.map((_, i) => i))
  // Texto de cada vínculo entre tarjetas (4 vínculos para 5 cartas)
  const [links, setLinks] = useState(Array(selectedCards.length - 1).fill(''))

  const dragIndex = useRef(null)    // índice de la carta que estamos arrastrando

  // ── Drag & Drop handlers ──
  const onDragStart = (i) => { dragIndex.current = i }

  const onDrop = (targetI) => {
    if (dragIndex.current === null || dragIndex.current === targetI) return
    const newOrder = [...order]
    const [moved] = newOrder.splice(dragIndex.current, 1)
    newOrder.splice(targetI, 0, moved)
    setOrder(newOrder)
    dragIndex.current = null
  }

  const onDragOver = (e) => e.preventDefault() // necesario para que el drop funcione

  const updateLink = (i, value) => {
    const newLinks = [...links]
    newLinks[i] = value
    setLinks(newLinks)
  }

  const orderedCards = order.map(i => selectedCards[i])

  return (
    <div className="connection-screen">
      <div className="connection-header">
        <h2>Establece los vínculos</h2>
        <p>Reordena las cartas arrastrándolas · Escribe las conexiones entre ellas</p>
      </div>

      <div className="connection-board">
        {orderedCards.map((card, i) => (
          // Usamos React.Fragment con key para agrupar carta + conector sin un div extra
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>

            {/* Carta */}
            <div
              className="connection-column card-col"
              draggable
              onDragStart={() => onDragStart(i)}
              onDragOver={onDragOver}
              onDrop={() => onDrop(i)}
            >
              <div className="conn-card">
                <div className="conn-card-year">{card.year}</div>
                <div className="conn-card-title">{card.title}</div>
              </div>
            </div>

            {/* Vínculo entre carta i y carta i+1 */}
            {i < orderedCards.length - 1 && (
              <div className="connection-column link-col">
                <div className="link-box">
                  <div className="link-line" />
                  <textarea
                    className="link-textarea"
                    placeholder="¿Qué las une?"
                    value={links[i]}
                    onChange={e => updateLink(i, e.target.value)}
                    rows={3}
                  />
                  <div className="link-line" />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button className="btn-restart" onClick={onRestart}>
        Nueva partida
      </button>
    </div>
  )
}
