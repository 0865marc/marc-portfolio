const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = matchMedia('(pointer: fine)').matches

// 1. Progressive choreographed scroll reveals (CSS transition + delay)
const reveal = (element: HTMLElement) => {
  if (element.classList.contains('revealed')) return
  const delay = Number(element.dataset.revealDelay ?? 0)
  if (Number.isFinite(delay) && delay > 0) {
    element.style.setProperty('--reveal-delay', `${delay}ms`)
  }
  element.classList.add('revealed')
}

const revealElements = [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
if (!reducedMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return
      reveal(entry.target as HTMLElement)
      observer.unobserve(entry.target)
    })
  }, { rootMargin: '0px 0px -6%' })
  revealElements.forEach(element => observer.observe(element))
} else {
  revealElements.forEach(reveal)
}

// 2. Scroll-progress hairline fallback for browsers without animation-timeline: scroll()
const progressEl = document.querySelector<HTMLElement>('[data-scroll-progress]')
if (progressEl && !reducedMotion && !CSS.supports('animation-timeline', 'scroll()')) {
  let ticking = false
  const syncProgress = () => {
    ticking = false
    const max = document.documentElement.scrollHeight - window.innerHeight
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    progressEl.style.setProperty('--scroll-progress', ratio.toFixed(4))
  }
  addEventListener('scroll', () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(syncProgress)
  }, { passive: true })
  syncProgress()
}

// 3. Reactive drafting spotlight on paper/dark surfaces & dark cards (fine pointer only)
if (finePointer && !reducedMotion) {
  document.querySelectorAll<HTMLElement>('.ds-paper, .ds-dark').forEach(surface => {
    let raf = 0
    surface.addEventListener('pointermove', event => {
      if (raf) return
      const { clientX, clientY } = event
      raf = requestAnimationFrame(() => {
        raf = 0
        const rect = surface.getBoundingClientRect()
        surface.style.setProperty('--spot-x', `${Math.round(clientX - rect.left)}px`)
        surface.style.setProperty('--spot-y', `${Math.round(clientY - rect.top)}px`)
        surface.style.setProperty('--spot-opacity', '1')
      })
    }, { passive: true })
    surface.addEventListener('pointerleave', () => {
      surface.style.setProperty('--spot-opacity', surface.classList.contains('ds-dark') ? '0.35' : '0')
    }, { passive: true })
  })

  document.querySelectorAll<HTMLElement>('.motion-card, .ds-spec-card--dark').forEach(card => {
    let raf = 0
    card.addEventListener('pointermove', event => {
      if (raf) return
      const { clientX, clientY } = event
      raf = requestAnimationFrame(() => {
        raf = 0
        const rect = card.getBoundingClientRect()
        card.style.setProperty('--card-x', `${Math.round(clientX - rect.left)}px`)
        card.style.setProperty('--card-y', `${Math.round(clientY - rect.top)}px`)
        card.style.setProperty('--card-spot-opacity', '1')
      })
    }, { passive: true })
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--card-spot-opacity', '0')
    }, { passive: true })
  })
}

// 4. Live Balaguer CET/CEST clock (updates every 60s, no screen-reader chatter)
const clocks = [...document.querySelectorAll<HTMLElement>('[data-local-clock]')]
if (clocks.length) {
  const formatter = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    hour: '2-digit',
    minute: '2-digit',
  })
  const updateClock = () => {
    const time = formatter.format(new Date())
    clocks.forEach(el => { el.textContent = `${time} CET` })
  }
  updateClock()
  setInterval(updateClock, 60_000)
}

// 5. Copy email with accessible toast
const toast = document.querySelector<HTMLElement>('[data-toast]')
let toastTimer: number | undefined
const showToast = (message: string) => {
  if (!toast) return
  toast.textContent = message
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.hidden = true }, 2400)
}

document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach(button => {
  button.addEventListener('click', async () => {
    const value = button.dataset.copyEmail ?? ''
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      showToast('Correo copiado al portapapeles.')
    } catch {
      location.href = `mailto:${value}`
    }
  })
})

