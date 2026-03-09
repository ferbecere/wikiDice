// ── useWikipedia.js ──────────────────────────────────────────────────────────
// Wikipedia tiene un artículo por cada año (ej: "1322", "1815", "2003")
// con secciones muy consistentes: Events, Births, Deaths.
// Estrategia:
//   1. action=parse&page={year}&prop=sections  → índices de sección
//   2. action=parse&page={year}&section=N&prop=wikitext  → wikitext de cada sección
//   3. parsear los ítems de cada lista y limpiarlos
// ────────────────────────────────────────────────────────────────────────────

const BASE = 'https://en.wikipedia.org/w/api.php'

// ── helpers ─────────────────────────────────────────────────────────────────

// Elimina marcado wiki: [[Texto|Label]] → Label, {{...}} → '', '''...''' → ...
function cleanWikitext(text) {
  return text
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')  // [[target|label]] → label
    .replace(/\[\[([^\]]+)\]\]/g, '$1')                 // [[target]] → target
    .replace(/{{[^}]*}}/g, '')                          // {{templates}}
    .replace(/'{2,3}/g, '')                             // bold/italic
    .replace(/\s+/g, ' ')
    .trim()
}

// Extrae ítems de lista (*) del wikitext de una sección
function extractListItems(wikitext) {
  return wikitext
    .split('\n')
    .filter(line => line.startsWith('*') && !line.startsWith('**'))
    .map(line => cleanWikitext(line.replace(/^\*+\s*/, '')))
    .filter(item => item.length > 10)
}

// Encuentra los índices de sección para Events, Births, Deaths
async function getSectionIndices(year) {
  const params = new URLSearchParams({
    action: 'parse',
    page: String(year),
    prop: 'sections',
    format: 'json',
    origin: '*',
  })
  const res = await fetch(`${BASE}?${params}`)
  const data = await res.json()

  if (data.error) throw new Error(`No Wikipedia article for year ${year}`)

  const sections = data.parse?.sections ?? []
  const find = (name) => sections.find(s =>
    s.line.toLowerCase().includes(name.toLowerCase())
  )

  return {
    events: find('event')?.index ?? null,
    births: find('birth')?.index ?? null,
    deaths: find('death')?.index ?? null,
  }
}

// Trae el wikitext de una sección por su índice
async function fetchSectionItems(year, sectionIndex) {
  if (sectionIndex === null) return []
  const params = new URLSearchParams({
    action: 'parse',
    page: String(year),
    section: String(sectionIndex),
    prop: 'wikitext',
    format: 'json',
    origin: '*',
  })
  const res = await fetch(`${BASE}?${params}`)
  const data = await res.json()
  const wikitext = data.parse?.wikitext?.['*'] ?? ''
  return extractListItems(wikitext)
}

// Dado un ítem de lista ("23 March – Einstein born…"),
// intentamos resolver el nombre del artículo relacionado
// buscando el primer [[link]] en el wikitext original
async function resolveArticleTitle(rawLine) {
  // Extraemos el primer [[link]] relevante (suele ser el evento principal)
  const matches = [...rawLine.matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)]
  // Ignoramos fechas puras y artículos de año
  const candidate = matches
    .map(m => m[1].trim())
    .find(t => !/^\d{1,4}$/.test(t) && !/^\w+ \d+$/.test(t))
  return candidate ?? null
}

// Obtiene el extracto de un artículo dado su título
async function fetchExtract(title) {
  const params = new URLSearchParams({
    action: 'query',
    prop: 'extracts',
    exintro: '',
    explaintext: '',
    titles: title,
    format: 'json',
    origin: '*',
  })
  const res = await fetch(`${BASE}?${params}`)
  const data = await res.json()
  const page = Object.values(data.query?.pages ?? {})[0]
  if (!page || page.missing !== undefined) return null
  return {
    title: page.title,
    extract: (page.extract ?? '').slice(0, 900),
    pageid: page.pageid,
  }
}

// Elige N ítems al azar de un array
function pickRandom(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, n)
}

// ── EXPORT PRINCIPAL ─────────────────────────────────────────────────────────
// Devuelve 4 cartas: 2 events, 1 birth, 1 death
// Cada carta: { id, title, extract, year, type, text, url }
export async function fetchCardsForYear(year) {
  // 1. Índices de sección
  const indices = await getSectionIndices(year)

  // 2. Items en bruto (wikitext de cada sección)
  const [eventsRaw, birthsRaw, deathsRaw] = await Promise.all([
    fetchSectionItemsWithRaw(year, indices.events),
    fetchSectionItemsWithRaw(year, indices.births),
    fetchSectionItemsWithRaw(year, indices.deaths),
  ])

  // 3. Elegir candidatos
  const eventCandidates = pickRandom(eventsRaw, 6)
  const birthCandidates = pickRandom(birthsRaw, 4)
  const deathCandidates = pickRandom(deathsRaw, 4)

  // 4. Para cada candidato, intentar resolver a un artículo con extracto
  async function resolveCards(candidates, type, needed) {
    const results = []
    for (const item of candidates) {
      if (results.length >= needed) break
      const articleTitle = await resolveArticleTitle(item.raw)
      if (!articleTitle) continue
      const article = await fetchExtract(articleTitle)
      if (!article || !article.extract) continue
      results.push({
        id: `${type}-${article.pageid}`,
        title: article.title,
        extract: article.extract,
        year,
        type,
        text: item.clean,   // el texto del ítem del año (contexto histórico)
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(article.title)}`,
      })
    }
    return results
  }

  const [events, births, deaths] = await Promise.all([
    resolveCards(eventCandidates, 'event', 2),
    resolveCards(birthCandidates, 'birth', 1),
    resolveCards(deathCandidates, 'death', 1),
  ])

  return [...events, ...births, ...deaths]
}

// Versión que guarda también el wikitext original para resolveArticleTitle
async function fetchSectionItemsWithRaw(year, sectionIndex) {
  if (sectionIndex === null) return []
  const params = new URLSearchParams({
    action: 'parse',
    page: String(year),
    section: String(sectionIndex),
    prop: 'wikitext',
    format: 'json',
    origin: '*',
  })
  const res = await fetch(`${BASE}?${params}`)
  const data = await res.json()
  const wikitext = data.parse?.wikitext?.['*'] ?? ''

  return wikitext
    .split('\n')
    .filter(line => line.startsWith('*') && !line.startsWith('**'))
    .map(line => ({
      raw: line,
      clean: cleanWikitext(line.replace(/^\*+\s*/, '')),
    }))
    .filter(item => item.clean.length > 10)
}
