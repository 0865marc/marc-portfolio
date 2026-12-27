import {
  tokenExamples,
  bagExamples,
  perplexityMetrics,
  attentionTokens,
  visiblePositions,
  attentionWeights,
  loraSimulation,
  bradleyTerryMetrics,
  type LoraModelKey,
  type LoraMode,
} from '../lib/learningLabs'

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

// 2. Course 1 Lab: Tokenization granularity
const tokenLab = document.querySelector<HTMLElement>('[data-token-lab]')
if (tokenLab) {
  const select = tokenLab.querySelector<HTMLSelectElement>('select')!
  select.addEventListener('change', () => {
    const tokens = tokenExamples[select.value as keyof typeof tokenExamples]
    const items = tokens.map((token, i) => {
      const item = document.createElement('li')
      const label = document.createElement('strong')
      const id = document.createElement('small')
      label.textContent = token
      id.textContent = `ID ${i + 1}`
      item.append(label, id)
      return item
    })
    tokenLab.querySelector('[data-token-output]')!.replaceChildren(...items)
    tokenLab.querySelector('[data-token-result]')!.textContent = `${tokens.length} tokens → ${tokens.length} IDs. Cada ID es solo un número de taquilla para buscar su embedding.`
  })
}

// 3. Course 2 Lab: Bag of Words order + Perplexity slider
const bagLab = document.querySelector<HTMLElement>('[data-bag-lab]')
if (bagLab) {
  const select = bagLab.querySelector<HTMLSelectElement>('#bag-order')
  select?.addEventListener('change', () => {
    const text = bagExamples[Number(select.value)]
    const sentence = `${text[0].toUpperCase()}${text.slice(1)}.`
    bagLab.querySelector('[data-bag-sentence]')!.textContent = sentence
    bagLab.querySelector('[data-bag-result]')!.textContent = `${sentence} Cada palabra sigue apareciendo una vez, pero ha cambiado quién persigue a quién.`
  })

  const pplRange = bagLab.querySelector<HTMLInputElement>('#ppl-prob')
  const updatePpl = () => {
    if (!pplRange) return
    const res = perplexityMetrics(Number(pplRange.value))
    bagLab.querySelector('[data-ppl-prob-val]')!.textContent = `${Math.round(res.prob * 100)}%`
    bagLab.querySelector('[data-ppl-loss]')!.textContent = res.loss.toFixed(2)
    bagLab.querySelector('[data-ppl-value]')!.textContent = res.perplexity.toFixed(2)
    bagLab.querySelector('[data-ppl-note]')!.textContent =
      `Con ${Math.round(res.prob * 100)}% de probabilidad al token real, la pérdida es ${res.loss.toFixed(2)} y la perplejidad ${res.perplexity.toFixed(2)} (equivale a dudar entre ~${res.perplexity.toFixed(1)} opciones igual de probables).`
  }
  pplRange?.addEventListener('input', updatePpl)
}

// 4. Course 3 Lab: Causal vs Bidirectional Mask + Softmax Attention Weights
const attentionLab = document.querySelector<HTMLElement>('[data-attention-lab]')
if (attentionLab) {
  let position = 2
  const select = attentionLab.querySelector<HTMLSelectElement>('#attention-mode')!
  const buttons = attentionLab.querySelectorAll<HTMLButtonElement>('[data-position]')
  const update = () => {
    const causal = select.value === 'causal'
    const visible = visiblePositions(position, causal)
    const weights = attentionWeights(position, causal)
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === position)))
    attentionLab.querySelectorAll<HTMLElement>('.attention-strip li').forEach((item, i) => {
      const pct = Math.round(weights[i] * 100)
      item.dataset.visible = String(visible[i])
      item.querySelector('[data-att-status]')!.textContent = visible[i] ? `${pct}% · Visible` : '0% · Oculto'
      const bar = item.querySelector<HTMLElement>('[data-att-bar]')
      if (bar) bar.style.width = `${pct}%`
    })
    attentionLab.querySelector('[data-attention-result]')!.textContent =
      `Desde «${attentionTokens[position]}», el modelo puede usar: ${attentionTokens.filter((_, i) => visible[i]).join(', ')}.`
  }
  select.addEventListener('change', update)
  buttons.forEach((button, i) => button.addEventListener('click', () => { position = i; update() }))
}

