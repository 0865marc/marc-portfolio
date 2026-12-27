import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from '@playwright/test'

const root = process.cwd()
const outDir = join(root, 'public/media/projects')
const WIDTH = 1280
const HEIGHT = 720
const SCALE = 1.5 // 1920x1080 Full HD native vector/text rasterization
const FPS = 24
const DURATION = 14
const TOTAL_FRAMES = FPS * DURATION

const resolveFfmpeg = () => {
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH
  const cacheDir = join(homedir(), '.cache/ms-playwright')
  if (existsSync(cacheDir)) {
    const dirs = readdirSync(cacheDir)
      .filter(name => name.startsWith('ffmpeg-'))
      .sort()
      .reverse()
    for (const dir of dirs) {
      const candidate = join(cacheDir, dir, 'ffmpeg-linux')
      if (existsSync(candidate)) return candidate
    }
  }
  return 'ffmpeg'
}

const fontFaceCss = () => {
  const weights = [300, 400, 500, 600, 700, 900]
  const subsets = ['latin-ext', 'latin']
  const rules = []
  for (const weight of weights) {
    for (const subset of subsets) {
      const file = join(root, `node_modules/@fontsource/kanit/files/kanit-${subset}-${weight}-normal.woff2`)
      const b64 = readFileSync(file).toString('base64')
      rules.push(`@font-face {
  font-family: 'Kanit';
  font-style: normal;
  font-weight: ${weight};
  font-display: block;
  src: url(data:font/woff2;base64,${b64}) format('woff2');
}`)
    }
  }
  return rules.join('\n')
}

const svgDataUri = file => `data:image/svg+xml;base64,${readFileSync(file).toString('base64')}`

const sharedCss = (fontsCss, bgGradient, glowColor) => `
${fontsCss}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: ${WIDTH}px;
  height: ${HEIGHT}px;
  overflow: hidden;
  font-family: 'Kanit', system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
  background: ${bgGradient};
  color: #F3F2EE;
}
.stage {
  position: relative;
  width: ${WIDTH}px;
  height: ${HEIGHT}px;
  overflow: hidden;
  background: ${bgGradient};
}
.stage::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px);
  background-size: 40px 40px;
  pointer-events: none;
}
.stage::after {
  content: "";
  position: absolute;
  inset: -120px;
  background: radial-gradient(620px circle at 50% 48%, ${glowColor}, transparent 68%);
  pointer-events: none;
}
.hud {
  position: absolute;
  top: 22px;
  left: 34px;
  right: 34px;
  z-index: 40;
  display: flex;
  justify-content: space-between;
  align-items: center;
  pointer-events: none;
}
.hud-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 7px 15px;
  border-radius: 999px;
  background: rgba(15, 16, 15, 0.84);
  border: 1px solid rgba(255, 255, 255, 0.14);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: #EAE8E0;
}
.hud-pill--quiet {
  color: #B9B7AE;
  background: rgba(15, 16, 15, 0.65);
}
.hud-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #FF5A1F;
  box-shadow: 0 0 10px rgba(255, 90, 31, 0.7);
}
.scene {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 68px 44px 30px;
  opacity: 0;
  pointer-events: none;
}
.cursor {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 60;
  width: 30px;
  height: 30px;
  pointer-events: none;
  opacity: 0;
  filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.45));
}
.cursor-ripple {
  position: absolute;
  top: -12px;
  left: -12px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2.5px solid #FF5A1F;
  opacity: 0;
  transform: scale(0.2);
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
`

const mathHelpersJs = `
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = x => {
  const c = clamp(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
const easeOutBack = x => {
  const c = clamp(x);
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
};
const lerp = (a, b, x) => a + (b - a) * x;
const sceneVis = (t, start, end, fadeIn = 0.38, fadeOut = 0.34) => {
  if (t < start - 0.05 || t > end + 0.05) return 0;
  const fin = start === 0 ? 1 : easeOut(prog(t, start, start + fadeIn));
  const fout = end >= 14 ? (1 - easeInOut(prog(t, 13.55, 14))) : (1 - easeInOut(prog(t, end - fadeOut, end)));
  return Math.min(fin, fout);
};
const setCursor = (el, rippleEl, x, y, opacity, clickT = -1) => {
  el.style.opacity = opacity.toFixed(3);
  const press = clickT >= 0 && clickT <= 0.24 ? (1 - 0.14 * Math.sin((clickT / 0.24) * Math.PI)) : 1;
  el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + press.toFixed(3) + ')';
  if (clickT >= 0 && clickT <= 0.45) {
    const p = clickT / 0.45;
    rippleEl.style.opacity = ((1 - p) * 0.9).toFixed(3);
    rippleEl.style.transform = 'scale(' + lerp(0.35, 1.9, easeOut(p)).toFixed(3) + ')';
  } else {
    rippleEl.style.opacity = '0';
  }
};
`

const iconCheck = (size = 15) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" style="display:inline-block;vertical-align:-2px;flex:0 0 auto;"><path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const iconArrowNE = (size = 13) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" style="display:inline-block;vertical-align:-1.5px;flex:0 0 auto;"><path d="M4.5 11.5L11.5 4.5M6 4.5H11.5V10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const iconArrowR = (size = 14) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" style="display:inline-block;vertical-align:-2px;flex:0 0 auto;"><path d="M3 8H12.5M8.5 4L12.5 8L8.5 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`

const cursorSvg = `
<div id="cursor" class="cursor">
  <div id="cursor-ripple" class="cursor-ripple"></div>
  <svg width="26" height="28" viewBox="0 0 26 28" fill="none">
    <path d="M3 2L22 14.2L12.9 15.8L16.8 24.4L13.3 26L9.4 17.4L3 22.8V2Z" fill="#141414" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>
  </svg>
</div>`

