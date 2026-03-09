# WikiDice 🎲

Juego de conexiones históricas basado en la API de Wikipedia.

## Cómo arrancar

```bash
# 1. Instala las dependencias (solo la primera vez)
npm install

# 2. Arranca el servidor de desarrollo
npm run dev

# 3. Abre http://localhost:5173 en el navegador
```

## Estructura del proyecto

```
src/
├── App.jsx                  # Componente raíz, orquesta todo
├── main.jsx                 # Punto de entrada (equivalente al main.ts de Angular)
├── styles/
│   └── global.css           # Estilos globales con variables CSS
├── hooks/
│   ├── useGameState.js      # Lógica del juego (fases, tiradas, selección)
│   └── useWikipedia.js      # Llamadas a la API de Wikipedia
└── components/
    ├── DiceArea.jsx         # Los 4 dados + botón de tirar
    ├── CardModal.jsx        # Lightbox con las 3 opciones de Wikipedia
    ├── GameTable.jsx        # Tapete inferior con las cartas seleccionadas
    └── ConnectionScreen.jsx # Pantalla final de vínculos (drag & drop)
```

## Flujo del juego

1. **Tirar** → 4 dados generan un año (0000–2999)
2. **Elegir** → aparece un modal con 3 artículos de Wikipedia de ese año
3. **Repetir** × 5 veces
4. **Conectar** → pantalla donde reordenas las 5 cartas y escribes los vínculos

## Próximos pasos

- [ ] Añadir sistema de puntuación
- [ ] Modo multijugador local (turno a turno)
- [ ] Migrar a Next.js para añadir persistencia de partidas (backend)
- [ ] Cuentas de usuario con historial