// 5. Course 4 Lab: LoRA & QLoRA Simulator
const loraLab = document.querySelector<HTMLElement>('[data-lora-lab]')
if (loraLab) {
  const modelSel = loraLab.querySelector<HTMLSelectElement>('#lora-model')!
  const modeSel = loraLab.querySelector<HTMLSelectElement>('#lora-mode')!
  const rankInput = loraLab.querySelector<HTMLInputElement>('#lora-rank')!

  const updateLora = () => {
    const mode = modeSel.value as LoraMode
    const rank = Number(rankInput.value)
    rankInput.disabled = mode === 'full'
    const res = loraSimulation(modelSel.value as LoraModelKey, mode, rank)
    loraLab.querySelector('[data-lora-rank-val]')!.textContent = mode === 'full' ? 'N/A' : String(res.rank)
    loraLab.querySelector('[data-lora-vram]')!.textContent = `${res.totalVramGb.toFixed(1)} GB`
    loraLab.querySelector('[data-lora-pct]')!.textContent = mode === 'full' ? '100%' : `${res.trainablePct.toFixed(2)}%`
    loraLab.querySelector('[data-lora-layer]')!.textContent = mode === 'full'
      ? res.layerFullParams.toLocaleString('es-ES')
      : res.layerLoraParams.toLocaleString('es-ES')

    const maxScale = modelSel.value === '70b' ? 560 : modelSel.value === '350m' ? 3 : 56
    const baseBar = loraLab.querySelector<HTMLElement>('[data-lora-bar-base]')
    const trainBar = loraLab.querySelector<HTMLElement>('[data-lora-bar-train]')
    if (baseBar) baseBar.style.width = `${Math.min(100, (res.baseVramGb / maxScale) * 100).toFixed(1)}%`
    if (trainBar) trainBar.style.width = `${Math.min(100, (res.trainOverheadGb / maxScale) * 100).toFixed(1)}%`

    const modeLabel = mode === 'full' ? 'Full Fine-Tuning' : mode === 'lora' ? `LoRA (r=${res.rank})` : `QLoRA NF4 (r=${res.rank})`
    loraLab.querySelector('[data-lora-result]')!.textContent = mode === 'full'
      ? `${modeLabel} en ${res.modelLabel}: ~${res.totalVramGb.toFixed(1)} GB VRAM (100% de pesos, gradientes y AdamW).`
      : `${modeLabel} en ${res.modelLabel}: ~${res.totalVramGb.toFixed(1)} GB VRAM (base ${res.baseVramGb.toFixed(1)} GB). Capa 100×128: ${res.layerFullParams.toLocaleString('es-ES')} → ${res.layerLoraParams.toLocaleString('es-ES')} pesos (${res.layerReduction.toFixed(1)}× menos).`
  }

  modelSel.addEventListener('change', updateLora)
  modeSel.addEventListener('change', updateLora)
  rankInput.addEventListener('input', updateLora)
  updateLora()
}

// 6. Course 5 Lab: Instruction Masking + Bradley-Terry Loss
const alignLab = document.querySelector<HTMLElement>('[data-align-lab]')
if (alignLab) {
  const maskToggle = alignLab.querySelector<HTMLButtonElement>('[data-sft-mask-toggle]')
  const stripItems = [...alignLab.querySelectorAll<HTMLElement>('[data-sft-strip] li')]
  let maskEnabled = true
  maskToggle?.addEventListener('click', () => {
    maskEnabled = !maskEnabled
    maskToggle.setAttribute('aria-pressed', String(maskEnabled))
    maskToggle.textContent = maskEnabled ? 'Masking: Activo' : 'Masking: Desactivado'
    stripItems.forEach(item => {
      const isResponse = item.dataset.kind === 'response'
      const masked = maskEnabled && !isResponse
      item.dataset.masked = String(masked)
      item.querySelector('small')!.textContent = masked ? 'Contexto · Sin loss' : 'Entrenado · Loss'
    })
  })

  const chosenRange = alignLab.querySelector<HTMLInputElement>('#bt-chosen')
  const rejectedRange = alignLab.querySelector<HTMLInputElement>('#bt-rejected')
  const fmtSigned = (n: number) => (n >= 0 ? `+${n.toFixed(1)}` : n.toFixed(1))
  const updateBt = () => {
    if (!chosenRange || !rejectedRange) return
    const rC = Number(chosenRange.value)
    const rR = Number(rejectedRange.value)
    const res = bradleyTerryMetrics(rC, rR)
    alignLab.querySelector('[data-bt-chosen-val]')!.textContent = fmtSigned(rC)
    alignLab.querySelector('[data-bt-rejected-val]')!.textContent = fmtSigned(rR)
    alignLab.querySelector('[data-bt-delta]')!.textContent = fmtSigned(res.delta)
    alignLab.querySelector('[data-bt-prob]')!.textContent = `${Math.round(res.winProb * 100)}%`
    alignLab.querySelector('[data-bt-loss]')!.textContent = res.loss.toFixed(3)
    alignLab.querySelector('[data-bt-verdict]')!.textContent = res.verdict
  }
  chosenRange?.addEventListener('input', updateBt)
  rejectedRange?.addEventListener('input', updateBt)
}

// 7. Interactive Glossary Search & Category Filter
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

// 8. Interactive HTML/CSS/SVG Course Walkthrough Steppers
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