document.querySelectorAll<HTMLButtonElement>('[data-copy-text]').forEach(button => {
  button.addEventListener('click', async () => {
    const value = button.dataset.copyText ?? ''
    if (!value) return
    const original = button.textContent ?? 'Copiar'
    try {
      await navigator.clipboard.writeText(value)
      showToast(button.dataset.copyToast ?? 'Copiado al portapapeles.')
      button.textContent = 'Copiado ✓'
      window.setTimeout(() => { button.textContent = original }, 1800)
    } catch {
      showToast('No se pudo copiar automáticamente.')
    }
  })
})

// 6. Hero Audience Lens Switcher with physical sliding thumb (synced with ?view=30s|eng|prod)
const lensRoot = document.querySelector<HTMLElement>('[data-lens-root]')
if (lensRoot) {
  const lensGroup = lensRoot.querySelector<HTMLElement>('.ds-lens')
  const thumb = lensRoot.querySelector<HTMLElement>('[data-lens-thumb]')
  const buttons = [...lensRoot.querySelectorAll<HTMLButtonElement>('[data-lens-btn]')]
  const panels = [...lensRoot.querySelectorAll<HTMLElement>('[data-lens-panel]')]

  const positionThumb = (activeButton: HTMLButtonElement | undefined) => {
    if (!lensGroup || !thumb || !activeButton) return
    thumb.style.width = `${activeButton.offsetWidth}px`
    thumb.style.height = `${activeButton.offsetHeight}px`
    thumb.style.transform = `translate3d(${activeButton.offsetLeft}px, ${activeButton.offsetTop}px, 0)`
    lensGroup.classList.add('has-thumb')
  }

  const applyLens = (id: string, syncUrl: boolean) => {
    if (!panels.some(panel => panel.dataset.lensPanel === id)) return
    let activeBtn: HTMLButtonElement | undefined
    buttons.forEach(btn => {
      const active = btn.dataset.lensBtn === id
      btn.setAttribute('aria-pressed', String(active))
      if (active) activeBtn = btn
    })
    panels.forEach(panel => {
      const active = panel.dataset.lensPanel === id
      panel.dataset.active = String(active)
      panel.inert = !active
      if (active) panel.removeAttribute('aria-hidden')
      else panel.setAttribute('aria-hidden', 'true')
    })
    positionThumb(activeBtn)
    if (syncUrl) {
      const url = new URL(location.href)
      url.searchParams.set('view', id)
      history.replaceState(null, '', url)
    }
  }

  const initial = new URLSearchParams(location.search).get('view')
  if (initial && panels.some(panel => panel.dataset.lensPanel === initial)) {
    applyLens(initial, false)
  } else {
    positionThumb(buttons[0])
  }

  buttons.forEach(btn => btn.addEventListener('click', () => applyLens(btn.dataset.lensBtn!, true)))

  if (lensGroup && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      positionThumb(buttons.find(btn => btn.getAttribute('aria-pressed') === 'true'))
    }).observe(lensGroup)
  }
}

// 7. Bridge Architecture Diagram Inspector & Generic Tactile Panel Groups (/ia/)
const bridge = document.querySelector<HTMLElement>('[data-bridge]')
if (bridge) {
  const nodes = [...bridge.querySelectorAll<HTMLButtonElement>('[data-arch-node]')]
  const panels = [...bridge.querySelectorAll<HTMLElement>('[data-arch-detail]')]
  nodes.forEach(node => {
    node.addEventListener('click', () => {
      const target = node.dataset.archNode
      nodes.forEach(n => n.setAttribute('aria-pressed', String(n === node)))
      panels.forEach(p => {
        const active = p.dataset.archDetail === target
        p.dataset.active = String(active)
        p.inert = !active
        if (active) p.removeAttribute('aria-hidden')
        else p.setAttribute('aria-hidden', 'true')
      })
    })
  })
}

document.querySelectorAll<HTMLElement>('[data-panel-group]').forEach(group => {
  const buttons = [...group.querySelectorAll<HTMLButtonElement>('[data-panel-btn]')]
  const views = [...group.querySelectorAll<HTMLElement>('[data-panel-view]')]
  const initialActive = buttons.find(b => b.getAttribute('aria-pressed') === 'true')?.dataset.panelBtn
  if (initialActive) group.dataset.activePanel = initialActive
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.panelBtn
      if (target) group.dataset.activePanel = target
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)))
      views.forEach(view => {
        const active = view.dataset.panelView === target
        view.dataset.active = String(active)
        view.inert = !active
        if (active) view.removeAttribute('aria-hidden')
        else view.setAttribute('aria-hidden', 'true')
      })
    })
  })
})

