// 1. Sticky syllabus course navigation
const courseMenu = document.querySelector<HTMLDetailsElement>('[data-course-menu]')
if (courseMenu) {
  const wide = matchMedia('(min-width: 1024px)')
  const links = [...courseMenu.querySelectorAll<HTMLAnchorElement>('[data-course-link]')]
  const currentLabel = courseMenu.querySelector<HTMLElement>('[data-current-course]')!
  const syncSelection = () => {
    const current = links.find(link => link.hash === location.hash) ?? links[0]
    links.forEach(link => {
      if (link === current) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
    currentLabel.textContent = `${current.querySelector('span')!.textContent} · ${current.dataset.courseShort ?? current.lastChild!.textContent}`
    currentLabel.hidden = false
    courseMenu.open = wide.matches
  }
  courseMenu.open = wide.matches
  wide.addEventListener('change', event => { courseMenu.open = event.matches })
  addEventListener('hashchange', syncSelection)
  links.forEach(link => link.addEventListener('click', () => {
    courseMenu.open = wide.matches
    if (link.hash === location.hash) {
      const section = document.getElementById(link.hash.slice(1))!
      section.scrollIntoView()
      section.querySelector('h2')!.focus({ preventScroll: true })
    }
  }))
  courseMenu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !wide.matches && courseMenu.open) {
      courseMenu.open = false
      courseMenu.querySelector('summary')!.focus()
    }
  })
  syncSelection()
}

// 2. Interactive Glossary Search & Category Filter
const glossaryRoot = document.querySelector<HTMLElement>('[data-glossary-root]')
if (glossaryRoot) {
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
}

// 3. Interactive HTML/CSS/SVG Course Walkthrough Steppers (Curso 5)
document.querySelectorAll<HTMLElement>('[data-walkthrough]').forEach(root => {
  const panels = [...root.querySelectorAll<HTMLElement>('[data-gw-panel]')]
  const stepBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-gw-step]')]
  const prevBtn = root.querySelector<HTMLButtonElement>('[data-gw-prev]')
  const nextBtn = root.querySelector<HTMLButtonElement>('[data-gw-next]')
  const autoBtn = root.querySelector<HTMLButtonElement>('[data-gw-auto]')
  const autoPlayIcon = root.querySelector<HTMLElement>('[data-gw-auto-play]')
  const autoPauseIcon = root.querySelector<HTMLElement>('[data-gw-auto-pause]')
  const autoText = root.querySelector<HTMLElement>('[data-gw-auto-text]')
  const counterEl = root.querySelector<HTMLElement>('[data-gw-counter]')
  const progressEl = root.querySelector<HTMLElement>('[data-gw-progress]')
  if (panels.length === 0) return

  let index = 0
  let timerId = 0

  const stopAuto = () => {
    if (timerId) {
      clearInterval(timerId)
      timerId = 0
    }
    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', 'false')
      autoBtn.setAttribute('aria-label', autoBtn.dataset.labelStart ?? 'Activar avance automático')
    }
    if (autoPlayIcon) autoPlayIcon.hidden = false
    if (autoPauseIcon) autoPauseIcon.hidden = true
    if (autoText) autoText.textContent = 'Auto'
  }

  const showStep = (nextIdx: number) => {
    index = ((nextIdx % panels.length) + panels.length) % panels.length
    panels.forEach((panel, i) => {
      panel.dataset.active = String(i === index)
    })
    stepBtns.forEach((btn, i) => {
      btn.setAttribute('aria-pressed', String(i === index))
    })
    if (counterEl) {
      counterEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(panels.length).padStart(2, '0')}`
    }
    if (progressEl) {
      progressEl.style.width = `${(((index + 1) / panels.length) * 100).toFixed(1)}%`
    }
  }

  stepBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      stopAuto()
      showStep(i)
    })
    btn.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        stopAuto()
        const next = (i + 1) % stepBtns.length
        showStep(next)
        stepBtns[next]?.focus()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        stopAuto()
        const prev = (i - 1 + stepBtns.length) % stepBtns.length
        showStep(prev)
        stepBtns[prev]?.focus()
      }
    })
  })

  prevBtn?.addEventListener('click', () => {
    stopAuto()
    showStep(index - 1)
  })

  nextBtn?.addEventListener('click', () => {
    stopAuto()
    showStep(index + 1)
  })

  autoBtn?.addEventListener('click', () => {
    if (timerId) {
      stopAuto()
      return
    }
    autoBtn.setAttribute('aria-pressed', 'true')
    autoBtn.setAttribute('aria-label', autoBtn.dataset.labelStop ?? 'Pausar avance automático')
    if (autoPlayIcon) autoPlayIcon.hidden = true
    if (autoPauseIcon) autoPauseIcon.hidden = false
    if (autoText) autoText.textContent = 'Pausar'
    timerId = window.setInterval(() => showStep(index + 1), 6500)
  })

  addEventListener('hashchange', stopAuto)
  showStep(0)
})

document.querySelectorAll<HTMLElement>('[data-lab-controls]').forEach(controls => { controls.hidden = false })
