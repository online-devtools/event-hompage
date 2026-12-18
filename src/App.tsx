import { useEffect, useRef, useState } from 'react'
import './App.css'

// ponytail: hand-drawn ASCII, not a copy of any specific Instagram post
const TREE = String.raw`
               *
            ()   ()
            ||   ||
            ||   ||
          .-'-----'-.
         /   o   o   \
        (     \_/     )
         \    ' '    /
        .-'---------'-.
       /  @    &   %   \
      /  &   @    %   & \
     /____%________@_____\
    /  &    @    %    @   \
   /  @   %    @    &   %  \
  /__________________________\
              |   |
              |___|
`

const ORNAMENT: Record<string, string> = { '*': 'gold', '@': 'red', '&': 'blue', '%': 'yellow' }
const LINES = TREE.split('\n').slice(1, -1)

// Jingle Bells chorus (public domain, 1857) as [frequency Hz, beats].
// "Jingle bells" = 3 notes = ウー・ヤッ・ハー, which is why the manga fans hear it there.
const BEAT = 0.36
const [C, D, E, F, G] = [261.63, 293.66, 329.63, 349.23, 392]
const MELODY: [number, number][] = [
  [E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, 0.5], [E, 4],
  [F, 1], [F, 1], [F, 1.5], [F, 0.5], [F, 1], [E, 1], [E, 1], [E, 0.5], [E, 0.5],
  [E, 1], [D, 1], [D, 1], [E, 1], [D, 2], [G, 2],
]
const LOOP = MELODY.reduce((sum, [, beats]) => sum + beats, 0) * BEAT

export default function App() {
  const ctx = useRef<AudioContext>()
  const timer = useRef(0)
  const [playing, setPlaying] = useState(false)
  // tree is drawn top to bottom, one line at a time; reduced-motion users get it at once
  const [shown, setShown] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? LINES.length : 0,
  )
  useEffect(() => {
    if (shown >= LINES.length) return
    const id = setTimeout(() => setShown(shown + 1), 160)
    return () => clearTimeout(id)
  }, [shown])

  // ponytail: oscillator, not a recording; swap in an <audio> mp3 if a real one turns up
  const start = () => {
    const c = new AudioContext()
    ctx.current = c
    let next = c.currentTime + 0.1
    const pass = () => {
      let t = next
      for (const [freq, beats] of MELODY) {
        const osc = c.createOscillator()
        const gain = c.createGain()
        osc.type = 'triangle'
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.2, t)
        gain.gain.exponentialRampToValueAtTime(0.001, t + beats * BEAT)
        osc.connect(gain).connect(c.destination)
        osc.start(t)
        osc.stop(t + beats * BEAT)
        t += beats * BEAT
      }
      next += LOOP
      timer.current = window.setTimeout(pass, (next - c.currentTime - 1) * 1000)
    }
    pass()
    setPlaying(true)
  }
  const stop = () => {
    clearTimeout(timer.current)
    ctx.current?.close()
    setPlaying(false)
  }

  // browsers block audio until a click, so the first click anywhere starts it
  useEffect(() => {
    const first = (e: PointerEvent) => {
      if (!(e.target as Element).closest('button')) start()
    }
    window.addEventListener('pointerdown', first, { once: true })
    return () => {
      window.removeEventListener('pointerdown', first)
      stop()
    }
  }, [])

  return (
    <main className="page">
      <h1>Merry Christmas 2026</h1>
      <pre className="tree" aria-label="우사기 크리스마스 트리">
        {LINES.map((line, i) => (
          // hidden (not removed) so the layout doesn't jump while drawing
          <span key={i} style={{ visibility: i < shown ? 'visible' : 'hidden' }}>
            {line.split(/([*@&%])/).map((part, j) =>
              ORNAMENT[part] ? (
                <span
                  key={j}
                  className={`orn ${ORNAMENT[part]}`}
                  style={{ animationDelay: `${((i * 7 + j) * 0.37) % 2}s` }}
                >
                  {part}
                </span>
              ) : (
                part
              ),
            )}
            {'\n'}
          </span>
        ))}
      </pre>
      <p className={playing ? 'usagi on' : 'usagi'}>ウーヤッハー</p>
      <button type="button" onClick={playing ? stop : start}>
        {playing ? '🔇 BGM 끄기' : '🎵 BGM 켜기'}
      </button>
    </main>
  )
}