const buildButipuntHtml = (fontsCss, logoUri) => `<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<style>
${sharedCss(fontsCss, 'linear-gradient(135deg, #0D1915 0%, #151412 58%, #1C1714 100%)', 'rgba(36, 87, 72, 0.26)')}
.bp-window {
  width: 1170px;
  height: 598px;
  border-radius: 20px;
  background: #F7F4EC;
  color: #182D29;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 32px 70px rgba(0, 0, 0, 0.52);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.bp-top {
  height: 62px;
  padding: 0 28px;
  border-bottom: 1px solid #DFD9C9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #FBF9F4;
}
.bp-brand { display: flex; align-items: center; gap: 14px; }
.bp-brand img { height: 34px; width: auto; display: block; }
.bp-save {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 400;
  color: #3C594F;
}
.bp-save-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #2D7A5E;
}
/* Scene 1: Setup */
.bp-s1-body {
  flex: 1;
  display: grid;
  grid-template-columns: 0.88fr 1.12fr;
  gap: 34px;
  padding: 30px 36px;
  align-items: center;
}
.bp-kicker {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #9A4A36;
}
.bp-serif {
  font-family: Georgia, 'Times New Roman', serif;
  color: #1E4D3E;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.bp-s1-title {
  margin-top: 10px;
  font-size: 56px;
  line-height: 0.98;
}
.bp-s1-copy {
  margin-top: 18px;
  font-size: 18px;
  font-weight: 300;
  line-height: 1.5;
  color: #3E504B;
}
.bp-suits {
  margin-top: 26px;
  display: flex;
  gap: 20px;
  font-size: 24px;
  color: #D7684F;
}
.bp-form-card {
  background: #FCFBF7;
  border: 1px solid #DFD7C5;
  border-radius: 16px;
  padding: 22px 24px;
  box-shadow: 0 10px 26px rgba(24, 45, 41, 0.06);
}
.bp-form-row {
  display: grid;
  grid-template-columns: 1.4fr 0.6fr;
  gap: 14px;
  margin-top: 14px;
}
.bp-field label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: #536660;
  margin-bottom: 5px;
}
.bp-input {
  height: 40px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid #D5CEBE;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  font-size: 15px;
  font-weight: 500;
  color: #182D29;
}
.bp-pairs-grid {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.bp-pair-box {
  padding: 10px 13px;
  border-radius: 11px;
  border: 1px solid #E2DBCC;
  background: #F8F5EE;
}
.bp-pair-box span {
  display: block;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  color: #9A4A36;
  letter-spacing: 0.08em;
}
.bp-pair-box strong {
  display: block;
  margin-top: 2px;
  font-size: 15px;
  font-weight: 500;
  color: #182D29;
}
.bp-form-foot {
  margin-top: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.bp-btn-primary {
  padding: 11px 22px;
  border-radius: 10px;
  background: #245748;
  color: #FAF8F2;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.01em;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 6px 16px rgba(36, 87, 72, 0.25);
}
.bp-btn-outline {
  padding: 9px 16px;
  border-radius: 10px;
  border: 1px solid #C8C0AE;
  background: #FFFFFF;
  color: #1E4D3E;
  font-size: 14px;
  font-weight: 500;
}

/* Scene 2: Active Round Split */
.bp-s2-body {
  flex: 1;
  display: grid;
  grid-template-columns: 1.24fr 0.76fr;
  gap: 24px;
  padding: 20px 28px 24px;
  align-items: stretch;
}
.bp-round-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.bp-round-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  border-radius: 999px;
  background: #245748;
  color: #FAF8F2;
  font-size: 12px;
  font-weight: 500;
}
.bp-tables {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.bp-table-card {
  display: grid;
  grid-template-columns: 74px 1fr 122px 54px;
  align-items: center;
  gap: 14px;
  padding: 13px 16px;
  border-radius: 14px;
  border: 1.5px solid #DED7C6;
  background: #FCFBF7;
}
.bp-table-card.is-done {
  border-color: #245748;
  background: #F4F9F6;
}
.bp-table-num {
  text-align: center;
  border-right: 1px solid #E5DFD0;
  padding-right: 12px;
}
.bp-table-num span {
  display: block;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  color: #9A4A36;
}
.bp-table-num strong {
  font-family: Georgia, serif;
  font-size: 28px;
  color: #1E4D3E;
  line-height: 1.05;
}
.bp-match-rows { display: flex; flex-direction: column; gap: 10px; }
.bp-match-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.bp-match-row strong { font-size: 16px; font-weight: 600; color: #1E4D3E; }
.bp-match-row span { font-size: 13px; font-weight: 300; color: #5B6B65; }
.bp-scores { display: flex; flex-direction: column; gap: 8px; }
.bp-score-box {
  height: 36px;
  border-radius: 8px;
  border: 1.5px solid #D4CCBA;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 17px;
  font-weight: 700;
  color: #182D29;
}
.bp-score-box.active { border-color: #245748; background: #EEF7F3; }
.bp-check {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  border: 1.5px solid #D4CCBA;
  background: #FFFFFF;
  color: #909E99;
  display: grid;
  place-items: center;
  font-size: 20px;
  font-weight: 700;
}
.bp-check.confirmed {
  background: #245748;
  border-color: #245748;
  color: #FFFFFF;
}
.bp-tie-tag {
  display: inline-block;
  margin-left: 8px;
  padding: 2px 7px;
  border-radius: 999px;
  background: #FBE9E4;
  color: #A83E26;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.bp-standings {
  border-radius: 16px;
  border: 1px solid #DFD7C5;
  background: #FCFBF7;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
}
.bp-standings-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 10px;
  border-bottom: 1px solid #E4DDD0;
}
.bp-st-cols {
  display: grid;
  grid-template-columns: 36px 1fr 38px 50px 44px;
  gap: 6px;
  padding: 9px 6px 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  color: #6B7873;
  border-bottom: 1px solid #E9E2D4;
}
.bp-st-list {
  position: relative;
  flex: 1;
  margin-top: 4px;
}
.bp-st-row {
  position: absolute;
  left: 0;
  right: 0;
  height: 54px;
  display: grid;
  grid-template-columns: 36px 1fr 38px 50px 44px;
  gap: 6px;
  align-items: center;
  padding: 0 6px;
  background: #FCFBF7;
  border-bottom: 1px solid #EFEADF;
  border-radius: 8px;
}
.bp-st-row.leader {
  background: #EAF4EF;
  z-index: 3;
}
.bp-st-pos {
  font-family: Georgia, serif;
  font-size: 18px;
  font-weight: 700;
  color: #1E4D3E;
  text-align: center;
}
.bp-st-name strong { display: block; font-size: 14px; font-weight: 600; color: #1E4D3E; line-height: 1.15; }
.bp-st-name span { display: block; font-size: 11.5px; font-weight: 300; color: #5C6B66; }
.bp-st-num {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 14px;
  font-weight: 700;
  text-align: right;
  color: #182D29;
}
.bp-st-dif-pos { color: #1A6A4E; }
.bp-st-dif-neg { color: #A6422D; }

/* Scene 3: Hall Fullscreen Projection */
.bp-s3-body {
  flex: 1;
  padding: 28px 36px 26px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: #F7F4EC;
}
.bp-proj-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
.bp-proj-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}
.bp-proj-card {
  background: #FFFFFF;
  border: 2px solid #245748;
  border-radius: 18px;
  padding: 22px 22px 24px;
  box-shadow: 0 12px 28px rgba(24, 45, 41, 0.08);
}
.bp-proj-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 14px;
  border-bottom: 1px solid #E6E0D3;
}
.bp-proj-mesa {
  font-family: Georgia, serif;
  font-size: 32px;
  font-weight: 700;
  color: #1E4D3E;
}
.bp-proj-seed {
  padding: 4px 10px;
  border-radius: 999px;
  background: #EAF4EF;
  color: #1E4D3E;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 700;
}
.bp-proj-team {
  margin-top: 16px;
}
.bp-proj-team strong {
  display: block;
  font-size: 24px;
  font-weight: 600;
  color: #142824;
  line-height: 1.15;
}
.bp-proj-team span {
  font-size: 14px;
  font-weight: 300;
  color: #536660;
}
.bp-proj-vs {
  margin: 12px 0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 700;
  color: #D7684F;
}
.bp-proj-vs::before, .bp-proj-vs::after {
  content: "";
  flex: 1;
  height: 1px;
  background: #E6E0D3;
}
.bp-proj-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 14px;
  border-top: 1px solid #DFD7C5;
  font-size: 15px;
  color: #3E544C;
}

/* Scene 4: Outro */
.outro {
  text-align: center;
  max-width: 960px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}
.outro-brand {
  background: #FFFFFF;
  padding: 14px 28px;
  border-radius: 16px;
  box-shadow: 0 18px 40px rgba(0,0,0,0.35);
}
.outro-brand img { height: 48px; width: auto; display: block; }
.outro h2 {
  font-size: 56px;
  font-weight: 900;
  line-height: 1.02;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: #F3F2EE;
}
.outro h2 em {
  font-style: normal;
  color: #FF8559;
}
.outro p {
  font-size: 22px;
  font-weight: 300;
  color: #CFCDC5;
}
.outro-chips {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}
.outro-chip {
  padding: 9px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(255,255,255,0.06);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #F3F2EE;
}
</style>
</head>
<body>
<div class="stage">
  <div class="hud">
    <div class="hud-pill"><span class="hud-dot"></span><span id="hud-chapter">01 · PREPARACIÓN</span></div>
    <div class="hud-pill hud-pill--quiet">BUTIPUNT · SIN REGISTRO · GUARDADO LOCAL</div>
  </div>

  <!-- SCENE 1: SETUP -->
  <section id="s1" class="scene">
    <div id="s1-win" class="bp-window">
      <div class="bp-top">
        <div class="bp-brand"><img src="${logoUri}" alt="" /></div>
        <div class="bp-save"><span class="bp-save-dot"></span>Guardado automáticamente en este navegador</div>
      </div>
      <div class="bp-s1-body">
        <div>
          <p class="bp-kicker">SIN CUENTAS · SIN SERVIDOR</p>
          <h1 class="bp-serif bp-s1-title">Prepara el<br />torneo.</h1>
          <p class="bp-s1-copy">Elige el nombre, fija las rondas, inscribe las parejas y sortea la primera ronda en segundos.</p>
          <div class="bp-suits"><span>♠</span><span>♥</span><span>♦</span><span>♣</span></div>
        </div>
        <div class="bp-form-card">
          <p class="bp-kicker">PREPARACIÓN</p>
          <div class="bp-form-row">
            <div class="bp-field">
              <label>Nombre del campeonato</label>
              <div class="bp-input">Torneo de Butifarra · Sala Local</div>
            </div>
            <div class="bp-field">
              <label>Rondas</label>
              <div class="bp-input">3 rondas</div>
            </div>
          </div>
          <div class="bp-pairs-grid">
            <div id="p1" class="bp-pair-box"><span>PAREJA 1</span><strong>Marc · Jordi</strong></div>
            <div id="p2" class="bp-pair-box"><span>PAREJA 2</span><strong>Anna · Pau</strong></div>
            <div id="p3" class="bp-pair-box"><span>PAREJA 3</span><strong>Marta · Oriol</strong></div>
            <div id="p4" class="bp-pair-box"><span>PAREJA 4</span><strong>Laia · Pere</strong></div>
            <div id="p5" class="bp-pair-box"><span>PAREJA 5</span><strong>Núria · Toni</strong></div>
            <div id="p6" class="bp-pair-box"><span>PAREJA 6</span><strong>Carla · Biel</strong></div>
          </div>
          <div class="bp-form-foot">
            <span class="mono" style="font-size:12px;color:#536660;">6 PAREJAS INSCRITAS · PAR</span>
            <div id="btn-draw" class="bp-btn-primary">Sortear primera ronda ${iconArrowR(15)}</div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- SCENE 2: LIVE TABLES + STANDINGS -->
  <section id="s2" class="scene">
    <div id="s2-win" class="bp-window">
      <div class="bp-top">
        <div class="bp-brand">
          <img src="${logoUri}" alt="" />
          <span class="bp-round-badge">Ronda 1 de 3</span>
        </div>
        <div style="display:flex;align-items:center;gap:14px;">
          <span class="bp-save"><span class="bp-save-dot"></span>Autoguardado · 100% local</span>
          <span id="btn-proj" class="bp-btn-primary" style="padding:8px 16px;font-size:13.5px;">Ver emparejamientos ${iconArrowNE(13)}</span>
        </div>
      </div>
      <div class="bp-s2-body">
        <div>
          <div class="bp-round-head">
            <div>
              <p class="bp-kicker">RONDA ACTUAL · ANOTACIÓN EN VIVO</p>
              <h2 class="bp-serif" style="font-size:32px;line-height:1.05;margin-top:2px;">Mesas y resultados</h2>
            </div>
            <span class="bp-btn-outline">Definir emparejamientos</span>
          </div>
          <div class="bp-tables">
            <div id="t1" class="bp-table-card">
              <div class="bp-table-num"><span>MESA</span><strong>1</strong></div>
              <div class="bp-match-rows">
                <div class="bp-match-row"><strong>Pareja 1</strong><span>Marc · Jordi</span></div>
                <div class="bp-match-row"><strong>Pareja 2</strong><span>Anna · Pau</span></div>
              </div>
              <div class="bp-scores">
                <div id="t1-a" class="bp-score-box">—</div>
                <div id="t1-b" class="bp-score-box">—</div>
              </div>
              <div id="t1-ok" class="bp-check">${iconCheck(19)}</div>
            </div>
            <div id="t2" class="bp-table-card">
              <div class="bp-table-num"><span>MESA</span><strong>2</strong></div>
              <div class="bp-match-rows">
                <div class="bp-match-row"><strong>Pareja 3</strong><span>Marta · Oriol</span><span id="tie-badge" class="bp-tie-tag" style="opacity:0;">EMPATE</span></div>
                <div class="bp-match-row"><strong>Pareja 4</strong><span>Laia · Pere</span></div>
              </div>
              <div class="bp-scores">
                <div id="t2-a" class="bp-score-box">—</div>
                <div id="t2-b" class="bp-score-box">—</div>
              </div>
              <div id="t2-ok" class="bp-check">${iconCheck(19)}</div>
            </div>
            <div id="t3" class="bp-table-card">
              <div class="bp-table-num"><span>MESA</span><strong>3</strong></div>
              <div class="bp-match-rows">
                <div class="bp-match-row"><strong>Pareja 5</strong><span>Núria · Toni</span></div>
                <div class="bp-match-row"><strong>Pareja 6</strong><span>Carla · Biel</span></div>
              </div>
              <div class="bp-scores">
                <div id="t3-a" class="bp-score-box">—</div>
                <div id="t3-b" class="bp-score-box">—</div>
              </div>
              <div id="t3-ok" class="bp-check">${iconCheck(19)}</div>
            </div>
          </div>
        </div>

        <div class="bp-standings">
          <div class="bp-standings-head">
            <div>
              <p class="bp-kicker">EN DIRECTO</p>
              <h3 class="bp-serif" style="font-size:26px;line-height:1.05;">Clasificación</h3>
            </div>
            <span style="color:#D7684F;font-size:22px;">♠</span>
          </div>
          <div class="bp-st-cols">
            <span>POS</span><span>PAREJA</span><span style="text-align:right">V</span><span style="text-align:right">DIF.</span><span style="text-align:right">PF</span>
          </div>
          <div id="st-list" class="bp-st-list"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- SCENE 3: FULLSCREEN PROJECTION -->
  <section id="s3" class="scene">
    <div id="s3-win" class="bp-window">
      <div class="bp-top">
        <div class="bp-brand">
          <img src="${logoUri}" alt="" />
          <span class="bp-round-badge" style="background:#D7684F;">PANTALLA COMPLETA · SALA</span>
        </div>
        <span class="mono" style="font-size:13px;font-weight:700;color:#1E4D3E;">EMPAREJAMIENTOS 1–2 · 3–4 · 5–6</span>
      </div>
      <div class="bp-s3-body">
        <div class="bp-proj-head">
          <div>
            <p class="bp-kicker">SIGUIENTE RONDA · PROYECCIÓN PARA JUGADORES</p>
            <h2 class="bp-serif" style="font-size:46px;line-height:1.02;margin-top:4px;">Ronda 2 — Mesas asignadas</h2>
          </div>
          <span class="bp-btn-outline" style="font-size:13px;">Orden: V → Dif. → PF → Inscripción</span>
        </div>
        <div class="bp-proj-grid">
          <div id="proj-1" class="bp-proj-card">
            <div class="bp-proj-top"><span class="bp-proj-mesa">Mesa 01</span><span class="bp-proj-seed">1º vs 2º</span></div>
            <div class="bp-proj-team"><strong>Pareja 5</strong><span>Núria · Toni · 1V · +42</span></div>
            <div class="bp-proj-vs">CONTRA</div>
            <div class="bp-proj-team"><strong>Pareja 1</strong><span>Marc · Jordi · 1V · +27</span></div>
          </div>
          <div id="proj-2" class="bp-proj-card">
            <div class="bp-proj-top"><span class="bp-proj-mesa">Mesa 02</span><span class="bp-proj-seed">3º vs 4º</span></div>
            <div class="bp-proj-team"><strong>Pareja 3</strong><span>Marta · Oriol · Empate</span></div>
            <div class="bp-proj-vs">CONTRA</div>
            <div class="bp-proj-team"><strong>Pareja 4</strong><span>Laia · Pere · Empate</span></div>
          </div>
          <div id="proj-3" class="bp-proj-card">
            <div class="bp-proj-top"><span class="bp-proj-mesa">Mesa 03</span><span class="bp-proj-seed">5º vs 6º</span></div>
            <div class="bp-proj-team"><strong>Pareja 2</strong><span>Anna · Pau · 74 PF</span></div>
            <div class="bp-proj-vs">CONTRA</div>
            <div class="bp-proj-team"><strong>Pareja 6</strong><span>Carla · Biel · 62 PF</span></div>
          </div>
        </div>
        <div class="bp-proj-foot">
          <span><strong>Cero colas en organización:</strong> cada pareja ve su mesa desde toda la sala.</span>
          <span class="mono" style="font-size:12.5px;font-weight:700;color:#245748;">● CORREGIBLE EN VIVO · SIN CORTES DE RED</span>
        </div>
      </div>
    </div>
  </section>

  <!-- SCENE 4: OUTRO -->
  <section id="s4" class="scene">
    <div id="s4-box" class="outro">
      <div class="outro-brand"><img src="${logoUri}" alt="" /></div>
      <h2>Validado en directo con <em>100 personas</em></h2>
      <p>Torneo presencial en Granyena de les Garrigues · 100% en navegador</p>
      <div class="outro-chips">
        <span class="outro-chip">SIN REGISTRO NI BACKEND</span>
        <span class="outro-chip">V · DIF. · PF + EMPATES</span>
        <span class="outro-chip">PROYECCIÓN EN SALA</span>
      </div>
    </div>
  </section>

  ${cursorSvg}
</div>

<script>
${mathHelpersJs}

const teams = [
  { id: 1, name: 'Pareja 1', players: 'Marc · Jordi' },
  { id: 2, name: 'Pareja 2', players: 'Anna · Pau' },
  { id: 3, name: 'Pareja 3', players: 'Marta · Oriol' },
  { id: 4, name: 'Pareja 4', players: 'Laia · Pere' },
  { id: 5, name: 'Pareja 5', players: 'Núria · Toni' },
  { id: 6, name: 'Pareja 6', players: 'Carla · Biel' },
];

const stList = document.getElementById('st-list');
const rowEls = {};
teams.forEach((team, idx) => {
  const el = document.createElement('div');
  el.className = 'bp-st-row';
  el.innerHTML =
    '<div class="bp-st-pos">' + (idx + 1) + '</div>' +
    '<div class="bp-st-name"><strong>' + team.name + '</strong><span>' + team.players + '</span></div>' +
    '<div class="bp-st-num" data-v>0</div>' +
    '<div class="bp-st-num" data-dif>0</div>' +
    '<div class="bp-st-num" data-pf>0</div>';
  stList.appendChild(el);
  rowEls[team.id] = el;
});

const hudChapter = document.getElementById('hud-chapter');
const cursor = document.getElementById('cursor');
const ripple = document.getElementById('cursor-ripple');
const s1 = document.getElementById('s1');
const s2 = document.getElementById('s2');
const s3 = document.getElementById('s3');
const s4 = document.getElementById('s4');

window.renderAt = function(t) {
  if (t < 3.3) hudChapter.textContent = '01 · PREPARACIÓN SIN REGISTRO';
  else if (t < 8.2) hudChapter.textContent = '02 · MESAS Y CLASIFICACIÓN EN DIRECTO';
  else if (t < 11.4) hudChapter.textContent = '03 · PROYECCIÓN EN SALA';
  else hudChapter.textContent = '04 · VALIDADO EN PRODUCCIÓN';

  // Scene 1 (0 - 3.3)
  const v1 = sceneVis(t, 0, 3.3, 0.3, 0.35);
  s1.style.opacity = v1.toFixed(3);
  const s1In = prog(t, 0, 0.55);
  document.getElementById('s1-win').style.transform = s1In >= 1
    ? 'none'
    : 'translateY(' + lerp(16, 0, easeOut(s1In)).toFixed(1) + 'px) scale(' + lerp(0.975, 1.0, easeOut(s1In)).toFixed(4) + ')';

  for (let i = 1; i <= 6; i++) {
    const p = easeOut(prog(t, 0.25 + (i - 1) * 0.16, 0.65 + (i - 1) * 0.16));
    const el = document.getElementById('p' + i);
    el.style.opacity = p.toFixed(3);
    el.style.transform = p >= 1 ? 'none' : 'translateY(' + lerp(12, 0, p).toFixed(1) + 'px)';
  }
  const drawPress = prog(t, 2.45, 2.75);
  document.getElementById('btn-draw').style.transform =
    drawPress > 0 && drawPress < 1 ? 'scale(' + (1 - 0.05 * Math.sin(drawPress * Math.PI)).toFixed(4) + ')' : 'none';

  // Scene 2 (3.0 - 8.2)
  const v2 = sceneVis(t, 3.0, 8.2, 0.35, 0.35);
  s2.style.opacity = v2.toFixed(3);
  const s2In = prog(t, 3.0, 3.55);
  document.getElementById('s2-win').style.transform = s2In >= 1
    ? 'none'
    : 'translateY(' + lerp(18, 0, easeOut(s2In)).toFixed(1) + 'px) scale(' + lerp(0.98, 1.0, easeOut(s2In)).toFixed(4) + ')';

  // Match scores fill & confirm sequentially
  const m1Fill = prog(t, 3.7, 4.15);
  const m1Done = t >= 4.45;
  const m2Fill = prog(t, 4.75, 5.15);
  const m2Done = t >= 5.45;
  const m3Fill = prog(t, 5.75, 6.15);
  const m3Done = t >= 6.45;

  const setScore = (idA, idB, valA, valB, fill, done, cardId, okId) => {
    const a = document.getElementById(idA);
    const b = document.getElementById(idB);
    a.textContent = fill > 0.08 ? Math.round(valA * easeOut(fill)) : '—';
    b.textContent = fill > 0.08 ? Math.round(valB * easeOut(fill)) : '—';
    a.classList.toggle('active', fill > 0.05);
    b.classList.toggle('active', fill > 0.05);
    document.getElementById(cardId).classList.toggle('is-done', done);
    document.getElementById(okId).classList.toggle('confirmed', done);
  };
  setScore('t1-a', 't1-b', 101, 74, m1Fill, m1Done, 't1', 't1-ok');
  setScore('t2-a', 't2-b', 88, 88, m2Fill, m2Done, 't2', 't2-ok');
  setScore('t3-a', 't3-b', 104, 62, m3Fill, m3Done, 't3', 't3-ok');
  document.getElementById('tie-badge').style.opacity = easeOut(prog(t, 5.1, 5.45)).toFixed(3);

  // Smooth standings interpolation across 4 states: init -> after m1 -> after m2 -> after m3
  const states = [
    [
      { id: 1, v: 0, dif: 0, pf: 0 }, { id: 2, v: 0, dif: 0, pf: 0 }, { id: 3, v: 0, dif: 0, pf: 0 },
      { id: 4, v: 0, dif: 0, pf: 0 }, { id: 5, v: 0, dif: 0, pf: 0 }, { id: 6, v: 0, dif: 0, pf: 0 },
    ],
    [
      { id: 1, v: 1, dif: 27, pf: 101 }, { id: 3, v: 0, dif: 0, pf: 0 }, { id: 4, v: 0, dif: 0, pf: 0 },
      { id: 5, v: 0, dif: 0, pf: 0 }, { id: 6, v: 0, dif: 0, pf: 0 }, { id: 2, v: 0, dif: -27, pf: 74 },
    ],
    [
      { id: 1, v: 1, dif: 27, pf: 101 }, { id: 3, v: 0, dif: 0, pf: 88 }, { id: 4, v: 0, dif: 0, pf: 88 },
      { id: 5, v: 0, dif: 0, pf: 0 }, { id: 6, v: 0, dif: 0, pf: 0 }, { id: 2, v: 0, dif: -27, pf: 74 },
    ],
    [
      { id: 5, v: 1, dif: 42, pf: 104 }, { id: 1, v: 1, dif: 27, pf: 101 }, { id: 3, v: 0, dif: 0, pf: 88 },
      { id: 4, v: 0, dif: 0, pf: 88 }, { id: 2, v: 0, dif: -27, pf: 74 }, { id: 6, v: 0, dif: -42, pf: 62 },
    ],
  ];

  const rankOf = (st, id) => st.findIndex(r => r.id === id);
  const dataOf = (st, id) => st.find(r => r.id === id);

  let fromIdx = 0, toIdx = 0, blend = 0;
  if (t >= 6.45) { fromIdx = 2; toIdx = 3; blend = easeInOut(prog(t, 6.45, 7.0)); }
  else if (t >= 5.45) { fromIdx = 1; toIdx = 2; blend = easeInOut(prog(t, 5.45, 5.95)); }
  else if (t >= 4.45) { fromIdx = 0; toIdx = 1; blend = easeInOut(prog(t, 4.45, 4.95)); }

  teams.forEach(team => {
    const r0 = rankOf(states[fromIdx], team.id);
    const r1 = rankOf(states[toIdx], team.id);
    const d0 = dataOf(states[fromIdx], team.id);
    const d1 = dataOf(states[toIdx], team.id);
    const y = lerp(r0 * 58, r1 * 58, blend);
    const curPos = Math.round(lerp(r0, r1, blend)) + 1;
    const curV = Math.round(lerp(d0.v, d1.v, blend));
    const curDif = Math.round(lerp(d0.dif, d1.dif, blend));
    const curPf = Math.round(lerp(d0.pf, d1.pf, blend));
    const el = rowEls[team.id];
    el.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    el.classList.toggle('leader', curPos === 1 && curV > 0);
    el.querySelector('.bp-st-pos').textContent = String(curPos);
    el.querySelector('[data-v]').textContent = String(curV);
    const difEl = el.querySelector('[data-dif]');
    difEl.textContent = curDif > 0 ? '+' + curDif : String(curDif);
    difEl.className = 'bp-st-num ' + (curDif > 0 ? 'bp-st-dif-pos' : curDif < 0 ? 'bp-st-dif-neg' : '');
    el.querySelector('[data-pf]').textContent = String(curPf);
  });

  // Scene 3 (7.95 - 11.4)
  const v3 = sceneVis(t, 7.95, 11.4, 0.35, 0.35);
  s3.style.opacity = v3.toFixed(3);
  const s3In = prog(t, 7.95, 8.55);
  document.getElementById('s3-win').style.transform = s3In >= 1
    ? 'none'
    : 'scale(' + lerp(0.96, 1.0, easeOut(s3In)).toFixed(4) + ')';
  for (let i = 1; i <= 3; i++) {
    const raw = prog(t, 8.2 + (i - 1) * 0.22, 8.8 + (i - 1) * 0.22);
    const p = easeOutBack(raw);
    const el = document.getElementById('proj-' + i);
    el.style.opacity = clamp(p).toFixed(3);
    el.style.transform = raw >= 1 ? 'none' : 'translateY(' + lerp(22, 0, p).toFixed(1) + 'px)';
  }

  // Scene 4 (11.1 - 14.0)
  const v4 = sceneVis(t, 11.1, 14.0, 0.4, 0.4);
  s4.style.opacity = v4.toFixed(3);
  document.getElementById('s4-box').style.transform =
    'translateY(' + lerp(22, 0, easeOut(prog(t, 11.1, 11.75))).toFixed(1) + 'px)';

  // Cursor choreography
  if (t >= 1.75 && t <= 2.95) {
    const p = easeInOut(prog(t, 1.75, 2.45));
    setCursor(cursor, ripple, lerp(820, 1025, p), lerp(360, 560, p), Math.min(prog(t, 1.75, 1.95), 1 - prog(t, 2.75, 2.95)), t - 2.48);
  } else if (t >= 4.05 && t <= 6.85) {
    let x = 710, y = 315, clickT = -1;
    if (t < 4.95) {
      const p = easeInOut(prog(t, 4.05, 4.42));
      x = lerp(630, 718, p); y = lerp(330, 315, p); clickT = t - 4.45;
    } else if (t < 5.95) {
      const p = easeInOut(prog(t, 4.95, 5.42));
      x = 718; y = lerp(315, 444, p); clickT = t - 5.45;
    } else {
      const p = easeInOut(prog(t, 5.95, 6.42));
      x = 718; y = lerp(444, 572, p); clickT = t - 6.45;
    }
    const op = Math.min(prog(t, 4.05, 4.25), 1 - prog(t, 6.65, 6.85));
    setCursor(cursor, ripple, x, y, op, clickT);
  } else if (t >= 7.15 && t <= 8.0) {
    const p = easeInOut(prog(t, 7.15, 7.65));
    setCursor(cursor, ripple, lerp(760, 1110, p), lerp(340, 118, p), Math.min(prog(t, 7.15, 7.3), 1 - prog(t, 7.82, 8.0)), t - 7.68);
  } else {
    cursor.style.opacity = '0';
  }
};
window.renderAt(0);
</script>
</body>
</html>`