document.querySelectorAll<HTMLElement>('[data-dispatch-matrix]').forEach(matrix => {
  const envBtns = [...matrix.querySelectorAll<HTMLButtonElement>('[data-dispatch-env]')]
  const harnessBtns = [...matrix.querySelectorAll<HTMLButtonElement>('[data-dispatch-harness]')]
  const envOut = matrix.querySelector<HTMLElement>('[data-dispatch-env-out]')
  const harnessOut = matrix.querySelector<HTMLElement>('[data-dispatch-harness-out]')
  const descOut = matrix.querySelector<HTMLElement>('[data-dispatch-desc]')
  const topoGroup = matrix.closest<HTMLElement>('[data-panel-group="topology"]')

  let activeEnv = envBtns.find(b => b.getAttribute('aria-pressed') === 'true') ?? envBtns[0]
  let activeHarness = harnessBtns.find(b => b.getAttribute('aria-pressed') === 'true') ?? harnessBtns[0]

  const renderDispatch = () => {
    if (!activeEnv || !activeHarness) return
    envBtns.forEach(b => b.setAttribute('aria-pressed', String(b === activeEnv)))
    harnessBtns.forEach(b => b.setAttribute('aria-pressed', String(b === activeHarness)))
    if (envOut) envOut.textContent = activeEnv.dataset.envLabel ?? ''
    if (harnessOut) harnessOut.textContent = activeHarness.dataset.harnessLabel ?? ''
    if (descOut) {
      descOut.textContent = `${activeHarness.dataset.harnessSummary ?? ''} Destino: ${activeEnv.dataset.envRoute ?? ''}.`
    }
  }

  envBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeEnv = btn
      renderDispatch()
      const envId = btn.dataset.dispatchEnv
      if (topoGroup && envId) {
        topoGroup.querySelector<HTMLButtonElement>(`[data-panel-btn="${envId}"]`)?.click()
      }
    })
  })

  harnessBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeHarness = btn
      renderDispatch()
    })
  })

  if (topoGroup) {
    topoGroup.querySelectorAll<HTMLButtonElement>('[data-panel-btn]').forEach(nodeBtn => {
      nodeBtn.addEventListener('click', () => {
        const match = envBtns.find(b => b.dataset.dispatchEnv === nodeBtn.dataset.panelBtn)
        if (match && match !== activeEnv) {
          activeEnv = match
          renderDispatch()
        }
      })
    })
  }
})

document.querySelectorAll<HTMLElement>('[data-prompt-deck]').forEach(deck => {
  const filters = [...deck.querySelectorAll<HTMLButtonElement>('[data-prompt-filter]')]
  const cards = [...deck.querySelectorAll<HTMLElement>('[data-prompt-item]')]
  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.promptFilter ?? 'all'
      filters.forEach(f => f.setAttribute('aria-pressed', String(f === btn)))
      cards.forEach(card => {
        card.hidden = target !== 'all' && card.dataset.promptCategory !== target
      })
    })
  })
})

// 8. Subtle SVG fallback pointer tilt when WebGL is inactive
document.querySelectorAll<HTMLElement>('[data-avatar-stage]').forEach(stage => {
  const viewport = stage.querySelector<HTMLElement>('[data-avatar-viewport]')
  const tiltPlane = stage.querySelector<HTMLElement>('[data-avatar-tilt]')

  if (finePointer && !reducedMotion && viewport && tiltPlane) {
    let raf = 0
    viewport.addEventListener('pointermove', event => {
      if (stage.dataset.avatarWebgl === 'true' || raf) return
      const { clientX, clientY } = event
      raf = requestAnimationFrame(() => {
        raf = 0
        if (stage.dataset.avatarWebgl === 'true') return
        const rect = viewport.getBoundingClientRect()
        const nx = ((clientX - rect.left) / rect.width - 0.5) * 2
        const ny = ((clientY - rect.top) / rect.height - 0.5) * 2
        tiltPlane.style.setProperty('--tilt-x', `${(-ny * 4).toFixed(1)}deg`)
        tiltPlane.style.setProperty('--tilt-y', `${(nx * 5).toFixed(1)}deg`)
      })
    }, { passive: true })

    viewport.addEventListener('pointerleave', () => {
      if (stage.dataset.avatarWebgl === 'true') return
      tiltPlane.style.setProperty('--tilt-x', '0deg')
      tiltPlane.style.setProperty('--tilt-y', '0deg')
    }, { passive: true })
  }
})

