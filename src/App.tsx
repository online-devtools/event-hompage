import { useState } from 'react'
import { SajuModal } from './components/SajuModal'
import { CoffeeDraw } from './components/CoffeeDraw'
import { FriendsParade } from './components/FriendsParade'
import './App.css'

export default function App() {
  const [playing, setPlaying] = useState(false)
  const [sajuOpen, setSajuOpen] = useState(false)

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
        <button type="button" aria-pressed={playing} onClick={() => setPlaying(!playing)}>
          {playing ? '🔇 BGM 끄기' : '🎵 BGM 켜기'}
        </button>
        <button type="button" onClick={() => setSajuOpen(true)}>
          🔮 2027 신년사주
        </button>
        <CoffeeDraw />
        {playing && (
          <iframe
            className="bgm-player"
            title="우사기 캐롤 징글벨 풀버전"
            src="https://www.youtube.com/embed/nM2z1t8t6Cc?autoplay=1&playsinline=1&loop=1&playlist=nM2z1t8t6Cc"
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        )}
      </div>
      <SajuModal open={sajuOpen} onClose={() => setSajuOpen(false)} />
    </main>
  )
}
