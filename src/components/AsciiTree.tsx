import { useEffect, useRef, useState } from 'react'
import './AsciiTree.css'

const FONT = 'Consolas, "Courier New", monospace'
const INITIAL_MODE = Math.floor(Math.random() * 3)
const GLYPHS = ':=+x*#%8@'
const movement = [
  [
    'const jump = 58 * Math.abs(Math.sin(beat))',
    'const r = 98 - jump * 0.66',
    'ctx.ellipse(0, 621, r, 8, 0, 0, 2*Math.PI)',
    'ctx.translate(0, 612 - jump)',
  ],
  [
    'const run = Math.min(1, (t - 6) / 4)',
    'const max = Math.min(160, half - 195)',
    'const dx = max * Math.sin(run * 2*Math.PI)',
    'ctx.translate(dx, 612 - jump)',
  ],
  [
    'const run = Math.min(1, (t - 6) / 4)',
    'const edge = half + 205',
    'const dx = edge * run ** 2',
    'ctx.translate(dx, 612 - jump)',
  ],
][INITIAL_MODE]
const CUES = [
  [0, 'const depth = i % 3'],
  [0.3, 'const speed = 34 + depth * 17 + i % 13'],
  [0.6, 'const y = (i * 79 + seconds * speed) % 620'],
  [0.9, "ctx.fillText('.*+.'[i % 4], x, y)"],
  [1.2, 'const light = (r + 2 * g + b) / 4'],
  [1.5, 'const index = Math.floor(light / 29)'],
  [1.8, "const red = r > g * 2 && r > 80"],
  [2.1, "const glyph = red ? '@' : GLYPHS[index]"],
  [2.4, 'const ink = y < 90 && r > g ? star : body'],
  [2.7, 'ink.fillText(glyph, x, y)'],
  [3, 'const jumping = Math.max(0, t - 3)'],
  [3.2, `const beat = jumping * Math.PI / ${INITIAL_MODE === 0 ? 1.4 : 1.5}`],
  [3.42, 'const jump = 58 * Math.abs(Math.sin(beat))'],
  [3.65, "const paper = '#ff453d'"],
  [3.92, "const ribbon = '#ffda58'"],
  [4.2, 'if (t > 4.2 && t < 5.95) {'],
  [4.4, "  ctx.fillText('|  ウラ！ |', x, 173)"],
  [4.55, '}'],
  [4.73, INITIAL_MODE === 2 ? 'ctx.drawImage(wink, 0, 0, 360, 540)' : 'ctx.rotate(0.038 * Math.sin(beat * 2))'],
  [5.05, 'const band = col==6 || col==7 || row==5'],
  [5.35, 'ctx.fillStyle = band ? ribbon : paper'],
  [5.65, 'ctx.fillText(glyph, col * 5, row * 8)'],
  [6, movement[0]],
  [6.35, movement[1]],
  [6.7, movement[2]],
  [7.05, movement[3]],
  [7.4, 'const pulse = Math.cos(t * 6 + i)'],
  [7.8, 'ctx.globalAlpha = 0.55 + 0.45 * pulse'],
  [8.2, "ctx.fillText('*', x + 36, y + 10)"],
  [8.6, 'ctx.translate(180, 75)'],
  [9, 'ctx.rotate(0.14 * Math.sin(beat * 2))'],
  [9.45, 'ctx.drawImage(star, -180, -75, 360, 540)'],
] as const

const LINE_MS = 750
const LISTING = CUES.map(([, code]) =>
  code.split(/('[^']*'|\b\d+(?:\.\d+)?\b|\b\w+\b)/).map((token, i, parts) => {
    if (i % 2 === 0) return token
    let kind = 'variable'
    if (token.startsWith("'")) kind = 'string'
    else if (/^\d/.test(token)) kind = 'number'
    else if (token === 'const' || token === 'if') kind = 'keyword'
    else if (parts[i + 1].startsWith('(')) kind = 'method'
    else if (token === 'Math' || token === 'GLYPHS') kind = 'builtin'
    return <span key={i} className={kind}>{token}</span>
  })
)

