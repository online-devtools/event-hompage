import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ELEMENTS, calcSaju, pillarName, pillarNameKo, type Saju } from '../saju/calc'
import { readSaju, type Reading } from '../saju/reading'
import './SajuModal.css'

type Props = { open: boolean; onClose: () => void }

// 2027 정미년 new-year fortune. Inputs are only used in memory, never stored or logged.
export function SajuModal({ open, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [noTime, setNoTime] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ saju: Saju; reading: Reading } | null>(null)

  useEffect(() => {
    const d = dialog.current
    if (open && !d?.open) d?.showModal()
    if (!open && d?.open) d.close()
  }, [open])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    try {
      const saju = calcSaju(date, noTime ? '' : time)
      setResult({ saju, reading: readSaju(saju) })
      setError('')
    } catch (err) {
      setResult(null)
      setError((err as Error).message)
    }
  }

  const max = result ? Math.max(...result.saju.elements, 1) : 1
  const pillars = result
    ? ([['시', result.saju.hour], ['일', result.saju.day], ['월', result.saju.month], ['연', result.saju.year]] as const)
    : []

  return (
    <dialog ref={dialog} className="saju" onClose={onClose} aria-labelledby="saju-title">
      <button type="button" className="saju-close" onClick={onClose} aria-label="닫기">
        ✕
      </button>
      <h2 id="saju-title">🔮 2027 정미년 신년사주</h2>

      <form onSubmit={submit}>
        <label>
          생년월일 (양력)
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required min="1900-01-01" max="2100-12-31" />
        </label>
        <label>
          태어난 시간
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} disabled={noTime} />
        </label>
        <label className="saju-check">
          <input type="checkbox" checked={noTime} onChange={(e) => setNoTime(e.target.checked)} />
          시간 모름
        </label>
        <button type="submit">운세 보기</button>
      </form>
      {error && <p className="saju-error" role="alert">{error}</p>}

      {result && (
        <div className="saju-result">
          <section>
            <h3>사주 원국 · {result.saju.animal}띠</h3>
            <div className="saju-pillars">
              {pillars.map(([label, p]) => (
                <div key={label}>
                  <span>{label}주</span>
                  <strong>{p ? pillarName(p) : '?'}</strong>
                  <small>{p ? pillarNameKo(p) : '모름'}</small>
                </div>
              ))}
            </div>
            <ul className="saju-elements">
              {ELEMENTS.map((name, i) => (
                <li key={name}>
                  <span>{name}</span>
                  <i style={{ width: `${(result.saju.elements[i] / max) * 100}%` }} className={`el${i}`} />
                  <b>{result.saju.elements[i]}</b>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3>총운 · {result.reading.title}</h3>
            <p>{result.reading.total}</p>
          </section>
          <section>
            <h3>💰 재물운</h3>
            <p>{result.reading.money}</p>
          </section>
          <section>
            <h3>💼 직장·사업운</h3>
            <p>{result.reading.work}</p>
          </section>
          <section>
            <h3>💕 애정·인간관계운</h3>
            <p>{result.reading.love}</p>
          </section>
          <section>
            <h3>🍀 건강운</h3>
            <p>{result.reading.health}</p>
          </section>

          <section>
            <h3>📅 월별 흐름 · 좋은 달 {result.reading.bestMonths}</h3>
            <ol className="saju-months">
              {result.reading.months.map((m) => (
                <li key={m.month} title={m.note}>
                  <i style={{ height: `${m.score * 20}%` }} />
                  <span>{m.month}월</span>
                </li>
              ))}
            </ol>
            <ul className="saju-notes">
              {result.reading.months.map((m) => (
                <li key={m.month}>
                  <b>{m.month}월({m.branch})</b> {'★'.repeat(m.score)}{'☆'.repeat(5 - m.score)} {m.note}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3>⚠️ 주의할 점</h3>
            <ul>
              {result.reading.cautions.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>
          <section>
            <h3>✨ 행운 아이템</h3>
            <p>
              부족한 {ELEMENTS[result.reading.luck.element]} 기운을 채워 주세요. 색: {result.reading.luck.color} ·
              숫자: {result.reading.luck.number} · 방향: {result.reading.luck.direction}
            </p>
          </section>
          <p className="saju-note">재미로 보는 운세입니다. 절기는 근사값이라 절입일 전후 출생자는 하루 정도 차이가 날 수 있어요.</p>
        </div>
      )}
    </dialog>
  )
}
