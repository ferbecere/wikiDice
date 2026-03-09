// DiceArea.jsx
// Muestra los 4 dados y el botón de tirar.
// En React, los componentes son funciones que reciben "props" (como @Input en Angular)
// y devuelven JSX (la sintaxis que mezcla HTML con JavaScript).

export default function DiceArea({ currentRoll, isRolling, onRoll, roundNumber, totalRounds, phase }) {
  const canRoll = phase === 'idle' || phase === 'table'
  
  // Etiquetas de cada dado para orientar al jugador
  const dieLabels = ['×1000', '×100', '×10', '×1']

  return (
    <div className="dice-area">
      {/* Año resultante — solo se muestra si ya tiramos */}
      <div className="dice-year-display">
        {currentRoll ? currentRoll.yearDisplay : ''}
      </div>

      {/* Los 4 dados */}
      <div className="dice-row">
        {dieLabels.map((label, i) => (
          <div
            key={i}
            className={[
              'die',
              i === 0 ? 'die-special' : '',  // el d3 tiene color especial
              isRolling ? 'rolling' : '',
            ].join(' ')}
          >
            {/* Mostramos el valor si ya existe, sino un punto de referencia */}
            {currentRoll ? currentRoll.values[i] : '·'}
            <span className="die-label">{label}</span>
          </div>
        ))}
      </div>

      <button
        className="btn-roll"
        onClick={onRoll}
        disabled={!canRoll || isRolling}
      >
        {isRolling
          ? 'Rodando...'
          : phase === 'idle'
            ? 'Tirar dados'
            : `Tirada ${roundNumber + 1} / ${totalRounds}`}
      </button>
    </div>
  )
}
