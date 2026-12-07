import { useRef, useState } from 'react'
import { APP_URL } from '../constants'
import catalog from '../data/freeStarters.json'

const featured = [
  ['Orthopedics Spanish', 'foundation-orthopedics'],
  ['Construction Spanish', 'foundation-construction-foreman'],
  ['Spanish 101', 'foundation-spanish-basics'],
] as const

function firstLessonUrl(module: string, target: string, native: string) {
  const params = new URLSearchParams({ module, tab: 'core30', target, native, lesson: '1', way: 'see' })
  return APP_URL + '/?' + params
}

const control = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-white/30 px-4 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300'

function StarterPicker() {
  const [choice, setChoice] = useState('')
  return (
    <div className="mt-4 border-t border-white/20 pt-4">
      <h3 className="font-serif text-xl font-bold">Choose your first free lesson</h3>
      <p className="mt-1 text-sm text-slate-300">Use a free account to start Lesson 1.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {featured.map(([label, id]) => (
          <a key={id} href={firstLessonUrl(id, 'Spanish', 'English')} className={control + ' border-amber-300/60 text-amber-200 hover:bg-white/10'}>
            {label}
          </a>
        ))}
      </div>
      <details className="mt-2">
        <summary className="w-fit cursor-pointer py-3 text-sm font-semibold text-slate-200 underline underline-offset-4">See all free starter lessons</summary>
        <label htmlFor="starter-course" className="block text-sm font-semibold">Choose a course</label>
        <select id="starter-course" value={choice} onChange={event => setChoice(event.target.value)}
          className="my-2 block min-h-11 w-full rounded-lg border border-white/30 bg-slate-900 px-3 text-white">
          <option value="">Select a starter lesson</option>
          {catalog.map(({ target, native, courses }) => (
            <optgroup key={target + native} label={target + ' · taught in ' + native}>
              {Object.entries(courses).map(([id, title]) => (
                <option key={id} value={firstLessonUrl(id, target, native)}>{title} · {target}</option>
              ))}
            </optgroup>
          ))}
        </select>
        {choice && <a className={control + ' bg-amber-300 text-slate-950 hover:bg-amber-200'} href={choice}>Open Lesson 1 →</a>}
      </details>
    </div>
  )
}

export default function FirstLessonDemo() {
  const [answered, setAnswered] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)
  const feedback = useRef<HTMLHeadingElement>(null)

  async function hearWord() {
    if (!audio.current) return
    setAudioError(false)
    try {
      audio.current.currentTime = 0
      await audio.current.play()
    } catch {
      setAudioError(true)
    }
  }

  return (
    <section id="first-free-lesson" aria-label="Try an Orthopedics Spanish lesson"
      className="mx-auto mt-5 max-w-xl scroll-mt-24 rounded-2xl border border-amber-200/40 bg-[#081321]/95 p-5 text-left text-white shadow-xl sm:p-6">
      <p className="text-sm font-semibold text-amber-200">Orthopedics Spanish</p>
      <h2 ref={feedback} tabIndex={-1} className="mt-1 font-serif text-2xl font-bold leading-tight">
        {answered ? <><span lang="es">Pantorrilla</span> means calf.</> : <>What does <span lang="es">pantorrilla</span> mean?</>}
      </h2>
      <audio ref={audio} src="/audio/pantorrilla.mp3" preload="none" />
      <button type="button" onClick={hearWord} className={control + ' mt-3 gap-2 border-transparent bg-[#C9A84C] text-slate-950 hover:bg-amber-200'}>
        <span aria-hidden="true">▶</span>
        {answered ? 'Hear it again' : <>Hear <span lang="es">pantorrilla</span></>}
      </button>
      {audioError && <p className="mt-2 text-sm" role="status">Audio couldn’t play. Tap to retry, or continue with the word above.</p>}
      {answered ? <StarterPicker /> : (
        <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="Choose the meaning">
          {['Knee', 'Calf', 'Ankle'].map(meaning => (
            <button key={meaning} type="button" className={control + ' hover:bg-white/10'} onClick={() => {
              setAnswered(true)
              requestAnimationFrame(() => feedback.current?.focus({ preventScroll: true }))
            }}>{meaning}</button>
          ))}
        </div>
      )}
    </section>
  )
}
