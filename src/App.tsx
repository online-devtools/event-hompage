import { useEffect, useRef, useState } from 'react'
import { SajuModal } from './components/SajuModal'
import { CoffeeDraw } from './components/CoffeeDraw'
import { FriendsParade } from './components/FriendsParade'
import './App.css'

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
  const [sajuOpen, setSajuOpen] = useState(false)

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
    <main className="page" aria-label="Merry Christmas 2026">
      <div className="greeting">
      <picture>
        <source
          media="(prefers-reduced-motion: reduce)"
          srcSet={`${import.meta.env.BASE_URL}usagi-sleigh.png`}
        />
        <img
          src={`${import.meta.env.BASE_URL}usagi-sleigh.gif`}
          width="480"
          height="600"
          alt="폭죽이 터지는 서울 밤하늘을 산타 썰매가 지나가고 천천히 회전하는 우사기 트리 아래 선물이 쌓입니다. Merry Christmas and happy new year - 이규훈 -"
        />
      </picture>
      <FriendsParade />
      </div>
      <div className="controls">
        <button type="button" onClick={playing ? stop : start}>
          {playing ? '🔇 BGM 끄기' : '🎵 BGM 켜기'}
        </button>
        <button type="button" onClick={() => setSajuOpen(true)}>
          🔮 2027 신년사주
        </button>
        <CoffeeDraw />
      </div>
      <SajuModal open={sajuOpen} onClose={() => setSajuOpen(false)} />
    </main>
  )
}
