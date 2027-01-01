#!/usr/bin/env node
/**
 * Render fast QA contact sheets (--qa-only) or full HD 1280x800 MP4 + poster + contact sheet (--mp4)
 * directly from the built static route dist/genai/<courseId>/index.html via Playwright + FFmpeg.
 *
 * Usage:
 *   node .agents/skills/genai-canvas-explainer/scripts/export-canvas-preview.mjs curso-3 --qa-only --out-dir /tmp/qa
 *   node .agents/skills/genai-canvas-explainer/scripts/export-canvas-preview.mjs curso-3 --mp4 --out-dir /tmp/out [--tag v2] [--fps 20] [--mid c02:0.35,c05:0.42]
 */
import { spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { createRequire } from 'node:module'
import { extname, join } from 'node:path'

const { chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright')

const args = process.argv.slice(2)
const courseId = args.find(a => !a.startsWith('--')) || ''
const flagValue = (name, fallback = '') => {
  const idx = args.indexOf(name)
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback
}
const qaOnly = args.includes('--qa-only')
const renderMp4 = args.includes('--mp4') || !qaOnly
const outDir = flagValue('--out-dir', join(process.cwd(), '.tmp-previews'))
const tag = flagValue('--tag', '')
const fps = Number(flagValue('--fps', '20')) || 20
const midSpec = flagValue('--mid', '')

if (!courseId) {
  console.error('Usage: node export-canvas-preview.mjs <curso-X> [--qa-only|--mp4] --out-dir <dir> [--tag v2] [--fps 20] [--mid c01:0.35,c04:0.45]')
  process.exit(1)
}

const midSamples = new Map()
if (midSpec) {
  for (const part of midSpec.split(',')) {
    const [cid, fracStr] = part.split(':')
    const frac = Number(fracStr)
    if (cid && Number.isFinite(frac)) {
      const list = midSamples.get(cid) ?? []
      list.push(frac)
      midSamples.set(cid, list)
    }
  }
}

mkdirSync(outDir, { recursive: true })
const suffix = tag ? `-${tag}` : ''

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.webm': 'video/webm',
}

const server = http.createServer((req, res) => {
  let u = (req.url || '/').split('?')[0]
  if (u.endsWith('/')) u += 'index.html'
  const fp = join(process.cwd(), 'dist', u)
  if (existsSync(fp) && statSync(fp).isFile()) {
    res.writeHead(200, { 'Content-Type': MIME[extname(fp)] || 'application/octet-stream' })
    createReadStream(fp).pipe(res)
  } else {
    res.writeHead(404)
    res.end('404')
  }
})

await new Promise(r => server.listen(0, '127.0.0.1', r))
const port = server.address().port
const browser = await chromium.launch()

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 })
  await page.goto(`http://127.0.0.1:${port}/genai/${courseId}/`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)

  const meta = await page.evaluate(() => {
    const stage = document.querySelector('[data-genai-canvas-stage]')
    const dur = Number(stage.dataset.audioDuration || 100)
    const cues = JSON.parse(stage.dataset.audioCues || '[]')
    const comp = document.createElement('canvas')
    comp.width = 1280
    comp.height = 800
    window.__compCanvas = comp
    window.__compCtx = comp.getContext('2d')
    window.__compCues = cues
    window.__drawCompositeAt = (sec) => {
      stage.__renderAt(sec)
      const src = stage.querySelector('canvas[data-gax-canvas]')
      const ctx = window.__compCtx
      ctx.fillStyle = '#08090c'
      ctx.fillRect(0, 0, 1280, 800)
      ctx.drawImage(src, 0, 0, 1280, 720)
      ctx.fillStyle = '#252522'
      ctx.fillRect(0, 720, 1280, 1)
      ctx.fillStyle = '#111216'
      ctx.fillRect(0, 721, 1280, 79)

      let cue = window.__compCues[0]
      for (const item of window.__compCues) if (sec + 0.06 >= item.start) cue = item

      const m = Math.floor(Math.max(0, cue.start) / 60)
      const s = Math.floor(Math.max(0, cue.start) % 60)
      const ts = `${m}:${String(s).padStart(2, '0')}`
      ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.fillStyle = '#FF8559'
      ctx.textAlign = 'left'
      ctx.fillText(ts, 28, 766)

      const tagText = cue.tag
      const tw = ctx.measureText(tagText).width
      ctx.fillStyle = 'rgba(255,90,31,0.18)'
      ctx.fillRect(78, 748, tw + 20, 26)
      ctx.strokeStyle = 'rgba(255,90,31,0.5)'
      ctx.lineWidth = 1
      ctx.strokeRect(78, 748, tw + 20, 26)
      ctx.fillStyle = '#FF8559'
      ctx.fillText(tagText, 88, 765)

      const startX = 78 + tw + 36
      const maxW = 1280 - startX - 28
      ctx.font = '400 17px Kanit, system-ui, sans-serif'
      ctx.fillStyle = '#F3F2EE'
      const words = cue.display.split(/\s+/)
      const lines = []
      let line = ''
      for (const w of words) {
        const test = line ? `${line} ${w}` : w
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line)
          line = w
        } else line = test
      }
      if (line) lines.push(line)
      if (lines.length === 1) {
        ctx.fillText(lines[0], startX, 766)
      } else {
        ctx.fillText(lines[0], startX, 754)
        ctx.fillText(lines.slice(1).join(' '), startX, 777)
      }
      return comp.toDataURL('image/jpeg', 0.88).slice(23)
    }
    return { dur, cues }
  })

  if (qaOnly) {
    const sampleTimes = []
    for (const cue of meta.cues) {
      const span = Math.max(0.1, cue.end - cue.start)
      for (const f of midSamples.get(cue.id) ?? []) sampleTimes.push(cue.start + span * f)
      sampleTimes.push(cue.start + span * 0.88)
    }
    const perSheet = 12
    const sheets = await page.evaluate(({ times, chunkSize }) => {
      const out = []
      for (let offset = 0; offset < times.length; offset += chunkSize) {
        const slice = times.slice(offset, offset + chunkSize)
        const cols = 2
        const rows = Math.ceil(slice.length / 2)
        const tw = 640
        const th = 400
        const sh = document.createElement('canvas')
        sh.width = cols * tw
        sh.height = rows * th
        const sctx = sh.getContext('2d')
        sctx.fillStyle = '#08090c'
        sctx.fillRect(0, 0, sh.width, sh.height)
        slice.forEach((sec, i) => {
          window.__drawCompositeAt(sec)
          sctx.drawImage(window.__compCanvas, (i % cols) * tw, Math.floor(i / cols) * th, tw, th)
        })
        out.push(sh.toDataURL('image/jpeg', 0.88).slice(23))
      }
      return out
    }, { times: sampleTimes, chunkSize: perSheet })

    sheets.forEach((b64, idx) => {
      const p = join(outDir, `qa-${courseId}${suffix}-part${idx + 1}.jpg`)
      writeFileSync(p, Buffer.from(b64, 'base64'))
      console.log(`Wrote QA sheet: ${p}`)
    })
  }

  if (renderMp4) {
    const outMp4 = join(outDir, `genai-${courseId}-canvas25d${suffix}.mp4`)
    const outPoster = join(outDir, `genai-${courseId}-poster${suffix}.jpg`)
    const outSheet = join(outDir, `genai-${courseId}-sheet${suffix}.jpg`)
    const totalFrames = Math.ceil(meta.dur * fps)
    const audioFile = join(process.cwd(), 'public/media/ia', `genai-${courseId}-explainer.mp3`)

    const ff = spawn('ffmpeg', [
      '-y', '-v', 'error',
      '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', 'pipe:0',
      '-i', audioFile,
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '23', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-shortest',
      outMp4,
    ])

    let stderr = ''
    ff.stderr.on('data', d => { stderr += d.toString() })
    const done = new Promise((resolve, reject) => {
      ff.on('close', code => (code === 0 ? resolve() : reject(new Error(`ffmpeg failed (${code}): ${stderr}`))))
    })

    for (let i = 0; i < totalFrames; i += 10) {
      const batch = []
      for (let j = i; j < Math.min(totalFrames, i + 10); j += 1) batch.push(j / fps)
      const frames = await page.evaluate(times => times.map(t => window.__drawCompositeAt(t)), batch)
      for (const b64 of frames) {
        const buf = Buffer.from(b64, 'base64')
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r))
      }
    }
    ff.stdin.end()
    await done

    const c0 = meta.cues[0]
    const posterT = c0.start + (c0.end - c0.start) * 0.82
    const posterB64 = await page.evaluate(sec => {
      window.__drawCompositeAt(sec)
      return window.__compCanvas.toDataURL('image/jpeg', 0.9).slice(23)
    }, posterT)
    writeFileSync(outPoster, Buffer.from(posterB64, 'base64'))

    const sheetB64 = await page.evaluate(cues => {
      const cols = 2
      const rows = Math.ceil(cues.length / 2)
      const tw = 640
      const th = 400
      const sheet = document.createElement('canvas')
      sheet.width = cols * tw
      sheet.height = rows * th
      const sctx = sheet.getContext('2d')
      sctx.fillStyle = '#08090c'
      sctx.fillRect(0, 0, sheet.width, sheet.height)
      cues.forEach((cue, i) => {
        const sec = cue.start + (cue.end - cue.start) * 0.86
        window.__drawCompositeAt(sec)
        sctx.drawImage(window.__compCanvas, (i % cols) * tw, Math.floor(i / cols) * th, tw, th)
      })
      return sheet.toDataURL('image/jpeg', 0.88).slice(23)
    }, meta.cues)
    writeFileSync(outSheet, Buffer.from(sheetB64, 'base64'))

    const size = statSync(outMp4).size
    console.log(`Recorded ${courseId}: ${meta.dur.toFixed(1)}s (${totalFrames} frames @ ${fps}fps) -> ${(size / 1024 / 1024).toFixed(2)} MiB`)
    console.log(`  MP4:    ${outMp4}`)
    console.log(`  Poster: ${outPoster}`)
    console.log(`  Sheet:  ${outSheet}`)
  }

  await page.close()
} finally {
  await browser.close()
  server.close()
}
