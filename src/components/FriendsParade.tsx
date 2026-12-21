import { useEffect, useRef } from 'react'
import './FriendsParade.css'

// Outline, eyes and moving paw/prop are traced in the 447px source coordinates.
type Friend = [left: number, top: number, size: number, outline: string,
  eyes: number[], paw: string, pivotX: number, pivotY: number, feetX: number, hem: number]

const friends: Friend[] = [
  [29, 230, 140, "M64 268 C51 250 83 221 110 241 Q128 240 145 252 L155 268 Q167 269 165 282 Q162 291 150 290 L150 294 Q166 293 152 310 Q166 317 147 320 Q159 343 135 351 L133 348 L124 353 Q124 367 113 356 Q91 358 65 338 Q59 333 69 329 L78 318 Q58 309 61 287 Q40 315 32 309 Q34 288 64 268Z",
    [100,276,126,269,5], 'M117 324 L127 308 L140 291 H163 V318 L140 324Z', 124, 319, 107, 354],
  [155, 241, 140, "M192 266 Q186 252 199 258 C207 242 238 243 244 258 Q257 251 252 268 C274 281 274 306 264 317 Q269 324 262 331 L267 340 Q281 347 250 360 L229 365 L222 360 Q222 372 213 367 Q194 367 174 345 Q171 341 177 337 L186 324 C166 310 169 279 192 266Z",
    [207,289,236,289,6], 'M204 327 L237 315 L249 306 L268 310 V332 L241 359Z', 215, 332, 221, 362],
  [265, 230, 140, "M294 290 Q291 266 319 253 Q346 221 350 249 L364 253 C367 237 407 262 396 281 L390 284 Q394 316 370 325 L372 328 Q389 319 385 333 L379 337 Q385 345 356 354 L333 358 Q322 366 321 351 Q309 357 284 335 Q280 319 290 322 L297 312 Q283 307 290 299Z",
    [325,277,351,287,5], 'M283 286 H296 L306 310 L292 317 H282Z', 301, 312, 330, 351],
  [75, 160, 84, 'M91 179 Q87 165 98 170 Q112 157 127 169 Q137 165 132 177 Q143 185 142 195 Q151 200 141 207 L137 211 Q144 221 138 226 Q141 235 121 235 Q116 245 109 233 Q84 234 83 221 L88 213 Q76 217 78 206 L85 205 Q81 191 91 179Z',
    [104,189,124,189,2.5], 'M132 194 H150 V211 L138 217 L131 210Z', 136, 209, 114, 232],
  [135, 165, 86, 'M170 182 Q175 160 196 172 Q204 176 206 186 Q219 193 215 213 L210 222 Q218 236 209 244 Q193 254 180 245 L172 247 Q152 250 151 229 L159 221 Q145 201 161 185Z M138 232 L141 225 L158 218 L157 224 L149 231 Q155 245 142 243 Q135 241 138 232Z',
    [175,202,192,204,3], 'M182 222 L217 210 V223 L201 237 L183 236Z', 187, 230, 182, 245],
  [216, 161, 100, 'M243 170 Q258 155 262 174 Q275 161 288 177 Q297 163 305 177 Q309 187 296 191 L297 197 Q309 197 307 215 L311 218 L303 229 L296 228 Q293 238 282 240 L307 233 Q316 236 312 251 L305 249 L299 241 L281 245 L274 239 L257 239 L248 232 L240 215 Q215 234 221 196 Q223 176 243 170Z',
    [261,196,282,199,5], 'M277 218 L309 211 L314 224 L290 236 L275 231Z', 281, 225, 269, 236],
  [301, 165, 75, 'M329 177 Q334 164 356 174 Q369 168 371 179 Q371 186 364 190 Q372 205 364 215 Q376 230 351 243 L347 237 L339 234 L333 240 Q319 243 317 224 Q310 222 317 217 Q302 191 329 177Z',
    [327,201,344,203,3], 'M311 214 L330 219 L325 226 H310Z', 326, 222, 341, 237],
  [0, 185, 90, 'M6 207 Q0 197 18 190 Q33 185 38 196 Q61 204 56 226 L65 235 L58 245 Q59 263 38 267 L34 272 Q7 267 0 254 L4 242 Q0 240 0 228 V209Z',
    [21,225,41,225,4], 'M34 240 L50 234 L66 234 L58 255 L36 259Z', 37, 248, 28, 265],
  [313, 85, 177, 'M391 122 Q412 87 435 126 Q449 127 437 138 L429 132 L429 145 Q447 147 447 158 V177 Q439 182 432 175 L432 189 Q441 198 438 222 L430 243 L430 259 L418 259 L411 207 L405 245 Q410 256 388 254 Q386 249 394 245 L391 207 L396 187 L393 169 Q373 190 366 160 L361 153 L348 129 L357 124 L354 108 L349 106 L347 91 Q357 83 366 90 L366 106 L362 107 L364 121 L371 125 L373 155 L381 163 L383 154 L397 145Z',
    [], 'M345 86 H376 V154 L385 164 L381 179 L347 170Z', 382, 166, 410, 254],
]

