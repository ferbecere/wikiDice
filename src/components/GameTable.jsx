// GameTable.jsx
// El "tapete" en la parte baja: muestra las cartas ya seleccionadas.
// Es un componente puramente presentacional (no tiene estado propio),
// recibe todo via props — igual que un componente "dumb" / "presentational" en Angular.

export default function GameTable({ selectedCards, roundNumber, totalRounds, onProceed }) {
  const allSelected = selectedCards.length >= totalRounds

  return (
    <div className="game-table">
      {selectedCards.length === 0 ? (
        <span className="game-table-empty">
          Tus cartas aparecerán aquí
        </span>
      ) : (
        <>
          {selectedCards.map((card, i) => (
            <div key={i} className="table-card">
              <div className="table-card-year">{card.year}</div>
              <div className="table-card-title">{card.title}</div>
            </div>
          ))}

          {/* Slots vacíos para visualizar cuántas quedan */}
          {!allSelected && Array.from({ length: totalRounds - selectedCards.length }).map((_, i) => (
            <div key={`empty-${i}`} className="table-card" style={{ opacity: 0.2, border: '1px dashed var(--border)' }} />
          ))}

          {allSelected && (
            <button className="btn-proceed" onClick={onProceed}>
              Crear vínculos →
            </button>
          )}
        </>
      )}
    </div>
  )
}
