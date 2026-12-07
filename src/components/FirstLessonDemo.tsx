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

const rounds = [
  {
    prompt: <>What does <span lang="es">pantorrilla</span> mean?</>,
    listen: <>Hear <span lang="es">pantorrilla</span></>,
    audio: '/audio/pantorrilla.mp3',
    choices: ['Knee', 'Calf', 'Ankle'],
    feedback: <><span lang="es">Pantorrilla</span> means calf.</>,
  },
  {
    prompt: <>What does <span lang="es">rodilla</span> mean?</>,
    listen: <>Hear <span lang="es">rodilla</span></>,
    audio: '/audio/rodilla.mp3',
    choices: ['Knee', 'Wrist', 'Shoulder'],
    feedback: <><span lang="es">Rodilla</span> means knee.</>,
  },
  {
    prompt: 'Which body part is the clinician asking about?',
    phrase: '¿Le duele el tobillo cuando camina?',
    listen: 'Hear the question',
    audio: '/audio/tobillo-al-caminar.mp3',
    choices: ['Hip', 'Elbow', 'Ankle'],
    feedback: <><span lang="es">Tobillo</span> means ankle.</>,
    translation: '“Does your ankle hurt when you walk?”',
  },
]

export default function FirstLessonDemo() {
  const [roundIndex, setRoundIndex] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const round = rounds[roundIndex]

  function focusHeading() {
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }))
  }

  async function hearPrompt() {
    const clip = audio.current
    if (!clip) return
    setAudioError(false)
    try {
      clip.currentTime = 0
      await clip.play()
    } catch {
      if (audio.current === clip) setAudioError(true)
    }
  }

  function nextRound() {
    audio.current?.pause()
    setAnswered(false)
    setAudioError(false)
    setRoundIndex(roundIndex + 1)
    focusHeading()
  }

  return (
    <section id="first-free-lesson" aria-label="Try an Orthopedics Spanish lesson"
      className="mx-auto mt-5 max-w-xl scroll-mt-24 rounded-2xl border border-amber-200/40 bg-[#081321]/95 p-5 text-left text-white shadow-xl sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
        <span className="text-amber-200">Orthopedics Spanish</span>
        <span id="demo-round" className="text-slate-300">Round {roundIndex + 1} of {rounds.length}</span>
      </div>
      <h2 ref={heading} tabIndex={-1} aria-describedby="demo-round" className="mt-1 font-serif text-2xl font-bold leading-tight">
        {answered ? round.feedback : round.prompt}
      </h2>
      {round.phrase && <p lang="es" className="mt-2 text-lg">{round.phrase}</p>}
      {answered && round.translation && <p className="mt-1 text-slate-300">{round.translation}</p>}
      <audio key={round.audio} ref={audio} src={round.audio} preload="none" />
      <button type="button" onClick={hearPrompt} className={control + ' mt-3 gap-2 border-transparent bg-[#C9A84C] text-slate-950 hover:bg-amber-200'}>
        <span aria-hidden="true">▶</span>{answered ? 'Hear it again' : round.listen}
      </button>
      {audioError && <p className="mt-2 text-sm" role="status">Audio couldn’t play. Tap to retry, or read the Spanish above.</p>}
      {!answered && (
        <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="Choose your answer">
          {round.choices.map(choice => (
            <button key={choice} type="button" className={control + ' px-2 hover:bg-white/10'} onClick={() => {
              setAnswered(true)
              focusHeading()
            }}>{choice}</button>
          ))}
        </div>
      )}
      {answered && (roundIndex + 1 === rounds.length ? <StarterPicker /> : (
        <div className="mt-4">
          <button type="button" onClick={nextRound} className={control + ' border-amber-300/60 text-amber-200 hover:bg-white/10'}>
            Next question →
          </button>
        </div>
      ))}
    </section>
  )
}
