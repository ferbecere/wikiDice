import { useState, useRef } from 'react'
import Dice from './components/Dice'
import CardModal from './components/CardModal'
import ConnectionBoard from './components/ConnectionBoard'
import ReviewScreen from './components/ReviewScreen'
import { fetchCardsForYear } from './hooks/useWikipedia'

const TOTAL_ROUNDS = 4
const INIT_DICE    = { d3: 1, d10: [1, 1, 1], year: null }

export default function App() {
  const [phase, setPhase]           = useState('rolling')
  const [round, setRound]           = useState(1)
  const [diceValues, setDiceValues] = useState(INIT_DICE)
  const [showModal, setShowModal]   = useState(false)
  const [selectedCards, setSelectedCards] = useState([])
  const [gameResult, setGameResult] = useState(null)

  // Guardamos la Promise del fetch de Wikipedia para pasarla al modal
  // El fetch arranca en onResultFixed (cuando los dados se fijan),
  // no cuando se abre el modal → ganamos ~1.5 s de cabeza.
  const cardsFetchRef = useRef(null)

  // ── Pips fijados → arrancamos el fetch inmediatamente ──
  function handleResultFixed(result) {
    cardsFetchRef.current = fetchCardsForYear(result.year)
  }

  // ── 1.5 s después → abrimos el modal (fetch puede estar listo o no) ──
  function handleRoll(result) {
    setDiceValues(result)
    setShowModal(true)
  }

  function handleSelectCard(card) {
    const newCards = [...selectedCards, card]
    setSelectedCards(newCards)
    setShowModal(false)
    cardsFetchRef.current = null

    if (newCards.length >= TOTAL_ROUNDS) {
      setTimeout(() => setPhase('connecting'), 600)
    } else {
      setRound(r => r + 1)
      // dados conservan la tirada anterior — no reseteamos diceValues
    }
  }

  function handleCloseModal() {
    setShowModal(false)
    // no avanzamos de ronda: el jugador puede volver a tirar
  }

  function handleFinish(result) {
    setGameResult(result)
    setPhase('review')
  }

  function handleNewGame() {
    setPhase('rolling')
    setRound(1)
    setSelectedCards([])
    setDiceValues(INIT_DICE)
    setGameResult(null)
    cardsFetchRef.current = null
  }

  return (
    <div className="shell">

      {/* ── HEADER ── */}
      <header>
        <h1>WikiDice</h1>
        <div className="round-indicator">
          <div style={{ marginBottom:4, textAlign:'right', fontSize:'.72rem', color:'var(--text-muted)', letterSpacing:'.08em' }}>
            {phase === 'rolling'
              ? `Round ${round} / ${TOTAL_ROUNDS}`
              : phase === 'connecting'
              ? 'Connect your cards'
              : phase === 'review'
              ? 'Review'
              : ''}
          </div>
          <div className="round-pips">
            {Array.from({ length: TOTAL_ROUNDS }, (_, i) => (
              <div key={i} className={`pip ${i < selectedCards.length ? 'filled' : ''}`} />
            ))}
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main>
        {phase === 'rolling' && (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100%' }}>
            <Dice
              values={diceValues}
              onResultFixed={handleResultFixed}
              onRoll={handleRoll}
              disabled={showModal}
            />
          </div>
        )}

        {phase === 'connecting' && (
          <ConnectionBoard cards={selectedCards} onFinish={handleFinish} />
        )}

        {phase === 'review' && gameResult && (
          <ReviewScreen
            columns={gameResult.columns}
            links={gameResult.links}
            onNewGame={handleNewGame}
          />
        )}
      </main>

      {/* ── TAPETE ── */}
      <footer>
        {phase === 'rolling' ? (
          <div className="tapete">
            {Array.from({ length: TOTAL_ROUNDS }, (_, i) => (
              <div key={i} className={`tapete-slot ${i < selectedCards.length ? 'filled' : ''}`}>
                {selectedCards[i] ? (
                  <div className="tapete-card-mini">
                    <span className="year-tag">{selectedCards[i].year}</span>
                    <span className="title">{selectedCards[i].title}</span>
                  </div>
                ) : i === selectedCards.length ? (
                  <span style={{ fontSize:'.65rem', color:'var(--gold-dim)' }}>· · ·</span>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <span>WikiDice · collaborative knowledge game</span>
        )}
      </footer>

      {/* ── MODAL ── */}
      {showModal && diceValues.year !== null && cardsFetchRef.current && (
        <CardModal
          year={diceValues.year}
          cardsPromise={cardsFetchRef.current}
          onSelect={handleSelectCard}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}