// 9. Project Motion Video Players (lazy viewport autoplay, play/pause, chapters & scrub)
type MotionChapter = { time: number; label: string }

const formatSeconds = (seconds: number) => {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

const motionPlayers = [...document.querySelectorAll<HTMLElement>('[data-motion-player]')]
const motionObserver = !reducedMotion && 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const player = entry.target as HTMLElement
        const video = player.querySelector<HTMLVideoElement>('video')
        if (!video) return
        if (entry.isIntersecting) {
          if (player.hasAttribute('data-motion-manual-play') || player.dataset.userPaused === 'true') return
          video.play().catch(() => {})
        } else if (!video.paused) {
          video.pause()
        }
      })
    }, { rootMargin: '120px 0px', threshold: 0.15 })
  : null

motionPlayers.forEach(player => {
  const video = player.querySelector<HTMLVideoElement>('video')
  const toggleBtn = player.querySelector<HTMLButtonElement>('[data-motion-toggle]')
  const posterPlayBtn = player.querySelector<HTMLButtonElement>('[data-motion-poster-play]')
  const muteBtn = player.querySelector<HTMLButtonElement>('[data-motion-mute]')
  const manualPlay = player.hasAttribute('data-motion-manual-play')
  const scrubBtn = player.querySelector<HTMLButtonElement>('[data-motion-scrub]')
  const fill = player.querySelector<HTMLElement>('[data-motion-fill]')
  const chapterReadout = player.querySelector<HTMLElement>('[data-motion-chapter]')
  const timeReadout = player.querySelector<HTMLElement>('[data-motion-time]')
  const chapterBtns = [...player.querySelectorAll<HTMLButtonElement>('[data-motion-seek]')]
  const chapterPanes = [...player.querySelectorAll<HTMLElement>('[data-motion-pane]')]
  const pauseIcon = toggleBtn?.querySelector<HTMLElement>('[data-icon-pause]')
  const playIcon = toggleBtn?.querySelector<HTMLElement>('[data-icon-play]')
  const mutedIcon = muteBtn?.querySelector<HTMLElement>('[data-icon-muted]')
  const unmutedIcon = muteBtn?.querySelector<HTMLElement>('[data-icon-unmuted]')
  const muteText = muteBtn?.querySelector<HTMLElement>('[data-mute-text]')

  let chapters: MotionChapter[] = []
  try {
    chapters = JSON.parse(player.dataset.motionChapters ?? '[]') as MotionChapter[]
  } catch {
    chapters = []
  }

  const syncControlState = (paused: boolean) => {
    player.classList.toggle('is-paused', paused)
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(paused))
      const label = paused ? toggleBtn.dataset.labelPlay : toggleBtn.dataset.labelPause
      if (label) toggleBtn.setAttribute('aria-label', label)
    }
    if (pauseIcon) pauseIcon.hidden = paused
    if (playIcon) playIcon.hidden = !paused
    if (posterPlayBtn) posterPlayBtn.hidden = !paused
  }

  const applyActiveChapter = (activeIndex: number) => {
    if (!chapters.length) return
    const safe = Math.min(chapters.length - 1, Math.max(0, activeIndex))
    if (chapterReadout) chapterReadout.textContent = chapters[safe].label
    chapterBtns.forEach((btn, index) => btn.setAttribute('aria-pressed', String(index === safe)))
    chapterPanes.forEach((pane, index) => {
      const active = index === safe
      pane.dataset.active = String(active)
      pane.inert = !active
      if (active) pane.removeAttribute('aria-hidden')
      else pane.setAttribute('aria-hidden', 'true')
    })
  }

  const syncTimeline = () => {
    if (!video) return
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 14
    const current = Number.isFinite(video.currentTime) ? video.currentTime : 0
    const pct = Math.min(100, Math.max(0, (current / duration) * 100))
    if (fill) fill.style.width = `${pct.toFixed(2)}%`
    if (timeReadout) timeReadout.textContent = `${formatSeconds(current)} / ${formatSeconds(duration)}`
    if (chapters.length) {
      let activeIndex = 0
      chapters.forEach((chapter, index) => {
        if (current + 0.08 >= chapter.time) activeIndex = index
      })
      applyActiveChapter(activeIndex)
    }
  }

  const seekAndPlay = (seconds: number) => {
    if (!video) return
    player.dataset.userPaused = 'false'
    const applySeek = () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 14
      video.currentTime = Math.min(Math.max(0, seconds), Math.max(0, duration - 0.1))
      syncTimeline()
      video.play().catch(() => syncControlState(true))
    }
    if (video.readyState >= 1) {
      applySeek()
    } else {
      video.addEventListener('loadedmetadata', applySeek, { once: true })
      video.load()
    }
  }

  const syncMuteState = () => {
    if (!video || !muteBtn) return
    const audible = !video.muted
    muteBtn.setAttribute('aria-pressed', String(audible))
    const label = audible ? muteBtn.dataset.labelMute : muteBtn.dataset.labelUnmute
    if (label) muteBtn.setAttribute('aria-label', label)
    if (mutedIcon) mutedIcon.hidden = audible
    if (unmutedIcon) unmutedIcon.hidden = !audible
    if (muteText) muteText.textContent = audible ? 'Voz activa' : 'Voz'
  }

  if (video) {
    video.addEventListener('play', () => syncControlState(false))
    video.addEventListener('pause', () => syncControlState(true))
    video.addEventListener('timeupdate', syncTimeline)
    video.addEventListener('loadedmetadata', syncTimeline)
    video.addEventListener('seeked', syncTimeline)
    video.addEventListener('volumechange', syncMuteState)
    syncMuteState()
  }

  if (reducedMotion || manualPlay) {
    player.dataset.userPaused = 'true'
    syncControlState(true)
    if (motionObserver && video && !reducedMotion) {
      motionObserver.observe(player)
    }
  } else if (motionObserver && video) {
    syncControlState(true)
    motionObserver.observe(player)
  }

  posterPlayBtn?.addEventListener('click', () => {
    if (!video) return
    player.dataset.userPaused = 'false'
    video.play().catch(() => syncControlState(true))
  })

  toggleBtn?.addEventListener('click', () => {
    if (!video) {
      syncControlState(!player.classList.contains('is-paused'))
      return
    }
    if (video.paused) {
      player.dataset.userPaused = 'false'
      video.play().catch(() => syncControlState(true))
    } else {
      player.dataset.userPaused = 'true'
      video.pause()
    }
  })

  muteBtn?.addEventListener('click', () => {
    if (!video) return
    video.muted = !video.muted
    syncMuteState()
    if (!video.muted && video.paused) {
      player.dataset.userPaused = 'false'
      video.play().catch(() => syncControlState(true))
    }
  })

  chapterBtns.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      applyActiveChapter(index)
      const target = Number(btn.dataset.motionSeek ?? 0)
      if (Number.isFinite(target)) seekAndPlay(target)
    })
  })

  scrubBtn?.addEventListener('click', event => {
    if (!video) return
    const rect = scrubBtn.getBoundingClientRect()
    const ratio = rect.width > 0 ? Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) : 0
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 14
    seekAndPlay(ratio * duration)
  })
})

