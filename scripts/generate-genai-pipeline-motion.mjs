#!/usr/bin/env node
/**
 * Deterministic 16:9 VP9 + Opus motion showcase for /ia/#experimentos (EXP-02):
 * Style B — Pure full-bleed Canvas 2.5D kinetic motion graphics (zero HTML boxes),
 * driven directly by ElevenLabs character timestamps and the real 20 Hz speech RMS envelope
 * stored in scripts/genai-pipeline-voice.json:
 *   01 · Contenido -> Guion doble pista (genérico: display + fonética ES)
 *   02 · API ElevenLabs TTS (/with-timestamps) + pulso real de voz
 *   03 · Animación vectorial HTML/SVG sincronizada a audio.currentTime
 *   04 · Caso real aplicado a /genai/ (4 cursos, 20 viñetas)
 *
 * Usage:
 *   node scripts/generate-genai-pipeline-motion.mjs --audio /path/to/pipeline-voice-v2.ogg
 *   node scripts/generate-genai-pipeline-motion.mjs --audio /path/to/pipeline-voice-v2.ogg --preview-dir /tmp/frames
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from '@playwright/test'

const ROOT = process.cwd()
const OUT_DIR = join(ROOT, 'public/media/ia')
const VOICE_META_PATH = join(ROOT, 'scripts/genai-pipeline-voice.json')
const WIDTH = 1280
const HEIGHT = 720
const FPS = 18

const resolveFfmpeg = () => {
  if (process.env.FFMPEG_PATH && existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH
  const sysCheck = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' })
  if (sysCheck.status === 0) return 'ffmpeg'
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
  const weights = [300, 400, 500, 900]
  const subsets = ['latin-ext', 'latin']
  const rules = []
  for (const weight of weights) {
    for (const subset of subsets) {
      const file = join(ROOT, `node_modules/@fontsource/kanit/files/kanit-${subset}-${weight}-normal.woff2`)
      if (!existsSync(file)) continue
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

const buildCanvasHtml = (fontsCss, voiceMeta) => `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<style>
${fontsCss}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: ${WIDTH}px;
  height: ${HEIGHT}px;
  overflow: hidden;
  background: #090a0d;
  font-family: 'Kanit', system-ui, sans-serif;
}
canvas { display: block; width: ${WIDTH}px; height: ${HEIGHT}px; }
</style>
</head>
<body>
<canvas id="stage" width="${WIDTH}" height="${HEIGHT}"></canvas>
<script>
const META = ${JSON.stringify(voiceMeta)};
const W = ${WIDTH};
const H = ${HEIGHT};
const DURATION = META.durationSeconds;
const PHASES = META.phases;
const ENV = META.envelope;

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const prog = (t, s, e) => (e <= s ? 1 : clamp((t - s) / (e - s)));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = x => {
  const c = clamp(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

function voiceAmp(t) {
  if (!ENV || !ENV.length) return 0.45;
  const f = clamp(t * (META.fps || 20), 0, ENV.length - 1);
  const i0 = Math.floor(f);
  const i1 = Math.min(ENV.length - 1, i0 + 1);
  const raw = ENV[i0] * (1 - (f - i0)) + ENV[i1] * (f - i0);
  const prev = ENV[Math.max(0, i0 - 1)];
  const next = ENV[Math.min(ENV.length - 1, i0 + 1)];
  return clamp(raw * 0.55 + prev * 0.225 + next * 0.225, 0.05, 1);
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function drawBackdrop(t, activeIdx, amp) {
  const glowX = activeIdx === 0 ? 540 : activeIdx === 1 ? 660 : activeIdx === 2 ? 780 : 620;
  const glowY = activeIdx === 2 ? 360 : 395;
  const bg = ctx.createRadialGradient(glowX, glowY, 30, 640, 360, 780);
  bg.addColorStop(0, activeIdx === 3 ? '#1a1816' : '#1f1512');
  bg.addColorStop(0.42, '#101218');
  bg.addColorStop(1, '#08090c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle 3D perspective horizon dot field gently drifting forward
  const drift = (t * 0.20) % 1;
  ctx.save();
  for (let r = 0; r < 14; r++) {
    const depth = (r + drift) / 14;
    const y = 472 + Math.pow(depth, 1.55) * 238;
    const spread = 520 + depth * 920;
    const cols = 26;
    const alpha = Math.sin(depth * Math.PI) * (0.045 + depth * 0.14);
    ctx.fillStyle = 'rgba(243,242,238,' + alpha.toFixed(3) + ')';
    for (let c = 0; c < cols; c++) {
      const x = W / 2 + ((c / (cols - 1)) - 0.5) * spread * 2;
      ctx.beginPath();
      ctx.arc(x, y, 1.0 + depth * 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  const halo = ctx.createRadialGradient(W * 0.5, H * 0.52, 20, W * 0.5, H * 0.52, 420);
  halo.addColorStop(0, 'rgba(255, 90, 31, ' + (0.03 + amp * 0.065).toFixed(3) + ')');
  halo.addColorStop(1, 'rgba(255, 90, 31, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);
}

function drawHud(t, activeIdx, amp) {
  const phase = PHASES[activeIdx];
  ctx.save();
  ctx.fillStyle = '#FF5A1F';
  ctx.shadowColor = '#FF5A1F';
  ctx.shadowBlur = 8 + amp * 10;
  ctx.beginPath();
  ctx.arc(64, 57, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#FF8559';
  ctx.fillText(phase.index + ' · ' + phase.label.toUpperCase() + '  ·  EXP-02 PIPELINE AUDIO + SVG', 78, 62);

  const crumbs = ['CONTENIDO', 'GUION DOBLE', 'ELEVENLABS TTS', 'VIÑETAS SVG', 'CASO REAL /GENAI/'];
  const crumbStepMap = [0, 0, 1, 2, 3];
  let cx = 64;
  ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  crumbs.forEach((label, idx) => {
    const step = crumbStepMap[idx];
    const isActive = (idx <= 1 && activeIdx === 0) || (idx > 1 && step === activeIdx);
    const isDone = step < activeIdx;
    ctx.fillStyle = isActive ? '#FFFFFF' : isDone ? '#6EE7B7' : 'rgba(243,242,238,0.36)';
    ctx.fillText(label, cx, 88);
    cx += ctx.measureText(label).width;
    if (idx < crumbs.length - 1) {
      ctx.fillStyle = 'rgba(243,242,238,0.25)';
      ctx.fillText('  →  ', cx, 88);
      cx += ctx.measureText('  →  ').width;
    }
  });

  // Top-right live voice meter
  const eqX = W - 266;
  ctx.font = '700 11.5px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = 'rgba(243,242,238,0.58)';
  ctx.fillText('VOZ SINTÉTICA · RICKY (ES)', eqX + 34, 62);
  for (let i = 0; i < 5; i++) {
    const wave = 0.35 + 0.65 * Math.abs(Math.sin(t * 7.5 + i * 1.15));
    const h = 4 + amp * wave * 14;
    ctx.fillStyle = i === 2 ? '#FFFFFF' : '#FF5A1F';
    ctx.fillRect(eqX + i * 5.5, 62 - h, 3, h);
  }

  // Bottom progress hairline + live caption
  const barY = 648;
  const barW = W - 128;
  ctx.fillStyle = 'rgba(243,242,238,0.12)';
  ctx.fillRect(64, barY, barW, 3);

  PHASES.forEach((p, idx) => {
    if (idx === 0) return;
    const tx = 64 + (p.start / DURATION) * barW;
    ctx.fillStyle = 'rgba(243,242,238,0.35)';
    ctx.fillRect(tx, barY - 3, 1.5, 9);
  });

  const fillW = clamp(t / DURATION) * barW;
  const railGrad = ctx.createLinearGradient(64, 0, 64 + Math.max(20, fillW), 0);
  railGrad.addColorStop(0, '#FF5A1F');
  railGrad.addColorStop(1, '#FF946E');
  ctx.fillStyle = railGrad;
  ctx.fillRect(64, barY, fillW, 3);

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = '#FF5A1F';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(64 + fillW, barY + 1.5, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#FF8559';
  ctx.fillText(fmtTime(t), 64, 682);

  ctx.font = '300 15.5px Kanit, sans-serif';
  ctx.fillStyle = 'rgba(243,242,238,0.88)';
  ctx.fillText(phase.display, 108, 682);

  ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = 'rgba(243,242,238,0.52)';
  const durStr = fmtTime(t) + ' / ' + fmtTime(DURATION);
  const durW = ctx.measureText(durStr).width;
  ctx.fillText(durStr, W - 64 - durW, 682);
}

function drawHeadline(titleWhite, titleSignal, subline, alpha, slideY = 0) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = '500 52px Kanit, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(titleWhite, 64, 162 + slideY);
  const w1 = ctx.measureText(titleWhite + ' ').width;
  ctx.fillStyle = '#FF5A1F';
  ctx.fillText(titleSignal, 64 + w1, 162 + slideY);

  ctx.font = '300 19px Kanit, sans-serif';
  ctx.fillStyle = 'rgba(243,242,238,0.68)';
  ctx.fillText(subline, 64, 198 + slideY);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 1 (0.00 -> 10.93s): Generic technical content -> Dual-track LLM script
// ---------------------------------------------------------------------------
function drawScene1(t, localT, span, op, amp) {
  ctx.save();
  ctx.globalAlpha = op;
  const p = clamp(localT / span);
  const enter = easeOut(prog(localT, 0, 0.7));
  drawHeadline(
    'De texto técnico a',
    'guion doble.',
    'Cualquier documentación o apunte  →  Prompt LLM  →  Guion JSON en dos pistas',
    enter,
    (1 - enter) * 14,
  );

  const sources = [
    { t: 'Documentación técnica', y: 295, d: 0.04 },
    { t: 'Conceptos y fórmulas', y: 365, d: 0.14, key: true },
    { t: 'Diagramas y flujos', y: 435, d: 0.24 },
    { t: 'Ejemplos paso a paso', y: 505, d: 0.34 },
  ];
  const prismX = 505;
  const prismY = 400;

  sources.forEach((n, idx) => {
    const np = easeOut(prog(p, n.d, n.d + 0.22));
    const x = 64 + np * 24;
    ctx.save();
    ctx.globalAlpha = op * np;

    const lineGrad = ctx.createLinearGradient(x + 265, n.y - 5, prismX, prismY);
    lineGrad.addColorStop(0, n.key ? 'rgba(255,90,31,0.75)' : 'rgba(243,242,238,0.18)');
    lineGrad.addColorStop(1, n.key ? 'rgba(255,133,89,0.95)' : 'rgba(255,90,31,0.38)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = n.key ? 2.4 : 1.1;
    ctx.beginPath();
    ctx.moveTo(x + 260, n.y - 5);
    ctx.bezierCurveTo(x + 350, n.y - 5, prismX - 90, prismY, prismX, prismY);
    ctx.stroke();

    const pulseU = (t * 0.65 + idx * 0.27) % 1;
    const bx = Math.pow(1 - pulseU, 3) * (x + 260) + 3 * Math.pow(1 - pulseU, 2) * pulseU * (x + 350) + 3 * (1 - pulseU) * pulseU * pulseU * (prismX - 90) + Math.pow(pulseU, 3) * prismX;
    const by = Math.pow(1 - pulseU, 3) * (n.y - 5) + 3 * Math.pow(1 - pulseU, 2) * pulseU * (n.y - 5) + 3 * (1 - pulseU) * pulseU * pulseU * prismY + Math.pow(pulseU, 3) * prismY;
    ctx.fillStyle = n.key ? '#FFFFFF' : '#FF8559';
    ctx.shadowColor = '#FF5A1F';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(bx, by, n.key ? 3.8 : 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.font = n.key ? '500 20px Kanit, sans-serif' : '300 18px Kanit, sans-serif';
    ctx.fillStyle = n.key ? '#FFFFFF' : 'rgba(243,242,238,0.62)';
    ctx.fillText(n.t, x, n.y);
    if (n.key) {
      ctx.fillStyle = '#FF5A1F';
      ctx.fillRect(x, n.y + 8, 195 * np, 2);
    }
    ctx.restore();
  });

  // Central kinetic LLM splitter core
  const coreIn = easeOut(prog(p, 0.12, 0.30));
  ctx.save();
  ctx.translate(prismX, prismY);
  ctx.globalAlpha = op * coreIn;
  for (let ring = 0; ring < 3; ring++) {
    ctx.strokeStyle = ring === 0 ? 'rgba(255,90,31,0.75)' : 'rgba(243,242,238,0.22)';
    ctx.lineWidth = ring === 0 ? 2 : 1;
    ctx.beginPath();
    const r = 24 + ring * 15 + amp * 5;
    ctx.arc(0, 0, r, t * (0.9 - ring * 0.25), t * (0.9 - ring * 0.25) + Math.PI * 1.45);
    ctx.stroke();
  }
  ctx.fillStyle = '#FF5A1F';
  ctx.shadowColor = '#FF5A1F';
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(0, 0, 10 + amp * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.font = '700 11px ui-monospace, monospace';
  ctx.fillStyle = '#FF946E';
  ctx.textAlign = 'center';
  ctx.fillText('LLM · GUION', 0, 74);
  ctx.restore();

  // Right: TWO diverging luminous tracks — DISPLAY & SPOKEN
  const track1 = easeOut(prog(p, 0.28, 0.56));
  const track2 = easeOut(prog(p, 0.46, 0.74));

  if (track1 > 0.01) {
    ctx.save();
    ctx.globalAlpha = op * track1;
    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#60A5FA';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(prismX + 18, prismY - 8);
    ctx.bezierCurveTo(600, 320, 620, 305, 672, 305);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.font = '700 12px ui-monospace, monospace';
    ctx.fillStyle = '#93C5FD';
    ctx.fillText('PISTA 01 · DISPLAY (NOTACIÓN VISIBLE)', 688, 286);
    ctx.font = '400 22px ui-monospace, monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('«Fórmulas exactas, símbolos', 688, 322);
    ctx.fillText(' y código limpio en pantalla»', 688, 352);
    ctx.restore();
  }

  if (track2 > 0.01) {
    ctx.save();
    ctx.globalAlpha = op * track2;
    ctx.strokeStyle = '#FF5A1F';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#FF5A1F';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.moveTo(prismX + 18, prismY + 8);
    ctx.bezierCurveTo(600, 480, 620, 492, 672, 492);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.font = '700 12px ui-monospace, monospace';
    ctx.fillStyle = '#FF8559';
    ctx.fillText('PISTA 02 · SPOKEN (FONÉTICA EN ESPAÑOL)', 688, 466);
    ctx.font = '400 22px Kanit, sans-serif';
    ctx.fillStyle = '#FFE4D9';
    ctx.fillText('«Redacción natural y siglas adaptadas', 688, 502);
    ctx.fillText(' para sonar sin tropiezos al locutar…»', 688, 532);

    const ready = easeOut(prog(p, 0.72, 0.88));
    ctx.globalAlpha = op * ready;
    ctx.font = '700 12.5px ui-monospace, monospace';
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText('✓ ESTRUCTURADO EN ESCENAS Y CUES  →  LISTO PARA SÍNTESIS', 688, 578);
    ctx.restore();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 2 (10.93 -> 19.76s): Generic ElevenLabs TTS + character timestamps
// ---------------------------------------------------------------------------
function drawScene2(t, localT, span, op, amp) {
  ctx.save();
  ctx.globalAlpha = op;
  const p = clamp(localT / span);
  const enter = easeOut(prog(localT, 0, 0.65));

  drawHeadline(
    'Guion a voz con',
    'pulso exacto.',
    'POST /v1/text-to-speech/{voice_id}/with-timestamps  ·  Voz en español + alineación por carácter',
    enter,
    (1 - enter) * 14,
  );

  // Flowing phonetic words entering from left & dissolving into wave
  const leftTokens = [
    { t: '«Primero,', x: 64, y: 342, a: 0.42 },
    { t: 'la api genera', x: 144, y: 372, a: 0.78 },
    { t: 'esta voz', x: 248, y: 350, a: 0.96 },
    { t: 'en español…»', x: 108, y: 416, a: 0.58 },
  ];
  ctx.font = '400 20px ui-monospace, monospace';
  leftTokens.forEach((tk, i) => {
    const shift = Math.sin(t * 1.4 + i) * 6;
    ctx.fillStyle = 'rgba(255, 168, 134, ' + (tk.a * enter).toFixed(3) + ')';
    ctx.fillText(tk.t, tk.x + shift, tk.y);
  });

  // 5 layered fluid 3D acoustic ribbons driven by real speech amplitude
  const waveY = 392;
  const energy = 0.45 + amp * 0.95;
  const layers = [
    { amp: 122 * energy, freq: 0.0115, speed: 2.3, phase: 0.4, color: 'rgba(255, 90, 31, 0.22)', width: 16, blur: 28 },
    { amp: 102 * energy, freq: 0.0145, speed: 3.1, phase: 1.2, color: 'rgba(255, 90, 31, 0.46)', width: 7, blur: 22 },
    { amp: 84 * energy, freq: 0.0185, speed: 3.8, phase: 2.1, color: 'rgba(255, 133, 89, 0.84)', width: 3.5, blur: 12 },
    { amp: 60 * energy, freq: 0.0225, speed: 4.5, phase: 0.85, color: 'rgba(255, 228, 212, 0.94)', width: 2.2, blur: 10 },
    { amp: 42 * energy, freq: 0.028, speed: 2.7, phase: 3.0, color: 'rgba(96, 165, 250, 0.58)', width: 1.7, blur: 8 },
  ];

  const xStart = 215;
  const xEnd = 1190;
  for (const L of layers) {
    ctx.save();
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 4) {
      const u = (x - xStart) / (xEnd - xStart);
      const env = Math.pow(Math.sin(u * Math.PI), 1.3);
      const mod = Math.sin(x * L.freq - t * L.speed + L.phase) * Math.cos(x * 0.0052 + t * 0.9 - L.phase * 0.5);
      const y = waveY + env * L.amp * mod;
      if (x === xStart) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = L.color;
    ctx.lineWidth = L.width;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#FF5A1F';
    ctx.shadowBlur = L.blur;
    ctx.stroke();
    ctx.restore();
  }

  for (let i = 0; i < 54; i++) {
    const u = ((i * 0.6180339) + t * 0.035) % 1;
    const x = 250 + u * 890;
    const env = Math.sin(u * Math.PI);
    const spread = (Math.sin(i * 4.7 + t * 1.4) * 0.5 + Math.cos(i * 2.3 - t) * 0.5) * 138 * env * (0.7 + amp * 0.5);
    const y = waveY + spread;
    const r = 1.3 + (i % 4) * 0.65;
    ctx.fillStyle = i % 5 === 0 ? 'rgba(110,231,183,0.85)' : i % 3 === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(255,112,60,0.85)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const sweep = easeInOut(prog(p, 0.06, 0.88));
  const playX = 360 + sweep * 740;
  const pins = [
    { x: 425, t: '00:00.00', label: 'Escena 01 · Contexto' },
    { x: 645, t: '00:18.40', label: 'Escena 02 · Idea clave' },
    { x: 865, t: '00:42.15', label: 'Escena 03 · Comparativa' },
    { x: 1055, t: '01:08.90', label: 'Escena 04 · Cierre' },
  ];

  let activePin = 0;
  pins.forEach((pin, idx) => { if (playX >= pin.x - 18) activePin = idx; });

  pins.forEach((pin, idx) => {
    const lit = playX >= pin.x - 18;
    const isHero = idx === activePin && lit;
    ctx.save();
    const grad = ctx.createLinearGradient(pin.x, 245, pin.x, 560);
    grad.addColorStop(0, 'rgba(255,90,31,0)');
    grad.addColorStop(0.5, isHero ? 'rgba(255,255,255,0.95)' : lit ? 'rgba(255,133,89,0.62)' : 'rgba(243,242,238,0.16)');
    grad.addColorStop(1, 'rgba(255,90,31,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = isHero ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(pin.x, 248);
    ctx.lineTo(pin.x, 560);
    ctx.stroke();

    ctx.fillStyle = isHero ? '#FFFFFF' : lit ? '#FF8559' : 'rgba(243,242,238,0.3)';
    if (lit) {
      ctx.shadowColor = '#FF5A1F';
      ctx.shadowBlur = isHero ? 18 : 8;
    }
    ctx.beginPath();
    ctx.arc(pin.x, waveY, isHero ? 6 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.font = '700 13px ui-monospace, monospace';
    ctx.fillStyle = isHero ? '#FFFFFF' : lit ? '#FF946E' : 'rgba(243,242,238,0.34)';
    ctx.fillText(pin.t, pin.x + 10, 558);
    ctx.font = '300 14px Kanit, sans-serif';
    ctx.fillStyle = isHero ? '#F3F2EE' : lit ? 'rgba(243,242,238,0.68)' : 'rgba(243,242,238,0.30)';
    ctx.fillText(pin.label, pin.x + 10, 578);
  });

  const syncIn = easeOut(prog(p, 0.34, 0.60));
  if (syncIn > 0.01) {
    ctx.save();
    ctx.globalAlpha = op * syncIn;
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(645, 312);
    ctx.quadraticCurveTo(790, 224, 965, 282);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '700 13.5px ui-monospace, monospace';
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText('ALIGN[] → MARCAS POR CARÁCTER · AUDIO LIGERO (CBR)', 740, 222);
    ctx.restore();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 3 (19.76 -> 29.81s): Generic vector HTML/SVG slide sync engine
// ---------------------------------------------------------------------------
function drawScene3(t, localT, span, op, amp) {
  ctx.save();
  ctx.globalAlpha = op;
  const p = clamp(localT / span);
  const enter = easeOut(prog(localT, 0, 0.65));

  drawHeadline(
    'Sin vídeo pesado:',
    'viñetas vectoriales.',
    'audio.currentTime  →  Escenas HTML / SVG nativas  ·  preload="none"  ·  320px → 4K',
    enter,
    (1 - enter) * 14,
  );

  // Left: live floating audio clock + generic state readout
  const simSec = 18.40 + p * 12.6;
  const activeStage = p < 0.35 ? 0 : p < 0.72 ? 1 : 2;
  const focusNames = ['"contexto"', '"nodo-clave"', '"resumen"'];

  ctx.font = '700 12px ui-monospace, monospace';
  ctx.fillStyle = '#FF8559';
  ctx.fillText('LIVE SYNC · AUDIO.CURRENTTIME', 64, 288);

  ctx.font = '700 44px ui-monospace, monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('0:' + simSec.toFixed(2).padStart(5, '0'), 64, 342);

  ctx.save();
  ctx.beginPath();
  for (let x = 64; x <= 320; x += 4) {
    const u = (x - 64) / 256;
    const env = Math.sin(u * Math.PI);
    const y = 392 + env * (18 + amp * 28) * Math.sin(x * 0.055 - t * 6.2);
    if (x === 64) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = '#FF5A1F';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#FF5A1F';
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.restore();

  ctx.font = '400 14px ui-monospace, monospace';
  ctx.fillStyle = '#93C5FD';
  ctx.fillText('sceneId: ', 64, 456);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('"escena-02"', 142, 456);
  ctx.fillStyle = '#93C5FD';
  ctx.fillText('focus:   ', 64, 480);
  ctx.fillStyle = '#FF946E';
  ctx.fillText(focusNames[activeStage], 142, 480);
  ctx.font = '700 12.5px ui-monospace, monospace';
  ctx.fillStyle = '#6EE7B7';
  ctx.fillText('✓ 0 BYTES DE VÍDEO · NITIDEZ 4K', 64, 524);

  // Dashed trigger ray from audio clock to floating vector stage
  const ray = easeOut(prog(p, 0.08, 0.28));
  ctx.save();
  const rayGrad = ctx.createLinearGradient(320, 392, 445, 476);
  rayGrad.addColorStop(0, 'rgba(255,90,31,0.9)');
  rayGrad.addColorStop(1, 'rgba(255,90,31,0.2)');
  ctx.strokeStyle = rayGrad;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(322, 392);
  ctx.lineTo(322 + (448 - 322) * ray, 392 + (478 - 392) * ray);
  ctx.stroke();
  ctx.restore();

  // Right: Generic kinetic vector scene (pure glowing nodes + flowing arcs, zero HTML boxes!)
  const nodes = [
    { word: 'Escena', sub: 'HTML', x: 515, color: '#93C5FD' },
    { word: 'Foco visual', sub: 'SVG + CSS', x: 750, color: '#FF5A1F', hero: true },
    { word: 'Subtítulo', sub: 'TIEMPO REAL', x: 985, color: '#6EE7B7' },
    { word: 'Control', sub: '1× · SEEK', x: 1150, color: '#E4E2DA' },
  ];
  const baseY = 486;

  // Floating vector spec line above arcs
  const specIn = easeOut(prog(p, 0.14, 0.34));
  ctx.save();
  ctx.globalAlpha = op * specIn;
  ctx.font = '700 13.5px ui-monospace, monospace';
  ctx.fillStyle = '#FF946E';
  ctx.textAlign = 'right';
  ctx.fillText('DOM / SVG DIRIGIDO POR TIMESTAMPS  ·  ACCESIBLE SIN JS', 1196, 278);
  ctx.restore();

  function drawArc(x0, y0, cx, cy, x1, y1, progress, color, width, blur, dashed = false) {
    if (progress <= 0.01) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    if (blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
    if (dashed) ctx.setLineDash([5, 6]);
    ctx.beginPath();
    const steps = 44;
    const maxS = Math.max(1, Math.floor(steps * progress));
    for (let i = 0; i <= maxS; i++) {
      const u = i / steps;
      const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
      const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Arcs linking Escena -> Foco visual -> Subtítulo -> Control
  const a1 = easeOut(prog(p, 0.14, 0.44));
  const a2 = easeOut(prog(p, 0.28, 0.58));
  const a3 = easeOut(prog(p, 0.42, 0.72));

  drawArc(515, baseY - 40, 632, 315, 750, baseY - 40, a1, '#60A5FA', 2.8, 12);
  drawArc(750, baseY - 40, 868, 255, 985, baseY - 40, a2, 'rgba(255,90,31,0.32)', 14, 24);
  drawArc(750, baseY - 40, 868, 255, 985, baseY - 40, a2, '#FF5A1F', 5.2, 14);
  drawArc(985, baseY - 40, 1068, 330, 1150, baseY - 40, a3, '#6EE7B7', 2.6, 10);
  drawArc(515, baseY - 40, 832, 232, 1150, baseY - 40, a3, 'rgba(243,242,238,0.22)', 1.4, 0, true);

  // Traveling spark along hero orange arc
  if (a2 > 0.85) {
    const u = (t * 0.82) % 1;
    const sx = (1 - u) * (1 - u) * 750 + 2 * (1 - u) * u * 868 + u * u * 985;
    const sy = (1 - u) * (1 - u) * (baseY - 40) + 2 * (1 - u) * u * 255 + u * u * (baseY - 40);
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = '#FF5A1F';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Arc callouts floating cleanly
  const lblIn = easeOut(prog(p, 0.44, 0.66));
  if (lblIn > 0.01) {
    ctx.save();
    ctx.globalAlpha = op * lblIn;
    ctx.textAlign = 'center';
    ctx.font = '700 15px ui-monospace, monospace';
    ctx.fillStyle = '#FF8559';
    ctx.fillText('SYNC ACTIVO · CUE[i]', 868, 332);
    ctx.font = '700 12px ui-monospace, monospace';
    ctx.fillStyle = '#93C5FD';
    ctx.fillText('CAMBIO DE VIÑETA', 628, 376);
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText('TEXTO + VELOCIDAD', 1072, 382);
    ctx.restore();
  }

  // Floating vector node labels + kinetic glowing underlines
  nodes.forEach((nd, i) => {
    const np = easeOut(prog(p, 0.04 + i * 0.06, 0.24 + i * 0.06));
    const lit = i === activeStage || (nd.hero && activeStage === 1);
    ctx.save();
    ctx.globalAlpha = op * np;
    ctx.textAlign = 'center';
    ctx.font = (nd.hero || lit) ? '500 28px Kanit, sans-serif' : '300 25px Kanit, sans-serif';
    ctx.fillStyle = (nd.hero || lit) ? '#FFFFFF' : 'rgba(243,242,238,0.72)';
    ctx.fillText(nd.word, nd.x, baseY);

    const barW = nd.hero ? 116 : 84;
    ctx.fillStyle = nd.color;
    if (nd.hero || lit) { ctx.shadowColor = nd.color; ctx.shadowBlur = 14; }
    ctx.fillRect(nd.x - barW / 2, baseY + 12, barW, (nd.hero || lit) ? 3.5 : 1.6);
    ctx.shadowBlur = 0;

    ctx.font = '700 11px ui-monospace, monospace';
    ctx.fillStyle = nd.color;
    ctx.fillText(nd.sub, nd.x, baseY + 34);
    ctx.restore();
  });

  // Bottom whisper summarizing generic advantage
  const invIn = easeOut(prog(p, 0.56, 0.78));
  ctx.save();
  ctx.globalAlpha = op * invIn;
  ctx.font = '300 18px Kanit, sans-serif';
  ctx.fillStyle = '#E4E2DA';
  ctx.fillText('Cualquier tema técnico se anima al instante: ligero, seleccionable y nítido en móvil y 4K.', 450, 594);
  ctx.restore();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 4 (29.81 -> 40.56s): Applied real-world case -> 4 courses in /genai/
// ---------------------------------------------------------------------------
function drawScene4(t, localT, span, op, amp) {
  ctx.save();
  ctx.globalAlpha = op;
  const p = clamp(localT / span);
  const enter = easeOut(prog(localT, 0, 0.6));

  drawHeadline(
    'Caso real:',
    'cuatro cursos en /genai/.',
    'El mismo flujo aplicado a mis apuntes de IA Generativa  ·  20 viñetas HTML/SVG · Voz sintética (Ricky)',
    enter,
    (1 - enter) * 14,
  );

  const courses = [
    { num: '01', title: 'De texto a números', detail: '5 familias · subwords · vocabulario e IDs · padding', meta: '5 VIÑETAS · 1:52 · 547 KB', color: '#FF8559', fill: 0.76 },
    { num: '02', title: 'Embeddings, RNN y métricas', detail: 'One-Hot vs Embeddings · Word2Vec · bucle PyTorch · BLEU/ROUGE', meta: '5 VIÑETAS · 1:53 · 555 KB', color: '#60A5FA', fill: 0.82 },
    { num: '03', title: 'Transformers y familias', detail: 'Positional Encoding · Q·K·V/√d_k · máscaras GPT/BERT · decoding', meta: '5 VIÑETAS · 1:57 · 690 KB', color: '#FF5A1F', fill: 0.94, hero: true },
    { num: '04', title: 'Fine-Tuning, LoRA y QLoRA', detail: 'Muro de VRAM · Adapters · LoRA A·B · NF4 + bfloat16', meta: '5 VIÑETAS · 2:11 · 643 KB', color: '#6EE7B7', fill: 0.86 },
  ];

  courses.forEach((c, idx) => {
    const cp = easeOut(prog(p, 0.04 + idx * 0.10, 0.34 + idx * 0.10));
    const y = 278 + idx * 80;
    const xOff = (1 - cp) * 26;

    ctx.save();
    ctx.globalAlpha = op * cp;

    ctx.font = '900 32px Kanit, sans-serif';
    ctx.fillStyle = c.hero ? '#FF5A1F' : 'rgba(243,242,238,0.34)';
    ctx.fillText(c.num, 64 + xOff, y + 6);

    ctx.font = '500 22px Kanit, sans-serif';
    ctx.fillStyle = c.hero ? '#FFFFFF' : '#E8E6DE';
    ctx.fillText(c.title, 128 + xOff, y - 4);

    ctx.font = '300 14.5px Kanit, sans-serif';
    ctx.fillStyle = 'rgba(243,242,238,0.58)';
    ctx.fillText(c.detail, 128 + xOff, y + 18);

    const trackX = 695;
    const trackW = 285;
    ctx.fillStyle = 'rgba(243,242,238,0.12)';
    ctx.fillRect(trackX, y - 4, trackW, 3);

    const sweepW = trackW * c.fill * easeOut(prog(p, 0.12 + idx * 0.1, 0.72 + idx * 0.08));
    ctx.fillStyle = c.color;
    if (c.hero) { ctx.shadowColor = '#FF5A1F'; ctx.shadowBlur = 12; }
    ctx.fillRect(trackX, y - 4, sweepW, c.hero ? 4 : 3);
    ctx.shadowBlur = 0;

    if (sweepW > 8) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(trackX + sweepW, y - 2.5, c.hero ? 4 + amp * 2 : 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '700 12px ui-monospace, monospace';
    ctx.fillStyle = c.hero ? '#FF946E' : 'rgba(243,242,238,0.68)';
    ctx.textAlign = 'right';
    ctx.fillText(c.meta, W - 64, y);
    ctx.textAlign = 'left';

    if (idx < courses.length - 1) {
      ctx.fillStyle = 'rgba(243,242,238,0.08)';
      ctx.fillRect(64, y + 34, W - 128, 1);
    }
    ctx.restore();
  });

  const endIn = easeOut(prog(p, 0.48, 0.74));
  ctx.save();
  ctx.globalAlpha = op * endIn;
  ctx.font = '700 13.5px ui-monospace, monospace';
  ctx.fillStyle = '#6EE7B7';
  ctx.fillText('✓ MISMO PIPELINE REPRODUCIBLE EN LOCAL  ·  DISPONIBLE EN MTEIXIDO.DEV/GENAI/', 64, 598);
  ctx.restore();

  ctx.restore();
}

window.renderAt = function(t) {
  let activeIdx = 0;
  for (let i = 0; i < PHASES.length; i++) {
    if (t >= PHASES[i].start) activeIdx = i;
  }
  const amp = voiceAmp(t);
  drawBackdrop(t, activeIdx, amp);

  const fadeDur = 0.34;
  PHASES.forEach((ph, idx) => {
    const fadeIn = easeOut(prog(t, ph.start, ph.start + fadeDur));
    const fadeOut = idx < PHASES.length - 1 ? 1 - easeOut(prog(t, ph.end - fadeDur, ph.end)) : 1;
    const op = t >= ph.start && t <= ph.end + 0.05 ? Math.min(fadeIn, fadeOut) : 0;
    if (op <= 0.005) return;
    const localT = Math.max(0, t - ph.start);
    const span = Math.max(0.5, ph.end - ph.start);
    if (idx === 0) drawScene1(t, localT, span, op, amp);
    else if (idx === 1) drawScene2(t, localT, span, op, amp);
    else if (idx === 2) drawScene3(t, localT, span, op, amp);
    else drawScene4(t, localT, span, op, amp);
  });

  drawHud(t, activeIdx, amp);
};

window.renderAt(0);
</script>
</body>
</html>`

const captureLosslessMkv = (ffmpegBin, rawMkvPath) => {
  const proc = spawn(ffmpegBin, [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-r', String(FPS),
    '-i', 'pipe:0',
    '-c:v', 'png',
    rawMkvPath,
  ], { stdio: ['pipe', 'ignore', 'pipe'] })
  let stderr = ''
  proc.stderr.on('data', chunk => { stderr += chunk.toString() })
  const done = new Promise((resolve, reject) => {
    proc.on('error', reject)
    proc.on('close', code => {
      if (code === 0) resolve()
      else reject(new Error(`ffmpeg raw capture exited with ${code}:\n${stderr}`))
    })
  })
  return { proc, done }
}

const encodeTwoPassVp9 = (ffmpegBin, rawMkvPath, audioPath, outputPath, passLogPrefix) => {
  const commonVideo = [
    '-c:v', 'libvpx-vp9',
    '-tune-content', 'screen',
    '-b:v', '78k',
    '-maxrate', '220k',
    '-bufsize', '420k',
    '-crf', '32',
    '-pix_fmt', 'yuv420p',
    '-g', '36',
    '-auto-alt-ref', '1',
    '-lag-in-frames', '25',
    '-arnr-maxframes', '7',
    '-arnr-strength', '4',
    '-tile-columns', '2',
    '-row-mt', '1',
  ]

  const p1 = spawnSync(ffmpegBin, [
    '-nostdin', '-y', '-i', rawMkvPath,
    ...commonVideo,
    '-an',
    '-pass', '1',
    '-passlogfile', passLogPrefix,
    '-deadline', 'good',
    '-cpu-used', '4',
    '-f', 'null',
    '/dev/null',
  ], { encoding: 'utf8' })
  if (p1.status !== 0) {
    throw new Error(`ffmpeg pass 1 failed (${p1.status}):\n${p1.stderr}`)
  }

  const p2Args = ['-nostdin', '-y', '-i', rawMkvPath]
  if (audioPath) {
    p2Args.push('-i', audioPath)
  }
  p2Args.push(...commonVideo)
  if (audioPath) {
    p2Args.push('-map', '0:v:0', '-map', '1:a:0', '-c:a', 'copy', '-shortest')
  } else {
    p2Args.push('-an')
  }
  p2Args.push(
    '-pass', '2',
    '-passlogfile', passLogPrefix,
    '-deadline', 'good',
    '-cpu-used', '2',
    outputPath,
  )

  const p2 = spawnSync(ffmpegBin, p2Args, { encoding: 'utf8' })
  if (p2.status !== 0) {
    throw new Error(`ffmpeg pass 2 failed (${p2.status}):\n${p2.stderr}`)
  }
}

const main = async () => {
  mkdirSync(OUT_DIR, { recursive: true })
  const ffmpegBin = resolveFfmpeg()
  const voiceMeta = JSON.parse(readFileSync(VOICE_META_PATH, 'utf8'))
  const duration = Number(voiceMeta.durationSeconds)
  const totalFrames = Math.ceil(duration * FPS)

  const argVal = flag => {
    const idx = process.argv.indexOf(flag)
    return idx >= 0 ? process.argv[idx + 1] : null
  }
  const previewDir = argVal('--preview-dir')
  const audioPath = argVal('--audio')
  if (audioPath && !existsSync(audioPath)) {
    throw new Error(`Audio track not found: ${audioPath}`)
  }

  const html = buildCanvasHtml(fontFaceCss(), voiceMeta)
  const tmpWorkDir = join(tmpdir(), `genai-pipeline-motion-${process.pid}`)
  mkdirSync(tmpWorkDir, { recursive: true })
  const rawMkvPath = join(tmpWorkDir, 'raw.mkv')
  const passLogPrefix = join(tmpWorkDir, 'vp9-pass')

  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 })
    await page.setContent(html, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)

    // Capture signature WebP poster from Phase 02 (generic acoustic waveform + timestamp lasers)
    const p2Start = voiceMeta.phases[1].start
    const p2End = voiceMeta.phases[1].end
    const posterT = p2Start + (p2End - p2Start) * 0.58
    await page.evaluate(sec => window.renderAt(sec), posterT)
    const posterPng = await page.screenshot({ type: 'png' })
    const webpDataUrl = await page.evaluate(async pngB64 => {
      const img = new Image()
      img.src = `data:image/png;base64,${pngB64}`
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      canvas.getContext('2d').drawImage(img, 0, 0)
      return canvas.toDataURL('image/webp', 0.80)
    }, posterPng.toString('base64'))
    const posterPath = join(OUT_DIR, 'genai-pipeline-poster.webp')
    writeFileSync(posterPath, Buffer.from(webpDataUrl.split(',')[1], 'base64'))

    if (previewDir) {
      mkdirSync(previewDir, { recursive: true })
      const sampleTimes = voiceMeta.phases.map(ph => Number((ph.start + (ph.end - ph.start) * 0.62).toFixed(2)))
      for (const [idx, sampleT] of sampleTimes.entries()) {
        await page.evaluate(sec => window.renderAt(sec), sampleT)
        await page.screenshot({ path: join(previewDir, `phase-0${idx + 1}.png`), type: 'png' })
      }
    }

    const { proc, done } = captureLosslessMkv(ffmpegBin, rawMkvPath)
    for (let frame = 0; frame < totalFrames; frame += 1) {
      const t = frame / FPS
      await page.evaluate(sec => window.renderAt(sec), t)
      const buf = await page.screenshot({ type: 'png' })
      if (!proc.stdin.write(buf)) {
        await new Promise(resolve => proc.stdin.once('drain', resolve))
      }
    }
    proc.stdin.end()
    await done
    await page.close()

    const videoPath = join(OUT_DIR, 'genai-pipeline-demo.webm')
    encodeTwoPassVp9(ffmpegBin, rawMkvPath, audioPath, videoPath, passLogPrefix)

    console.log(JSON.stringify({
      videoPath,
      videoBytes: statSync(videoPath).size,
      posterPath,
      posterBytes: statSync(posterPath).size,
      totalBytes: statSync(videoPath).size + statSync(posterPath).size,
      durationSeconds: duration,
      fps: FPS,
      hasAudio: Boolean(audioPath),
    }, null, 2))
  } finally {
    await browser.close()
    rmSync(tmpWorkDir, { recursive: true, force: true })
  }
}

await main()
