import { useRef, useState } from 'react'
import './CoffeeDraw.css'

type Result = { played: boolean; winner?: boolean; code?: string }

export function CoffeeDraw() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [result, setResult] = useState<Result>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copyLabel, setCopyLabel] = useState('당첨 코드 복사')

  async function request(draw: boolean) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/coffee', {
        method: draw ? 'POST' : 'GET',
        headers: { 'X-Coffee-Draw': '1' },
        cache: 'no-store',
      })
      if (response.status === 403) {
        setError('참여 기록을 확인할 수 없어요. 운영자에게 문의해 주세요.')
        return
      }
      if (!response.ok) throw new Error()
      const data: Result = await response.json()
      if (typeof data.played !== 'boolean' || (draw && !data.played)) throw new Error()
      setResult(data)
    } catch {
      setError('지금은 추첨을 이용할 수 없어요. 잠시 후 다시 확인해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="coffee-button"
        onClick={() => {
          dialog.current?.showModal()
          if (!result?.played) void request(false)
        }}
      >
        ☕ {result?.played ? '뽑기 결과' : '아메리카노 뽑기'}
      </button>
      <dialog ref={dialog} className="coffee" aria-labelledby="coffee-title">
        <form method="dialog"><button aria-label="닫기">✕</button></form>
        <h2 id="coffee-title">☕ 아메리카노 뽑기</h2>
        <p>당첨 확률 0.1% · 이벤트 기간 중 1회</p>
        <div aria-live="polite">
          {error ? <p>{error}</p> : busy ? <p>결과를 확인하고 있어요…</p>
            : result?.played ? (
              result.winner && result.code ? (
                <>
                  <strong>아메리카노에 당첨됐어요!</strong>
                  <p>당첨 코드를 복사해 운영자에게 전달해 주세요.</p>
                  <code>{result.code}</code>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(result.code!)
                        setCopyLabel('복사 완료')
                      } catch {
                        setCopyLabel('위 코드를 직접 선택해 복사해 주세요')
                      }
                    }}
                  >
                    {copyLabel}
                  </button>
                </>
              ) : <strong>아쉽지만 이번에는 꽝이에요.</strong>
            ) : (
              <button type="button" disabled={!result} onClick={() => request(true)}>
                한 번 뽑기
              </button>
            )}
        </div>
        <small>같은 공인 IP를 쓰는 분들은 결과를 공유해요. 이 브라우저에는 참여 확인용 쿠키가 저장됩니다.</small>
      </dialog>
    </>
  )
}