// 9b. GenAI ElevenLabs Synchronized Audio + HTML/SVG Slides (/genai/)
type AudioSceneMeta = { id: string; index: string; label: string; start: number; end: number }
type AudioCueMeta = { id: string; sceneId: string; focus: string; tag: string; display: string; start: number; end: number }

document.querySelectorAll<HTMLElement>('[data-genai-audio-stage]').forEach(stage => {
  const audio = stage.querySelector<HTMLAudioElement>('[data-gax-audio]')
  const toggleBtn = stage.querySelector<HTMLButtonElement>('[data-gax-toggle]')
  const playIcon = toggleBtn?.querySelector<HTMLElement>('[data-gax-icon-play]')
  const pauseIcon = toggleBtn?.querySelector<HTMLElement>('[data-gax-icon-pause]')
  const scrubBtn = stage.querySelector<HTMLButtonElement>('[data-gax-scrub]')
  const fill = stage.querySelector<HTMLElement>('[data-gax-fill]')
  const rateBtn = stage.querySelector<HTMLButtonElement>('[data-gax-rate]')
  const sceneReadout = stage.querySelector<HTMLElement>('[data-gax-scene-readout]')
  const timeReadout = stage.querySelector<HTMLElement>('[data-gax-time]')
  const captionTime = stage.querySelector<HTMLElement>('[data-gax-caption-time]')
  const captionTag = stage.querySelector<HTMLElement>('[data-gax-caption-tag]')
  const captionText = stage.querySelector<HTMLElement>('[data-gax-caption-text]')
  const scenePanels = [...stage.querySelectorAll<HTMLElement>('[data-gax-scene]')]
  const sceneHeads = [...stage.querySelectorAll<HTMLElement>('[data-gax-scene-head]')]
  const sceneBadges = [...stage.querySelectorAll<HTMLElement>('[data-gax-scene-badge]')]
  const sceneBtns = [...stage.querySelectorAll<HTMLButtonElement>('[data-gax-jump-scene]')]
  const focusBoxes = [...stage.querySelectorAll<HTMLElement>('[data-focus-box]')]
  const parentCourse = stage.closest<HTMLElement>('.course-section')

  let scenes: AudioSceneMeta[] = []
  let cues: AudioCueMeta[] = []
  try {
    scenes = JSON.parse(stage.dataset.audioScenes ?? '[]') as AudioSceneMeta[]
    cues = JSON.parse(stage.dataset.audioCues ?? '[]') as AudioCueMeta[]
  } catch {
    return
  }

  const fallbackDuration = Number(stage.dataset.audioDuration ?? 100) || 100
  const rates = [1, 1.25, 1.5]
  let rateIdx = 0
  let virtualTime = 0
  let rafId = 0

  const getDuration = () => (
    audio && Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : fallbackDuration
  )

  const syncPlayState = (playing: boolean) => {
    stage.dataset.playing = String(playing)
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(playing))
      const label = playing ? toggleBtn.dataset.labelPause : toggleBtn.dataset.labelPlay
      if (label) toggleBtn.setAttribute('aria-label', label)
    }
    if (playIcon) playIcon.hidden = playing
    if (pauseIcon) pauseIcon.hidden = !playing
  }

  const applyVisualState = (time: number) => {
    const duration = getDuration()
    const clamped = Math.min(duration, Math.max(0, time))
    virtualTime = clamped

    const pct = duration > 0 ? (clamped / duration) * 100 : 0
    if (fill) fill.style.width = `${pct.toFixed(2)}%`
    if (timeReadout) timeReadout.textContent = `${formatSeconds(clamped)} / ${formatSeconds(duration)}`

    let activeCue = cues[0]
    for (const cue of cues) {
      if (clamped + 0.06 >= cue.start) activeCue = cue
    }
    if (!activeCue) return

    const activeScene = scenes.find(s => s.id === activeCue.sceneId) ?? scenes[0]
    if (activeScene) {
      stage.dataset.activeScene = activeScene.id
      if (sceneReadout) sceneReadout.textContent = activeScene.label
      scenePanels.forEach(panel => {
        panel.dataset.active = String(panel.dataset.gaxScene === activeScene.id)
      })
      sceneHeads.forEach(head => {
        head.dataset.active = String(head.dataset.gaxSceneHead === activeScene.id)
      })
      sceneBadges.forEach(badge => {
        badge.dataset.active = String(badge.dataset.gaxSceneBadge === activeScene.id)
      })
      sceneBtns.forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.gaxJumpScene === activeScene.id))
      })
    }

    stage.dataset.activeFocus = activeCue.focus
    focusBoxes.forEach(box => {
      box.dataset.focusActive = String(box.dataset.focusBox === activeCue.focus)
    })
    if (captionTime) captionTime.textContent = formatSeconds(activeCue.start)
    if (captionTag) captionTag.textContent = activeCue.tag
    if (captionText && captionText.textContent !== activeCue.display) {
      captionText.textContent = activeCue.display
    }
  }

  const seekAudio = (seconds: number, autoplay: boolean) => {
    const target = Math.min(Math.max(0, seconds), Math.max(0, getDuration() - 0.05))
    applyVisualState(target)
    if (!audio) return

    const commitSeek = () => {
      try {
        audio.currentTime = target
      } catch {
        // Ignore seek errors on unloaded codecs in headless environments
      }
      if (autoplay) {
        audio.play().catch(() => syncPlayState(false))
      }
    }

    if (audio.readyState >= 1) {
      commitSeek()
    } else if (autoplay) {
      audio.addEventListener('loadedmetadata', commitSeek, { once: true })
      audio.load()
    }
  }

  const tick = () => {
    if (!audio || audio.paused || audio.ended) {
      rafId = 0
      return
    }
    applyVisualState(audio.currentTime)
    rafId = requestAnimationFrame(tick)
  }

  if (audio) {
    audio.addEventListener('play', () => {
      syncPlayState(true)
      if (!rafId) rafId = requestAnimationFrame(tick)
    })
    audio.addEventListener('pause', () => {
      syncPlayState(false)
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    })
    audio.addEventListener('ended', () => {
      syncPlayState(false)
      applyVisualState(getDuration())
    })
    audio.addEventListener('timeupdate', () => applyVisualState(audio.currentTime))
    audio.addEventListener('loadedmetadata', () => {
      if (virtualTime > 0 && Math.abs(audio.currentTime - virtualTime) > 0.25) {
        audio.currentTime = virtualTime
      }
      applyVisualState(audio.currentTime || virtualTime)
    })

    if (parentCourse?.id) {
      addEventListener('hashchange', () => {
        if (!audio.paused && location.hash && location.hash !== `#${parentCourse.id}`) {
          audio.pause()
        }
      })
    }
  }

  toggleBtn?.addEventListener('click', () => {
    if (!audio) return
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0
      else if (virtualTime > 0 && audio.readyState === 0) {
        seekAudio(virtualTime, true)
        return
      }
      audio.play().catch(() => syncPlayState(false))
    } else {
      audio.pause()
    }
  })

  rateBtn?.addEventListener('click', () => {
    rateIdx = (rateIdx + 1) % rates.length
    const rate = rates[rateIdx]
    if (audio) audio.playbackRate = rate
    const label = `${String(rate).replace('.', ',')}×`
    rateBtn.textContent = label
    rateBtn.setAttribute('aria-label', `Cambiar velocidad de reproducción (actual ${label})`)
  })

  scrubBtn?.addEventListener('click', event => {
    const rect = scrubBtn.getBoundingClientRect()
    const ratio = rect.width > 0 ? Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) : 0
    const wasPlaying = Boolean(audio && !audio.paused)
    seekAudio(ratio * getDuration(), wasPlaying)
  })

  sceneBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.gaxTimeTarget ?? 0)
      const wasPlaying = Boolean(audio && !audio.paused)
      if (Number.isFinite(target)) seekAudio(target, wasPlaying)
    })
  })

  syncPlayState(false)
  applyVisualState(0)
})