const gap = 354

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function prepare(image: HTMLImageElement, friend: Friend) {
  const [left, top, size, outline, eyes, paw, px, py, cx, hem] = friend
  const sample = document.createElement('canvas')
  sample.width = sample.height = 140
  const src = sample.getContext('2d')!
  const scale = 140 / size
  src.scale(scale, scale)
  src.translate(-left, -top)
  src.clip(new Path2D(outline))
  src.drawImage(image, 0, 0)
  const { data } = src.getImageData(0, 0, 140, 140)
  const atlas = document.createElement('canvas')
  atlas.width = 700
  atlas.height = 1400
  const ink = atlas.getContext('2d')!
  ink.font = 'bold 10px "Courier New", monospace'
  ink.textAlign = 'center'
  const hand = new Path2D(paw)
  const cells = []
  const [lx, ly, rx, ry, radius] = eyes
  const eyeY = eyes.length ? (ly + ry) / 2 : 131
  for (let y = 0; y < 140; y += 2) {
    for (let x = 0; x < 140; x += 2) {
      const i = (y * 140 + x) * 4
      if (data[i + 3] < 100) continue
      const r = data[i], g = data[i + 1], b = data[i + 2]
      const glyph = (r + 2 * g + b) / 4 < 135 ? '@' : '+x%8#*'[(x / 2 + y * 2 + x * y / 4) % 6]
      const u = x * 5, v = y * 5
      ink.fillStyle = `rgb(${r * 1.45 - 103}, ${g * 1.45 - 103}, ${b * 1.45 - 103})`
      ink.fillText(glyph, u + 5, v + 8)
      const sx = left + (x + 0.5) / scale, sy = top + (y + 0.5) / scale
      const eyeX = sx < (lx + rx) / 2 ? lx : rx
      const dy = sy - (eyeX === lx ? ly : ry)
      const eye = Math.hypot(sx - eyeX, dy) < radius * 1.12
      if (eye) {
        ink.fillStyle = Math.abs(dy / radius + 0.18 - 0.42 * ((sx - eyeX) / radius) ** 2) < 0.34
          ? '#241622' : left === 29 || left === 135 || left === 0 ? '#ffedbf' : '#fff5f2'
        ink.fillText(glyph, u + 5, v + 708)
      }
      // Blend joint influence across neighbouring letters, never cut the figure into pieces.
      let weight = 0
      for (let a = -2; a <= 2; a++) {
        for (let b = -2; b <= 2; b++) {
          if (src.isPointInPath(hand, x + a * 5, y + b * 5)) weight += (3 - Math.abs(a)) * (3 - Math.abs(b)) / 81
        }
      }
      const head = smooth((eyeY + size * 0.34 - sy) / (size * 0.3)) * (1 - weight)
      const leg = eyes.length ? 0 : smooth((sy - 190) / 60) * Math.tanh((sx - cx) / 8)
      cells.push({
        u, v, x: x - 70, y: (sy - hem) * scale, eye, head, drawX: 0, drawY: 0,
        tiltX: (eyeY - sy) * scale * head, tiltY: (sx - cx) * scale * head,
        swingX: (sy - py) * scale * weight + leg * 48,
        swingY: (px - sx) * scale * weight,
      })
    }
  }
  return { atlas, cells }
}

