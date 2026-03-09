// useGameState.js
// Gestiona toda la lógica del juego: tiradas, selección de cartas, fases.
// Separamos la lógica del estado (hook) de la presentación (componentes).
// Esto es el equivalente a un "Service" en Angular.

import { useState, useCallback } from 'react'

const TOTAL_ROUNDS = 5

// Genera una fecha: dado de 3 caras (0-2) + 3 dados de 10 (0-9)
// Resultado: número de 0000 a 2999
function rollDice() {
  const d3  = Math.floor(Math.random() * 3)      // 0, 1, o 2
  const d10a = Math.floor(Math.random() * 10)
  const d10b = Math.floor(Math.random() * 10)
  const d10c = Math.floor(Math.random() * 10)
  
  const year = d3 * 1000 + d10a * 100 + d10b * 10 + d10c
  return {
    values: [d3, d10a, d10b, d10c],
    year,
    yearDisplay: String(year).padStart(4, '0'),
  }
}

// Fases del juego
// 'idle'       → pantalla inicial, aún no ha rodado
// 'rolling'    → dado animándose
// 'picking'    → modal abierto, elige carta
// 'table'      → carta añadida, puede tirar de nuevo
// 'connecting' → 5 cartas seleccionadas, pantalla de vínculos

export function useGameState() {
  const [phase, setPhase]               = useState('idle')
  const [currentRoll, setCurrentRoll]   = useState(null)   // { values, year, yearDisplay }
  const [selectedCards, setSelectedCards] = useState([])   // array de summaries de Wikipedia
  const [roundNumber, setRoundNumber]   = useState(0)      // 0-4 (tirada actual)
  const [isRolling, setIsRolling]       = useState(false)  // para la animación CSS

  const roll = useCallback(() => {
    if (isRolling) return
    setIsRolling(true)
    setCurrentRoll(null)

    // Simulamos la animación de los dados (500ms) antes de mostrar resultado
    setTimeout(() => {
      const result = rollDice()
      setCurrentRoll(result)
      setIsRolling(false)
      setPhase('picking')
    }, 600)
  }, [isRolling])

  const selectCard = useCallback((card) => {
    const newCards = [...selectedCards, { ...card, year: currentRoll?.yearDisplay }]
    setSelectedCards(newCards)
    
    const nextRound = roundNumber + 1
    setRoundNumber(nextRound)
    
    if (nextRound >= TOTAL_ROUNDS) {
      setPhase('connecting')
    } else {
      setPhase('table')
    }
  }, [selectedCards, currentRoll, roundNumber])

  const restart = useCallback(() => {
    setPhase('idle')
    setCurrentRoll(null)
    setSelectedCards([])
    setRoundNumber(0)
    setIsRolling(false)
  }, [])

  return {
    phase, setPhase,
    currentRoll,
    selectedCards,
    roundNumber,
    isRolling,
    roll,
    selectCard,
    restart,
    totalRounds: TOTAL_ROUNDS,
  }
}