const buildAinkiiHtml = (fontsCss, logoUri) => `<!doctype html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<style>
${sharedCss(fontsCss, 'linear-gradient(135deg, #091712 0%, #0E1418 58%, #151412 100%)', 'rgba(16, 185, 129, 0.2)')}
.ak-window {
  width: 1170px;
  height: 598px;
  border-radius: 20px;
  background: #FFFFFF;
  color: #1A1A1A;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 32px 70px rgba(0, 0, 0, 0.55);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.ak-chrome {
  height: 44px;
  padding: 0 18px;
  background: #F4F3EF;
  border-bottom: 1px solid #E5E3DC;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ak-dots { display: flex; gap: 7px; }
.ak-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1.5px solid #C8C6BE;
}
.ak-chrome-title {
  font-size: 13px;
  font-weight: 400;
  color: #55544E;
}
.ak-chrome-pill {
  padding: 3px 10px;
  border-radius: 6px;
  border: 1px solid #D8D6CE;
  background: #FFFFFF;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 600;
  color: #55544E;
}
.ak-shell {
  flex: 1;
  display: grid;
  grid-template-columns: 248px 1fr;
  min-height: 0;
}
.ak-sidebar {
  background: #F4F3EF;
  border-right: 1px solid #E5E3DC;
  padding: 22px 18px;
  display: flex;
  flex-direction: column;
}
.ak-sidebar img { height: 34px; width: auto; display: block; margin-bottom: 18px; }
.ak-course-box {
  padding: 12px 14px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 1px solid #E4E2DA;
  margin-bottom: 20px;
}
.ak-course-box span {
  display: block;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #087755;
}
.ak-course-box strong {
  display: block;
  margin-top: 2px;
  font-size: 14.5px;
  font-weight: 600;
  color: #1A1A1A;
}
.ak-nav-label {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #7D7B73;
  margin-bottom: 8px;
}
.ak-nav-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 13px;
  border-radius: 10px;
  font-size: 14.5px;
  font-weight: 400;
  color: #4D4C47;
  margin-bottom: 4px;
}
.ak-nav-item.active {
  background: #FFFFFF;
  color: #141414;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  border: 1px solid #E4E2DA;
}
.ak-user {
  margin-top: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid #E5E3DC;
}
.ak-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #E4E2DA;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 600;
  color: #3D3C38;
}
.ak-main {
  padding: 26px 34px;
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
  position: relative;
}
.ak-kicker {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: #087755;
}
.ak-title {
  margin-top: 6px;
  font-size: 36px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #141414;
  line-height: 1.08;
}
.ak-sub {
  margin-top: 5px;
  font-size: 15.5px;
  font-weight: 300;
  color: #5C5B55;
}
.ak-module {
  margin-top: 20px;
  border: 1px solid #E6E4DD;
  border-radius: 16px;
  padding: 18px 20px;
  background: #FCFBF9;
}
.ak-mod-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.ak-mod-head strong { font-size: 18px; font-weight: 600; }
.ak-pill-green {
  padding: 4px 12px;
  border-radius: 999px;
  background: #E6F6EF;
  color: #087755;
  font-size: 12px;
  font-weight: 600;
}
.ak-k-row {
  margin-top: 12px;
  padding: 13px 16px;
  border-radius: 12px;
  border: 1px solid #E6E4DD;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.ak-k-row.highlight {
  background: #EFF9F4;
  border-color: #9EDAC0;
}
.ak-k-row strong { display: block; font-size: 15.5px; font-weight: 600; color: #141414; }
.ak-k-row span { font-size: 13px; font-weight: 300; color: #5B5A54; }
.ak-cta-green {
  padding: 8px 15px;
  border-radius: 10px;
  background: #E4E4E0;
  color: #6B6A64;
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
}
.ak-cta-green.unlocked {
  background: #087755;
  color: #FFFFFF;
  box-shadow: 0 6px 16px rgba(8, 119, 85, 0.28);
}
.ak-foot-note {
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid #ECEAE3;
  font-size: 13.5px;
  color: #464540;
  display: flex;
  align-items: center;
  gap: 8px;
}
.ak-foot-note strong { color: #087755; font-weight: 600; }

/* Scene 2: Quiz & Stats */
.ak-quiz-card {
  margin-top: 18px;
  border: 1px solid #E6E4DD;
  border-radius: 16px;
  padding: 20px 22px;
  background: #FFFFFF;
}
.ak-quiz-q {
  font-size: 20px;
  font-weight: 600;
  color: #141414;
  margin-bottom: 14px;
}
.ak-opt {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 15px;
  border-radius: 11px;
  border: 1.5px solid #E5E3DC;
  margin-bottom: 10px;
  font-size: 15px;
  color: #2B2B28;
}
.ak-opt.selected {
  border-color: #087755;
  background: #EFF9F4;
  color: #0A4734;
  font-weight: 500;
}
.ak-radio {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #B5B3AB;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
}
.ak-opt.selected .ak-radio {
  border-color: #087755;
  background: #087755;
  box-shadow: inset 0 0 0 3px #FFFFFF;
}
.ak-btn-dark {
  margin-top: 8px;
  padding: 11px 22px;
  border-radius: 11px;
  background: #141414;
  color: #FFFFFF;
  font-size: 15px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.ak-feedback {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: 14px;
  padding: 9px 15px;
  border-radius: 10px;
  background: #E6F6EF;
  color: #087755;
  font-size: 14px;
  font-weight: 600;
}
.ak-kpis {
  margin-top: 18px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.ak-kpi {
  border: 1px solid #E6E4DD;
  border-radius: 14px;
  padding: 16px 18px;
  background: #FCFBF9;
}
.ak-kpi > span { display: block; font-size: 13px; color: #5C5B55; }
.ak-kpi strong { display: flex; align-items: baseline; gap: 6px; margin-top: 8px; font-size: 40px; font-weight: 600; line-height: 1; color: #141414; }
.ak-kpi strong span { display: inline; font-size: inherit; color: inherit; }
.ak-kpi small { font-size: 20px; font-weight: 300; color: #6E6D66; }
.ak-heatmap-box {
  margin-top: 16px;
  border: 1px solid #E6E4DD;
  border-radius: 14px;
  padding: 16px 18px;
  background: #FFFFFF;
}
.ak-heatmap {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(16, 1fr);
  gap: 6px;
}
.ak-cell {
  height: 15px;
  border-radius: 4px;
  background: #ECEAE3;
}

/* Scene 3: Editorial AI Pipeline (Hybrid Dark/Light Studio View) */
.ak-ai-window {
  width: 1170px;
  height: 598px;
  border-radius: 20px;
  background: #141615;
  color: #F3F2EE;
  border: 1px solid #2D322F;
  box-shadow: 0 32px 70px rgba(0, 0, 0, 0.58);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.ak-ai-top {
  height: 62px;
  padding: 0 26px;
  background: #1B1E1C;
  border-bottom: 1px solid #2C312E;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ak-ai-brand-pill {
  background: #FFFFFF;
  padding: 6px 13px;
  border-radius: 10px;
}
.ak-ai-brand-pill img { height: 24px; width: auto; display: block; }
.ak-steps {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  font-weight: 700;
}
.ak-step {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #353B37;
  color: #9EA39F;
  background: #141615;
}
.ak-step.is-active {
  border-color: #FF5A1F;
  color: #FF8559;
  background: rgba(255, 90, 31, 0.14);
}
.ak-step.is-done {
  border-color: #10B981;
  color: #6EE7B7;
  background: rgba(16, 185, 129, 0.16);
}
.ak-ai-body {
  flex: 1;
  padding: 24px 28px;
  display: grid;
  grid-template-columns: 0.72fr 0.16fr 1.12fr;
  gap: 12px;
  align-items: center;
}
.ak-src-col { display: flex; flex-direction: column; gap: 12px; }
.ak-src-card {
  padding: 14px 16px;
  border-radius: 14px;
  background: #1D211F;
  border: 1px solid #303733;
}
.ak-src-card span {
  display: block;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  color: #34D399;
}
.ak-src-card strong { display: block; margin-top: 3px; font-size: 16px; font-weight: 500; color: #F3F2EE; }
.ak-src-card p { margin-top: 2px; font-size: 13px; font-weight: 300; color: #A6ABA7; }
.ak-ai-review {
  border-radius: 18px;
  background: #FAF9F5;
  color: #141414;
  padding: 22px 24px;
  border: 2px solid #FF5A1F;
  box-shadow: 0 20px 44px rgba(0, 0, 0, 0.36);
}
.ak-ai-review.approved {
  border-color: #10B981;
}
.ak-rev-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 1px solid #E2DFD6;
}
.ak-rev-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: #FFF0E9;
  color: #9A3412;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.ak-rev-badge.approved {
  background: #E6F6EF;
  color: #087755;
}
.ak-proposal {
  margin-top: 13px;
  padding: 13px 15px;
  border-radius: 12px;
  background: #FFFFFF;
  border: 1px solid #E2DFD6;
}
.ak-proposal-kicker {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  color: #087755;
  letter-spacing: 0.08em;
}
.ak-proposal strong { display: block; margin-top: 3px; font-size: 16.5px; font-weight: 600; color: #141414; }
.ak-proposal p { margin-top: 2px; font-size: 13.5px; font-weight: 300; color: #4C4B46; }
.ak-rev-actions {
  margin-top: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.ak-approve-btn {
  padding: 12px 20px;
  border-radius: 11px;
  background: #141414;
  color: #FFFFFF;
  font-size: 15px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.ak-approve-btn.approved {
  background: #087755;
}
.outro {
  text-align: center;
  max-width: 980px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}
.outro-brand {
  background: #FFFFFF;
  padding: 14px 28px;
  border-radius: 16px;
  box-shadow: 0 18px 40px rgba(0,0,0,0.35);
}
.outro-brand img { height: 48px; width: auto; display: block; }
.outro h2 {
  font-size: 54px;
  font-weight: 900;
  line-height: 1.04;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: #F3F2EE;
}
.outro h2 em { font-style: normal; color: #34D399; }
.outro p { font-size: 22px; font-weight: 300; color: #CFCDC5; }
.outro-chips { display: flex; gap: 12px; margin-top: 8px; }
.outro-chip {
  padding: 9px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.2);
  background: rgba(255,255,255,0.06);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #F3F2EE;
}
</style>
</head>
<body>
<div class="stage">
  <div class="hud">
    <div class="hud-pill"><span class="hud-dot"></span><span id="hud-chapter">01 · TEMARIO CONECTADO</span></div>
    <div class="hud-pill hud-pill--quiet">AINKII · ASTRO + FASTAPI · IA REVISABLE</div>
  </div>

  <!-- SCENE 1: TEMARIO + PRERREQUISITOS -->
  <section id="s1" class="scene">
    <div id="s1-win" class="ak-window">
      <div class="ak-chrome">
        <div class="ak-dots"><span></span><span></span><span></span></div>
        <span class="ak-chrome-title">Tu espacio de aprendizaje</span>
        <span class="ak-chrome-pill">DEMO</span>
      </div>
      <div class="ak-shell">
        <aside class="ak-sidebar">
          <img src="${logoUri}" alt="" />
          <div class="ak-course-box"><span>TU TEMARIO</span><strong>Aprender con Ainkii</strong></div>
          <p class="ak-nav-label">MENÚ PRINCIPAL</p>
          <div class="ak-nav-item active"><span>Contenido</span><span>›</span></div>
          <div class="ak-nav-item"><span>Tarjetas</span><span>›</span></div>
          <div class="ak-nav-item"><span>Estadísticas</span><span>›</span></div>
          <div class="ak-user"><div class="ak-avatar">A</div><div><strong style="display:block;font-size:13.5px;">Tu espacio</strong><span style="font-size:12px;color:#6E6D66;">Alumno</span></div></div>
        </aside>
        <div class="ak-main">
          <p class="ak-kicker">UN CAMINO CLARO</p>
          <h1 class="ak-title">Todo empieza por entender.</h1>
          <p class="ak-sub">Cada Tema, un paso. Cada Conocimiento, una conexión con sus requisitos.</p>
          <div class="ak-module">
            <div class="ak-mod-head">
              <strong>01. Construye tu base</strong>
              <span class="ak-pill-green">En progreso</span>
            </div>
            <div class="ak-k-row">
              <div><strong>Del Temario al Conocimiento</strong><span>Prerrequisito completado</span></div>
              <span class="ak-pill-green" style="display:inline-flex;align-items:center;gap:5px;">${iconCheck(13)} Leído</span>
            </div>
            <div id="k-row-2" class="ak-k-row">
              <div><strong>Conecta lo que aprendes</strong><span>Lectura y Tarjetas vinculadas al concepto</span></div>
              <span id="k-unlock-btn" class="ak-cta-green">Marcar leído</span>
            </div>
            <div class="ak-k-row" style="opacity:0.62;">
              <div><strong>02. Ponlo en práctica</strong><span>Se desbloquea al completar el tema anterior</span></div>
              <span class="mono" style="font-size:11.5px;color:#78776F;">A CONTINUACIÓN</span>
            </div>
          </div>
          <div class="ak-foot-note"><strong>Aprender tiene un orden.</strong> Los requisitos guían la base que necesitas antes de practicar.</div>
        </div>
      </div>
    </div>
  </section>

  <!-- SCENE 2: TARJETAS + ESTADÍSTICAS -->
  <section id="s2" class="scene">
    <div id="s2-win" class="ak-window">
      <div class="ak-chrome">
        <div class="ak-dots"><span></span><span></span><span></span></div>
        <span class="ak-chrome-title">Tu espacio de aprendizaje</span>
        <span class="ak-chrome-pill">DEMO</span>
      </div>
      <div class="ak-shell">
        <aside class="ak-sidebar">
          <img src="${logoUri}" alt="" />
          <div class="ak-course-box"><span>TU TEMARIO</span><strong>Aprender con Ainkii</strong></div>
          <p class="ak-nav-label">MENÚ PRINCIPAL</p>
          <div class="ak-nav-item"><span>Contenido</span><span>›</span></div>
          <div id="nav-tarjetas" class="ak-nav-item active"><span>Tarjetas</span><span>›</span></div>
          <div id="nav-stats" class="ak-nav-item"><span>Estadísticas</span><span>›</span></div>
          <div class="ak-user"><div class="ak-avatar">A</div><div><strong style="display:block;font-size:13.5px;">Tu espacio</strong><span style="font-size:12px;color:#6E6D66;">Alumno</span></div></div>
        </aside>
        <div class="ak-main">
          <!-- Subview A: Tarjeta -->
          <div id="sub-quiz" style="position:absolute;inset:26px 34px;display:flex;flex-direction:column;">
            <p class="ak-kicker">DE ENTENDER A RECORDAR</p>
            <h2 class="ak-title">Ahora, ponlo a prueba.</h2>
            <p class="ak-sub">Las tarjetas nuevas aparecen primero; tus resultados priorizan el repaso.</p>
            <div class="ak-quiz-card">
              <p class="ak-quiz-q">¿Cuándo puedes practicar las Tarjetas de un Conocimiento?</p>
              <div class="ak-opt"><span class="ak-radio"></span><span>En cuanto abres el Temario.</span></div>
              <div id="quiz-opt-2" class="ak-opt"><span class="ak-radio"></span><span>Al leer y marcar como leído el Conocimiento y sus requisitos.</span></div>
              <div class="ak-opt"><span class="ak-radio"></span><span>Después de un tiempo fijo de espera.</span></div>
              <div style="display:flex;align-items:center;margin-top:8px;">
                <span id="quiz-btn" class="ak-btn-dark">Comprobar respuesta ›</span>
                <span id="quiz-fb" class="ak-feedback" style="opacity:0;">${iconCheck(14)} Correcto · Repaso ajustado por precisión</span>
              </div>
            </div>
          </div>

          <!-- Subview B: Estadísticas -->
          <div id="sub-stats" style="position:absolute;inset:26px 34px;display:flex;flex-direction:column;opacity:0;">
            <p class="ak-kicker">CADA PASO CUENTA</p>
            <h2 class="ak-title">Haz visible tu constancia.</h2>
            <p class="ak-sub">Lecturas, tarjetas practicadas, precisión y actividad continua.</p>
            <div class="ak-kpis">
              <div class="ak-kpi"><span>Conocimientos leídos</span><strong><span id="kpi-read">0</span> <small>/ 18</small></strong></div>
              <div class="ak-kpi"><span>Tarjetas practicadas</span><strong id="kpi-cards">0</strong></div>
              <div class="ak-kpi"><span>Precisión</span><strong><span id="kpi-acc">0</span><small>%</small></strong></div>
            </div>
            <div class="ak-heatmap-box">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:15px;font-weight:600;">Tu actividad de estudio</strong>
                <span class="mono" style="font-size:11.5px;color:#6E6D66;">ÚLTIMAS 16 SEMANAS</span>
              </div>
              <div id="heatmap" class="ak-heatmap"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- SCENE 3: IA EDITORIAL + REVISIÓN DOCENTE -->
  <section id="s3" class="scene">
    <div id="s3-win" class="ak-ai-window">
      <div class="ak-ai-top">
        <div style="display:flex;align-items:center;gap:14px;">
          <div class="ak-ai-brand-pill"><img src="${logoUri}" alt="" /></div>
          <span class="mono" style="font-size:12px;font-weight:700;letter-spacing:0.1em;color:#6EE7B7;">ESPACIO ACADEMIA · IA EDITORIAL</span>
        </div>
        <div class="ak-steps">
          <span id="st-1" class="ak-step is-done">01 PROPUESTA</span>
          <span style="color:#5B625E;">→</span>
          <span id="st-2" class="ak-step is-active">02 TU REVISIÓN</span>
          <span style="color:#5B625E;">→</span>
          <span id="st-3" class="ak-step">03 APLICACIÓN</span>
        </div>
      </div>
      <div class="ak-ai-body">
        <div class="ak-src-col">
          <p class="mono" style="font-size:11.5px;font-weight:700;letter-spacing:0.12em;color:#9CA39F;">FUENTES Y CONTEXTO</p>
          <div id="src-1" class="ak-src-card"><span>PDF · TEMARIO</span><strong>Tema_03_Redes.pdf</strong><p>Extrae conceptos y relaciones</p></div>
          <div id="src-2" class="ak-src-card"><span>VÍDEO · CLASE</span><strong>Clase_04_Enrutamiento.mp4</strong><p>Propone tarjetas desde ejemplos</p></div>
          <div id="src-3" class="ak-src-card"><span>AUDITORÍA DEL CURSO</span><strong>Mapa de requisitos</strong><p>Detecta lagunas y mejoras</p></div>
        </div>

        <svg width="100%" height="260" viewBox="0 0 110 260" fill="none">
          <path d="M4 42 C 52 42, 56 130, 104 130" stroke="#10B981" stroke-width="2.5" stroke-dasharray="6 6" id="beam-1" />
          <path d="M4 130 L 104 130" stroke="#10B981" stroke-width="2.5" stroke-dasharray="6 6" id="beam-2" />
          <path d="M4 218 C 52 218, 56 130, 104 130" stroke="#10B981" stroke-width="2.5" stroke-dasharray="6 6" id="beam-3" />
          <circle cx="56" cy="130" r="22" fill="#0F2E24" stroke="#34D399" stroke-width="2" />
          <text x="56" y="135" fill="#FFFFFF" font-size="14" font-weight="700" font-family="ui-monospace, monospace" text-anchor="middle">IA</text>
        </svg>

        <div id="rev-card" class="ak-ai-review">
          <div class="ak-rev-head">
            <div>
              <p class="mono" style="font-size:11px;font-weight:700;letter-spacing:0.1em;color:#6A6860;">REVISIÓN DOCENTE OBLIGATORIA</p>
              <h3 style="font-size:24px;font-weight:600;margin-top:2px;">Borradores listos para revisar</h3>
            </div>
            <span id="rev-badge" class="ak-rev-badge">PENDIENTE DE REVISIÓN</span>
          </div>
          <div id="prop-1" class="ak-proposal">
            <span class="ak-proposal-kicker">+ CONOCIMIENTO Y TARJETAS</span>
            <strong>Protocolos de enrutamiento + 6 tarjetas de práctica</strong>
            <p>Borrador estructurado desde PDF y vídeo respetando la plantilla del curso.</p>
          </div>
          <div id="prop-2" class="ak-proposal">
            <span class="ak-proposal-kicker">AUDITORÍA DEL TEMARIO · MEJORA SUGERIDA</span>
            <strong>Añadir prerrequisito «Modelo OSI» antes de Enrutamiento</strong>
            <p>Mejora la progresión del alumno y vincula el repaso a la base previa.</p>
          </div>
          <div class="ak-rev-actions">
            <span style="font-size:13.5px;color:#55544E;">Ningún cambio se publica sin aprobación humana.</span>
            <span id="btn-approve" class="ak-approve-btn">Aprobar y aplicar ${iconCheck(15)}</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- SCENE 4: OUTRO -->
  <section id="s4" class="scene">
    <div id="s4-box" class="outro">
      <div class="outro-brand"><img src="${logoUri}" alt="" /></div>
      <h2>IA que acelera la edición. <em>El docente decide.</em></h2>
      <p>Temarios conectados, tarjetas priorizadas y seguimiento real del aprendizaje</p>
      <div class="outro-chips">
        <span class="outro-chip">ASTRO · FASTAPI / PYTHON</span>
        <span class="outro-chip">AUDITORÍA Y BORRADORES IA</span>
        <span class="outro-chip">HUMAN-IN-THE-LOOP</span>
      </div>
    </div>
  </section>

  ${cursorSvg}
</div>

<script>
${mathHelpersJs}

// Build 16x6 heatmap grid deterministically
const hm = document.getElementById('heatmap');
const hmLevels = [
  0,0,1,2,3,2,4,1,0,1,2,3,4,2,1,2,
  1,2,3,4,2,1,1,2,3,2,4,3,2,1,2,3,
  3,1,2,1,2,3,2,4,1,2,3,2,1,2,3,1,
  1,2,3,4,4,2,1,2,3,4,2,1,2,3,4,2,
  4,3,2,1,2,3,4,2,1,2,3,4,3,2,1,3,
  2,3,4,2,1,3,2,4,3,2,1,3,4,2,3,4
];
const hmColors = ['#ECEAE3', '#C9E7D9', '#88CFAF', '#39A87B', '#087755'];
const hmCells = hmLevels.map((lvl, idx) => {
  const cell = document.createElement('div');
  cell.className = 'ak-cell';
  cell.dataset.lvl = String(lvl);
  cell.dataset.col = String(idx % 16);
  hm.appendChild(cell);
  return cell;
});

const hudChapter = document.getElementById('hud-chapter');
const cursor = document.getElementById('cursor');
const ripple = document.getElementById('cursor-ripple');
const s1 = document.getElementById('s1');
const s2 = document.getElementById('s2');
const s3 = document.getElementById('s3');
const s4 = document.getElementById('s4');

window.renderAt = function(t) {
  if (t < 3.5) hudChapter.textContent = '01 · TEMARIO CONECTADO Y PRERREQUISITOS';
  else if (t < 7.4) hudChapter.textContent = '02 · TARJETAS Y ANALÍTICA DE CONSTANCIA';
  else if (t < 11.6) hudChapter.textContent = '03 · IA EDITORIAL + REVISIÓN DOCENTE';
  else hudChapter.textContent = '04 · CONTROL HUMANO EN EDUCACIÓN';

  // Scene 1 (0 - 3.5)
  const v1 = sceneVis(t, 0, 3.5, 0.3, 0.35);
  s1.style.opacity = v1.toFixed(3);
  const s1In = prog(t, 0, 0.55);
  document.getElementById('s1-win').style.transform = s1In >= 1
    ? 'none'
    : 'translateY(' + lerp(16, 0, easeOut(s1In)).toFixed(1) + 'px) scale(' + lerp(0.975, 1.0, easeOut(s1In)).toFixed(4) + ')';

  const unlocked = t >= 1.75;
  const kRow2 = document.getElementById('k-row-2');
  const kBtn = document.getElementById('k-unlock-btn');
  kRow2.classList.toggle('highlight', unlocked);
  kBtn.classList.toggle('unlocked', unlocked);
  kBtn.textContent = unlocked ? 'Ver Tarjetas ›' : 'Marcar leído';

  // Scene 2 (3.2 - 7.4)
  const v2 = sceneVis(t, 3.2, 7.4, 0.35, 0.35);
  s2.style.opacity = v2.toFixed(3);
  const s2In = prog(t, 3.2, 3.7);
  document.getElementById('s2-win').style.transform = s2In >= 1
    ? 'none'
    : 'translateY(' + lerp(16, 0, easeOut(s2In)).toFixed(1) + 'px)';

  const optSelected = t >= 4.15;
  const checked = t >= 4.75;
  document.getElementById('quiz-opt-2').classList.toggle('selected', optSelected);
  document.getElementById('quiz-fb').style.opacity = easeOut(prog(t, 4.75, 5.05)).toFixed(3);

  const statsBlend = easeInOut(prog(t, 5.4, 5.85));
  document.getElementById('sub-quiz').style.opacity = (1 - statsBlend).toFixed(3);
  document.getElementById('sub-quiz').style.transform = 'translateX(' + lerp(0, -24, statsBlend).toFixed(1) + 'px)';
  document.getElementById('sub-stats').style.opacity = statsBlend.toFixed(3);
  document.getElementById('sub-stats').style.transform = 'translateX(' + lerp(24, 0, statsBlend).toFixed(1) + 'px)';
  document.getElementById('nav-tarjetas').classList.toggle('active', t < 5.6);
  document.getElementById('nav-stats').classList.toggle('active', t >= 5.6);

  const kpiP = easeOut(prog(t, 5.65, 6.75));
  document.getElementById('kpi-read').textContent = String(Math.round(12 * kpiP));
  document.getElementById('kpi-cards').textContent = String(Math.round(42 * kpiP));
  document.getElementById('kpi-acc').textContent = String(Math.round(86 * kpiP));

  hmCells.forEach(cell => {
    const col = Number(cell.dataset.col);
    const lvl = Number(cell.dataset.lvl);
    const show = prog(t, 5.7 + col * 0.06, 5.95 + col * 0.06);
    cell.style.background = show > 0.5 ? hmColors[lvl] : '#ECEAE3';
    cell.style.transform = 'scale(' + lerp(0.85, 1, easeOut(show)).toFixed(3) + ')';
  });

  // Scene 3 (7.15 - 11.6)
  const v3 = sceneVis(t, 7.15, 11.6, 0.35, 0.35);
  s3.style.opacity = v3.toFixed(3);
  const s3In = prog(t, 7.15, 7.75);
  document.getElementById('s3-win').style.transform = s3In >= 1
    ? 'none'
    : 'scale(' + lerp(0.97, 1.0, easeOut(s3In)).toFixed(4) + ')';

  const dashOffset = (-t * 26).toFixed(1);
  document.getElementById('beam-1').setAttribute('stroke-dashoffset', dashOffset);
  document.getElementById('beam-2').setAttribute('stroke-dashoffset', dashOffset);
  document.getElementById('beam-3').setAttribute('stroke-dashoffset', dashOffset);

  for (let i = 1; i <= 3; i++) {
    const p = easeOut(prog(t, 7.3 + (i - 1) * 0.18, 7.75 + (i - 1) * 0.18));
    const el = document.getElementById('src-' + i);
    el.style.opacity = p.toFixed(3);
    el.style.transform = 'translateX(' + lerp(-18, 0, p).toFixed(1) + 'px)';
  }
  for (let i = 1; i <= 2; i++) {
    const p = easeOut(prog(t, 7.7 + (i - 1) * 0.25, 8.2 + (i - 1) * 0.25));
    const el = document.getElementById('prop-' + i);
    el.style.opacity = p.toFixed(3);
    el.style.transform = 'translateY(' + lerp(14, 0, p).toFixed(1) + 'px)';
  }

  const checkSvg = '${iconCheck(14).replaceAll("'", "\\'")}';
  const approved = t >= 10.1;
  document.getElementById('rev-card').classList.toggle('approved', approved);
  const revBadge = document.getElementById('rev-badge');
  revBadge.classList.toggle('approved', approved);
  revBadge.innerHTML = approved ? (checkSvg + ' APLICADO POR DOCENTE') : 'PENDIENTE DE REVISIÓN';
  const appBtn = document.getElementById('btn-approve');
  appBtn.classList.toggle('approved', approved);
  appBtn.innerHTML = approved ? ('Publicado en temario ' + checkSvg) : ('Aprobar y aplicar ' + checkSvg);

  const st2 = document.getElementById('st-2');
  const st3 = document.getElementById('st-3');
  st2.className = 'ak-step ' + (approved ? 'is-done' : 'is-active');
  st3.className = 'ak-step ' + (approved ? 'is-done' : '');

  // Scene 4 (11.3 - 14.0)
  const v4 = sceneVis(t, 11.3, 14.0, 0.4, 0.4);
  s4.style.opacity = v4.toFixed(3);
  document.getElementById('s4-box').style.transform =
    'translateY(' + lerp(22, 0, easeOut(prog(t, 11.3, 11.95))).toFixed(1) + 'px)';

  // Cursor choreography
  if (t >= 1.15 && t <= 3.15) {
    let x = 1045, y = 435, clickT = -1;
    if (t < 2.2) {
      const p = easeInOut(prog(t, 1.15, 1.72));
      x = lerp(840, 1045, p); y = lerp(350, 438, p); clickT = t - 1.75;
    } else {
      x = 1045; y = 438; clickT = t - 2.85;
    }
    setCursor(cursor, ripple, x, y, Math.min(prog(t, 1.15, 1.35), 1 - prog(t, 3.0, 3.15)), clickT);
  } else if (t >= 3.7 && t <= 5.55) {
    let x = 580, y = 408, clickT = -1;
    if (t < 4.4) {
      const p = easeInOut(prog(t, 3.7, 4.12));
      x = lerp(740, 560, p); y = lerp(320, 408, p); clickT = t - 4.15;
    } else {
      const p = easeInOut(prog(t, 4.4, 4.72));
      x = lerp(560, 455, p); y = lerp(408, 534, p); clickT = t - 4.75;
    }
    setCursor(cursor, ripple, x, y, Math.min(prog(t, 3.7, 3.85), 1 - prog(t, 5.35, 5.55)), clickT);
  } else if (t >= 9.35 && t <= 10.6) {
    const p = easeInOut(prog(t, 9.35, 10.05));
    setCursor(cursor, ripple, lerp(830, 1058, p), lerp(390, 558, p), Math.min(prog(t, 9.35, 9.55), 1 - prog(t, 10.4, 10.6)), t - 10.1);
  } else {
    cursor.style.opacity = '0';
  }
};
window.renderAt(0);
</script>
</body>
</html>`