// 10. Native <dialog> Command Palette (Ctrl+K / Cmd+K)
const dialog = document.querySelector<HTMLDialogElement>('[data-cmdk-dialog]')
if (dialog) {
  const input = dialog.querySelector<HTMLInputElement>('[data-cmdk-input]')
  const items = [...dialog.querySelectorAll<HTMLElement>('[data-cmdk-item]')]
  const empty = dialog.querySelector<HTMLElement>('[data-cmdk-empty]')
  const filterItems = (query: string) => {
    const q = query.trim().toLowerCase()
    let shown = 0
    items.forEach(item => {
      const hay = `${item.textContent ?? ''} ${item.dataset.keywords ?? ''}`.toLowerCase()
      const match = !q || hay.includes(q)
      item.hidden = !match
      if (match) shown += 1
    })
    if (empty) empty.hidden = shown > 0
  }
  const openPalette = () => {
    if (dialog.open) return
    dialog.showModal()
    if (input) {
      input.value = ''
      input.focus()
      filterItems('')
    }
  }
  const closePalette = () => { if (dialog.open) dialog.close() }

  document.querySelectorAll<HTMLButtonElement>('[data-cmdk-open]').forEach(btn => {
    btn.addEventListener('click', openPalette)
  })
  dialog.querySelector('[data-cmdk-close]')?.addEventListener('click', closePalette)
  dialog.addEventListener('click', event => { if (event.target === dialog) closePalette() })
  dialog.querySelectorAll<HTMLElement>('[data-cmdk-action="close"]').forEach(el => {
    el.addEventListener('click', closePalette)
  })
  input?.addEventListener('input', () => filterItems(input.value))

  addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      if (dialog.open) closePalette()
      else openPalette()
    }
  })
}