function drawSnow(ctx: CanvasRenderingContext2D, seconds: number) {
  const { width, height } = ctx.canvas
  ctx.save()
  ctx.scale(width / 500, height / 600)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#f2faff'
  for (let i = 1; i <= 110; i++) {
    const depth = i % 3
    ctx.globalAlpha = 0.48 + depth * 0.2
    ctx.font = `bold ${12 + depth * 3}px ${FONT}`
    const x = i * 137 % 500 + 11 * Math.sin(i + seconds * 0.9)
    const y = (i * 79 + seconds * (34 + depth * 17 + i % 13)) % 620
    ctx.fillText('.*+.'[i % 4], x, y)
  }
  ctx.restore()
}

const GIFTS = [
  { x: -150, y: 565, at: 3.65, paper: '#ff453d', shade: '#c22735', ribbon: '#ffda58' },
  { x: 150, y: 565, at: 5.05, paper: '#36ef90', shade: '#079d68', ribbon: '#ff5465' },
  { x: 0, y: 618, at: 5.65, paper: '#ff453d', shade: '#c22735', ribbon: '#fff4dc' },
]

function giftSprite({ paper, shade, ribbon }: typeof GIFTS[number]) {
  const canvas = document.createElement('canvas')
  canvas.width = 240
  canvas.height = 270
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(3, 0, 0, 3, 22.5, 15)
  ctx.font = `bold 8.5px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = ribbon
  ctx.fillText('o*o  o*o', 32.5, 0)
  ctx.fillText('*xX@@Xx*', 32.5, 8)
  for (let row = 2; row <= 10; row++) {
    for (let col = 0; col < 14; col++) {
      const band = col === 6 || col === 7 || row === 5
      const glyph = band ? '@' : '#X%M*8'[(row * 5 + col * 7) % 6]
      ctx.fillStyle = band ? ribbon : col > 10 || row === 4 ? shade : paper
      ctx.fillText(glyph, col * 5, row * 8)
    }
  }
  return canvas
}

function drawGifts(ctx: CanvasRenderingContext2D, gifts: HTMLCanvasElement[], t: number) {
  ctx.save()
  GIFTS.forEach(({ x, y, at }, i) => {
    const age = t - at
    if (age < 0) return
    ctx.globalAlpha = Math.min(1, age * 4)
    const drop = Math.max(0, 1 - age / 0.35) ** 2 * 22
    ctx.drawImage(gifts[i], x - 40, y - drop, 80, 90)
    if (t >= 7.4) {
      ctx.font = `bold 16px ${FONT}`
      ctx.fillStyle = '#ffde82'
      ctx.globalAlpha = 0.55 + 0.45 * Math.cos(t * 6 + i)
      ctx.fillText('*', x + 36, y + 10)
    }
  })
  ctx.restore()
}

function sprite() {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1620
  const ctx = canvas.getContext('2d')!
  ctx.scale(3, 3)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  return ctx
}

type Letter = { x: number, y: number, glyph: string, color: string, size: number }

function sampleTree(photo: HTMLImageElement) {
  const body = sprite()
  const star = sprite()
  const wink = sprite()
  const letters: Letter[] = []
  const source = document.createElement('canvas')
  const sampler = source.getContext('2d', { willReadFrequently: true })!
  const detail = new Set<number>()

  // Render at two densities, keeping the small stitches around the eyes and bow.
  for (const size of [6, 3]) {
    const step = size * 2 / 3
    source.width = 360 / step
    source.height = 540 / size
    sampler.imageSmoothingQuality = 'high'
    sampler.drawImage(photo, 0, 0, source.width, source.height)
    const { data } = sampler.getImageData(0, 0, source.width, source.height)
    for (let row = 0; row < source.height; row++) {
      for (let col = 0; col < source.width; col++) {
        const x = (col + 0.5) * step
        const y = (row + 0.5) * size
        const cell = Math.floor(y / 6) * 90 + Math.floor(x / 4)
        const i = (row * source.width + col) * 4
        const [r, g, b, a] = data.subarray(i, i + 4)
        if (a < 128) continue
        if (size === 6 && y >= 204 && y < 456 && r >= g && (y < 336 || r > 2 * g)) {
          detail.add(cell)
        }
        if (detail.has(cell) !== (size === 3)) continue
        const light = (r + 2 * g + b) / 4
        const glyph = r > g * 2 && r > 80 ? '@' : GLYPHS[Math.min(8, Math.floor(light / 29))]
        const color = r > g && g > 75
          ? `rgb(255 ${g * 1.05} ${b})`
          : `rgb(${r * 1.7} ${g * 1.65} ${b * 1.5})`
        const ink = y < 90 && r > g ? star : body
        ink.font = `bold ${size * 1.13}px ${FONT}`
        ink.fillStyle = color
        ink.fillText(glyph, x, y)
        letters.push({ x, y, glyph, color, size })
        if (x >= 192 && x < 220 && y >= 252 && y < 279) {
          wink.font = ink.font
          wink.fillStyle = Math.abs(y - 266 + Math.abs(x - 206) * 0.42) < 2 ? '#170f10' : '#ffe3bc'
          wink.fillText('@', x, y)
        }
      }
    }
  }
  console.assert(letters.length > 0, 'Empty ASCII source')
  return { body: body.canvas, star: star.canvas, wink: wink.canvas, letters, gifts: GIFTS.map(giftSprite) }
}

function assemble(ctx: CanvasRenderingContext2D, tree: ReturnType<typeof sampleTree>, t: number) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const settled = Math.min(540, Math.max(0, Math.ceil((540 - (t - 1.2) * 300) / 6) * 6))
  if (settled < 540) {
    for (const layer of [tree.body, tree.star]) {
      ctx.drawImage(layer, 0, settled * 3, 1080, (540 - settled) * 3, 0, settled, 360, 540 - settled)
    }
  }
  tree.letters.forEach(({ x, y, size, color, glyph }, i) => {
    if (y >= settled) return
    const seed = (i * 0.618034) % 1
    const p = Math.min(1, Math.max(0, (t - (540 - y) / 300 - seed * 0.4) / 0.8))
    if (!p && i % 12) return
    const drift = (1 - p) ** 2
    ctx.font = `bold ${size * 1.13}px ${FONT}`
    ctx.fillStyle = color
    ctx.fillText(glyph, x + (seed - 0.5) * 155 * drift, y + (535 - y + 14 * Math.sin(i)) * drift)
  })
}

function drawTree(ctx: CanvasRenderingContext2D, tree: ReturnType<typeof sampleTree>, t: number, mode: number, still: boolean) {
  const { width, height } = ctx.canvas
  const scale = Math.min(height / 720, width / 480)
  const half = width / scale / 2
  ctx.setTransform(scale, 0, 0, scale, width / 2, (height - 720 * scale) / 2)
  drawGifts(ctx, tree.gifts, still ? 6 : t)
  const run = Math.max(0, Math.min(1, (t - 6) / 4))
  const dx = mode === 2 ? (half + 205) * run ** 2
    : mode === 1 ? Math.min(160, half - 195) * Math.sin(run * Math.PI * 2) : 0
  const jumping = Math.max(0, t - 3)
  const beat = jumping * Math.PI / (mode === 0 ? 1.4 : 1.5)
  const jump = run > 0 && mode ? 22 * Math.abs(Math.sin(run * Math.PI * 6)) : 58 * Math.abs(Math.sin(beat))
  ctx.save()
  ctx.fillStyle = '#64ffce36'
  ctx.beginPath()
  ctx.ellipse(dx, 621, 98 - jump * 0.66, 8, 0, 0, 2 * Math.PI)
  ctx.fill()
  ctx.translate(dx, 612 - jump)
  ctx.rotate(0.038 * Math.sin(beat * 2))
  ctx.translate(-180, -540)
  if (t < 3) {
    assemble(ctx, tree, t)
  } else {
    const winking = mode === 2 && t > 4.55 && t < 5.05
    if (winking) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, 360, 540)
      ctx.rect(192, 252, 28, 27)
      ctx.clip('evenodd')
    }
    ctx.drawImage(tree.body, 0, 0, 360, 540)
    if (winking) {
      ctx.restore()
      ctx.drawImage(tree.wink, 0, 0, 360, 540)
    }
    ctx.translate(180, 75)
    ctx.rotate(0.14 * Math.sin(beat * 2))
    ctx.drawImage(tree.star, -180, -75, 360, 540)
  }
  ctx.restore()

  if (!still && t > 4.2 && t < 5.95) {
    ctx.font = `bold 17px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff2c2'
    const x = Math.min(half - 63, 185)
    const bubble = ['.---------.', '|  ウラ！ |', "'--/------'"]
    bubble.forEach((line, i) => ctx.fillText(line, x, 155 + i * 18))
  }
}