const encodeWebm = (ffmpegBin, outputPath) => {
  const proc = spawn(ffmpegBin, [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-r', String(FPS),
    '-i', 'pipe:0',
    '-c:v', 'libvpx-vp9',
    '-pix_fmt', 'yuv420p',
    '-tune-content', 'screen',
    '-crf', '22',
    '-b:v', '0',
    '-sharpness', '2',
    '-lag-in-frames', '25',
    '-auto-alt-ref', '1',
    '-g', '96',
    '-deadline', 'good',
    '-cpu-used', '3',
    '-row-mt', '1',
    '-an',
    outputPath,
  ], { stdio: ['pipe', 'ignore', 'pipe'] })
  let stderr = ''
  proc.stderr.on('data', chunk => { stderr += chunk.toString() })
  const done = new Promise((resolve, reject) => {
    proc.on('error', reject)
    proc.on('close', code => {
      if (code === 0) resolve()
      else reject(new Error(`ffmpeg exited with ${code}:\n${stderr}`))
    })
  })
  return { proc, done }
}

const renderProjectMotion = async ({ browser, ffmpegBin, id, html, posterTime, previewDir }) => {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: SCALE })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)

  // 1. Capture crisp 1080p WebP poster from the strongest hero UI moment
  await page.evaluate(t => window.renderAt(t), posterTime)
  const posterPng = await page.screenshot({ type: 'png' })
  const webpDataUrl = await page.evaluate(async pngB64 => {
    const img = new Image()
    img.src = `data:image/png;base64,${pngB64}`
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = img.width
    canvas.height = img.height
    canvas.getContext('2d').drawImage(img, 0, 0)
    return canvas.toDataURL('image/webp', 0.94)
  }, posterPng.toString('base64'))
  const posterPath = join(outDir, `${id}-poster.webp`)
  writeFileSync(posterPath, Buffer.from(webpDataUrl.split(',')[1], 'base64'))

  // Optional scene review snapshots for visual verification
  if (previewDir) {
    mkdirSync(previewDir, { recursive: true })
    for (const sampleT of [1.8, 7.1, 9.15, 10.5, 12.2]) {
      await page.evaluate(t => window.renderAt(t), sampleT)
      await page.screenshot({ path: join(previewDir, `${id}-t${String(sampleT).replace('.', '_')}.png`), type: 'png' })
    }
  }

  // 2. Render deterministic 1080p 24fps high-clarity stream into VP9 screen-tuned WebM
  const videoPath = join(outDir, `${id}-demo.webm`)
  const { proc, done } = encodeWebm(ffmpegBin, videoPath)
  for (let frame = 0; frame < TOTAL_FRAMES; frame += 1) {
    const t = frame / FPS
    await page.evaluate(sec => window.renderAt(sec), t)
    const buf = await page.screenshot({ type: 'jpeg', quality: 100 })
    if (!proc.stdin.write(buf)) {
      await new Promise(resolve => proc.stdin.once('drain', resolve))
    }
  }
  proc.stdin.end()
  await done
  await page.close()

  return {
    id,
    videoPath,
    videoBytes: statSync(videoPath).size,
    posterPath,
    posterBytes: statSync(posterPath).size,
  }
}

const main = async () => {
  mkdirSync(outDir, { recursive: true })
  const ffmpegBin = resolveFfmpeg()
  const previewIdx = process.argv.indexOf('--preview-dir')
  const previewDir = previewIdx >= 0 ? process.argv[previewIdx + 1] : null

  const fontsCss = fontFaceCss()
  const butipuntLogo = svgDataUri(join(outDir, 'butipunt-logo.svg'))
  const ainkiiLogo = svgDataUri(join(outDir, 'ainkii-logo.svg'))

  const browser = await chromium.launch()
  try {
    const results = []
    results.push(await renderProjectMotion({
      browser,
      ffmpegBin,
      id: 'butipunt',
      html: buildButipuntHtml(fontsCss, butipuntLogo),
      posterTime: 7.12,
      previewDir,
    }))
    results.push(await renderProjectMotion({
      browser,
      ffmpegBin,
      id: 'ainkii',
      html: buildAinkiiHtml(fontsCss, ainkiiLogo),
      posterTime: 9.15,
      previewDir,
    }))
    console.log(JSON.stringify({ ffmpegBin, fps: FPS, durationSeconds: DURATION, results }, null, 2))
  } finally {
    await browser.close()
  }
}

await main()