function animate(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const ctx = canvas.getContext('2d')!
  const sprites = friends.map(friend => prepare(image, friend))
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const start = performance.now()
  let frame = 0

  function paint() {
    const time = motion.matches ? 0 : (performance.now() - start) / 1000
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    sprites.forEach(({ atlas, cells }, i) => {
      const center = (time * 112 + i * gap + 420) % (gap * friends.length) - 200
      if (center > canvas.width + 210) return
      const [left, , size, , eyes, , , , cx] = friends[i]
      const phase = motion.matches ? 0 : time * (6 + i % 4 * 0.55) + i * 2
      const stride = Math.sin(phase)
      const glance = motion.matches ? 0 : Math.sin(time * 1.65 + i * 2.3)
      const tilt = 0.044 * stride + 0.097 * glance
      const swing = stride * 0.145
      const blink = !motion.matches && (time + 0.6 + i * 0.79) % (3.4 + i * 0.19) < 0.15
      ctx.save()
      ctx.translate(center, 410)
      const scale = eyes.length ? 2.55 : 2.82
      ctx.scale(scale, scale)
      if (eyes.length) {
        ctx.fillStyle = i === 0 ? '#ffe7a8' : '#fff4e4'
        ctx.font = 'bold 4.6px monospace'
        ctx.textAlign = 'center'
        for (const side of [-1, 1]) {
          const foot = (cx - left) * 140 / size - 70 + side * (14 + stride * 7)
          const ground = 12 - (motion.matches ? 0 : Math.max(0, side * Math.cos(phase)) * 9)
          for (let row = 0; row < 8; row++) {
            ctx.fillText(row === 0 ? '+##+' : 'x8@@8x', foot, ground - row * 3)
          }
        }
      }
      ctx.translate(0, -4.5 * stride * stride)
      ctx.fillStyle = '#070c19'
      ctx.beginPath()
      const nod = Math.sin(phase * 0.5) * 2
      for (const c of cells) {
        c.drawX = c.x + c.tiltX * tilt + c.swingX * swing + c.head * glance * 3
        c.drawY = c.y + c.tiltY * tilt + c.swingY * swing + c.head * nod
        ctx.rect(c.drawX - 1.6, c.drawY - 1.6, 3.2, 3.2)
      }
      ctx.fill()
      for (const c of cells) {
        ctx.drawImage(atlas, c.u, c.v + (blink && c.eye ? 700 : 0), 10, 10, c.drawX - 1.5, c.drawY - 1.5, 3, 3)
      }
      ctx.restore()
    })
    if (!motion.matches) frame = requestAnimationFrame(paint)
  }
  function restart() {
    cancelAnimationFrame(frame)
    paint()
  }
  paint()
  motion.addEventListener('change', restart)
  return () => {
    cancelAnimationFrame(frame)
    motion.removeEventListener('change', restart)
  }
}

export function FriendsParade() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const image = new Image()
    let stop: (() => void) | undefined
    image.onload = () => { stop = animate(ref.current!, image) }
    image.src = `${import.meta.env.BASE_URL}christmas-friends.png`
    return () => {
      image.onload = null
      stop?.()
    }
  }, [])
  return (
    <canvas
      ref={ref}
      className="friends-parade"
      width="1500"
      height="450"
      aria-hidden="true"
    />
  )
}
