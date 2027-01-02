// 1. Legacy hash compatibility on /genai/ hub (#curso-1..5 -> /genai/curso-X/)
if (location.pathname === '/genai/' || location.pathname === '/genai') {
  const hashMatch = /^#(curso-[1-5])$/.exec(location.hash)
  if (hashMatch) {
    location.replace(`/genai/${hashMatch[1]}/`)
  }
}

// 2. Responsive sticky course navigation menu on course subroutes
const courseMenu = document.querySelector<HTMLDetailsElement>('[data-course-menu]')
if (courseMenu) {
  const wide = matchMedia('(min-width: 1024px)')
  courseMenu.open = wide.matches
  wide.addEventListener('change', event => { courseMenu.open = event.matches })
  courseMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !wide.matches && courseMenu.open) {
      courseMenu.open = false
      courseMenu.querySelector('summary')?.focus()
    }
  })
}

// 3. Interactive Glossary Search & Category Filter (hub + per-course subroutes)
document.querySelectorAll<HTMLElement>('[data-glossary-root]').forEach(glossaryRoot => {
  const input = glossaryRoot.querySelector<HTMLInputElement>('[data-glossary-search]')
  const catButtons = [...glossaryRoot.querySelectorAll<HTMLButtonElement>('[data-glossary-cat]')]
  const cards = [...glossaryRoot.querySelectorAll<HTMLElement>('[data-glossary-item]')]
  const countEl = glossaryRoot.querySelector<HTMLElement>('[data-glossary-count]')
  const emptyEl = glossaryRoot.querySelector<HTMLElement>('[data-glossary-empty]')
  let activeCat = 'all'

  const filterGlossary = () => {
    const q = (input?.value ?? '').trim().toLowerCase()
    let visible = 0
    cards.forEach(card => {
      const catMatch = activeCat === 'all' || card.dataset.category === activeCat
      const textMatch = !q || (card.textContent ?? '').toLowerCase().includes(q)
      const show = catMatch && textMatch
      card.hidden = !show
      if (show) visible += 1
    })
    if (countEl) countEl.textContent = `${visible} de ${cards.length} conceptos`
    if (emptyEl) emptyEl.hidden = visible > 0
  }

  input?.addEventListener('input', filterGlossary)
  catButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.glossaryCat ?? 'all'
      catButtons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      filterGlossary()
    })
  })
})

document.querySelectorAll<HTMLElement>('[data-lab-controls]').forEach(controls => { controls.hidden = false })