export function AsciiTree() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [line, setLine] = useState(0)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const photo = new Image()
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let start = 0
    let currentLine = -1
    let tree: ReturnType<typeof sampleTree>

    const paint = (now: number) => {
      const still = motion.matches
      const elapsed = Math.max(0, now - start)
      const position = elapsed / LINE_MS
      const repeatFrom = INITIAL_MODE === 2 ? 0 : 10
      const next = still ? 22 : position < CUES.length
        ? Math.floor(position)
        : repeatFrom + Math.floor((position - CUES.length) % (CUES.length - repeatFrom))
      // Interpolate between cues so short actions get a full line of reading time.
      const from = CUES[next][0]
      const to = CUES[next + 1]?.[0] ?? (INITIAL_MODE === 2 ? 10.5 : 10)
      const t = still ? 3 : from + (to - from) * (position % 1)
      ctx.resetTransform()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      drawSnow(ctx, still ? 0 : elapsed / 1000)
      drawTree(ctx, tree, t, INITIAL_MODE, still)
      if (currentLine !== next) {
        currentLine = next
        setLine(next)
      }
      if (!still) frame = requestAnimationFrame(paint)
    }

    const resize = () => {
      if (!tree) return
      cancelAnimationFrame(frame)
      const dpr = Math.max(2, Math.min(devicePixelRatio, 3))
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      paint(performance.now())
    }
    const observer = new ResizeObserver(resize)
    photo.onload = () => {
      tree = sampleTree(photo)
      setStatus(`${tree.letters.length.toLocaleString('en-US')} letters`)
      observer.observe(canvas)
      start = performance.now()
      resize()
    }
    photo.onerror = () => setStatus('트리 이미지를 불러오지 못했습니다')
    photo.src = `${import.meta.env.BASE_URL}usagi-christmas-tree.png`
    motion.addEventListener('change', resize)
    return () => {
      photo.onload = null
      photo.onerror = null
      motion.removeEventListener('change', resize)
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="ascii-tree" aria-label="우사기 크리스마스 트리">
      <div className="stage">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="눈 내리는 서울, 노란 별과 빨간 리본을 단 우사기 ASCII 트리와 선물 상자 세 개"
        />
      </div>
      <div className="code">
        <div className="code-head">
          <span>tree.ts</span>
          <span><i /> {status}</span>
        </div>
        <div className="listing" aria-hidden="true">
          {LISTING.map((code, index) => index <= line && index > line - 6 && (
            <div key={index}>
              <span className="line-number">{String(index + 1).padStart(2, '0')}</span>
              {code}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
