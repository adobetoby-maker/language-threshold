import { useState } from 'react'
import { APP_URL, displayFont, sansFont } from '../constants'
import { usePageMeta } from '../hooks/usePageMeta'
import { androidGuide, iosGuide, type InstallGuide } from '../data/installGuide'

const SUPPORT_EMAIL = 'support@languagethreshold.com'
const MEDIA = '/help/install'

const NATIVE_MEDIA = '/help/spanish-native'

const SPANISH_NATIVE_VIDEOS: { id: 'es' | 'en'; label: string }[] = [
  { id: 'es', label: 'Video en español (iPhone, 80 segundos)' },
  { id: 'en', label: 'Same video with English captions' },
]

const SPANISH_NATIVE_STEPS = [
  'Abre Lang Threshold en tu teléfono.',
  'Toca el menú (tres puntos, arriba a la derecha).',
  'Toca Language and account (idioma y cuenta).',
  'NATIVE es tu idioma. Tócalo y elige Spanish (español).',
  'LEARNING es el idioma que quieres aprender. Tócalo y elige English (inglés).',
  'Revisa que diga Learning: English y Native: Spanish. Toca la X para cerrar.',
  'Toca el nombre del curso, arriba, y desliza hacia abajo para buscar tu curso.',
  'Toca un nivel disponible, por ejemplo Core, y luego la lección 01.',
  'Verás las palabras en inglés con el español al lado. Toca Recall it para practicar.',
]

type Platform = 'ios' | 'android'

const PLATFORMS: { id: Platform; label: string; browser: string; guide: InstallGuide }[] = [
  { id: 'ios', label: 'iPhone', browser: 'Safari', guide: iosGuide },
  { id: 'android', label: 'Android', browser: 'Chrome', guide: androidGuide },
]

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Is there an app to download from the App Store or Google Play?',
    a: 'You do not need either store. Language Threshold installs from your web browser: you add it to your home screen, and from then on it opens like any other app.',
  },
  {
    q: 'I tapped the yellow "Install app" button and nothing installed.',
    a: 'On an iPhone, a website is not allowed to install itself with one tap. Use the Safari menu instead: Share, then View More, then Add to Home Screen. On Android, open the Chrome three-dot menu and tap Add to Home screen, then Install.',
  },
  {
    q: 'I do not see "Add to Home Screen" in the Share menu.',
    a: 'Tap View More in the Share menu and look further down the list. Make sure you opened the site in Safari on iPhone or Chrome on Android, not inside an email or text message preview.',
  },
  {
    q: 'It asks me to create an account. Should I?',
    a: 'No. If your company signed you up, your account already exists. Tap SIGN IN and use your work email. Please do not create a second account or a new team, because your lessons and progress are tied to the account your manager set up.',
  },
  {
    q: 'I installed it on my iPhone, but it says I am signed out.',
    a: 'That is expected the first time. An iPhone keeps the home-screen app separate from Safari, so you sign in once inside the installed app. After that it stays signed in.',
  },
  {
    q: 'I forgot my password.',
    a: 'On the sign-in screen tap FORGOT PASSWORD? and enter your work email. Open the newest email we send and use that link. Older reset emails stop working once a newer one is sent.',
  },
  {
    q: 'I signed in but I do not see my roofing course.',
    a: 'Tap the course name at the top of the screen, slide the category row to TRADES, scroll to Roofing Supervisor, and tap Foundation. The app remembers your choice next time.',
  },
  {
    q: 'Which level do I start with?',
    a: 'Start with Foundation (10 lessons). When you finish, tap the course name, then Your courses, and choose Core (30 job-site lessons). Master (20 advanced lessons) comes after Core.',
  },
  {
    q: 'How do I know I am in the right place?',
    a: 'You should end on a lesson screen with a Spanish sentence, a Listen button, and a Next button. That is your first lesson. If you see that, you are set up correctly.',
  },
]

function StepCard({ platform, index, text }: { platform: Platform; index: number; text: string }) {
  const n = String(index + 1).padStart(2, '0')
  return (
    <li
      className="flex gap-4 rounded-2xl p-4 sm:block"
      style={{ backgroundColor: '#15130F', border: '1px solid rgba(201,168,76,0.18)' }}
    >
      <img
        src={`${MEDIA}/${platform}-${n}.jpg`}
        alt={`Step ${index + 1}: ${text}`}
        width={540}
        height={960}
        loading="lazy"
        className="h-auto w-[46%] max-w-[220px] shrink-0 rounded-xl sm:w-full sm:max-w-none"
        style={{ border: '1px solid rgba(247,243,236,0.08)' }}
      />
      <p className="self-center text-base leading-snug sm:mt-4" style={{ ...sansFont, color: '#F7F3EC' }}>
        <span className="mr-2 font-bold" style={{ color: '#C9A84C' }}>
          {index + 1}.
        </span>
        {text}
      </p>
    </li>
  )
}

function Guide({ platform, browser, guide }: { platform: Platform; browser: string; guide: InstallGuide }) {
  return (
    <div>
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,300px)_1fr]">
        <video
          controls
          playsInline
          preload="none"
          poster={`${MEDIA}/${platform}-poster.jpg`}
          className="mx-auto w-full max-w-[300px] rounded-2xl"
          style={{ border: '1px solid rgba(201,168,76,0.35)', aspectRatio: '9 / 16', backgroundColor: '#090E18' }}
        >
          <source src={`${MEDIA}/${platform}-setup.mp4`} type="video/mp4" />
        </video>
        <div style={{ ...sansFont, color: '#D9D4CC' }}>
          <h3 className="mb-3 text-2xl font-bold" style={{ ...displayFont, color: '#F7F3EC' }}>
            Watch the two-minute walkthrough
          </h3>
          <p className="mb-4 text-lg leading-relaxed">
            The gold circle shows exactly where to tap. Use {browser} for the setup. Every step in the video is also
            written out below with a picture, so you can go at your own pace.
          </p>
          <p className="mb-6 text-lg leading-relaxed">
            You do not need the App Store or Google Play, and you sign in with the work email your manager registered.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={APP_URL}
              className="inline-flex min-h-12 items-center rounded-xl px-5 text-base font-bold"
              style={{ backgroundColor: '#C9A84C', color: '#0D0D0D' }}
            >
              Open app.languagethreshold.com
            </a>
            <a
              href={`${MEDIA}/${platform}-setup.mp4`}
              className="inline-flex min-h-12 items-center rounded-xl px-5 text-base font-semibold"
              style={{ border: '1px solid rgba(201,168,76,0.5)', color: '#C9A84C' }}
            >
              Open the video by itself
            </a>
          </div>
        </div>
      </div>

      {guide.sections.map((section, i) => {
        const end = guide.sections[i + 1]?.start ?? guide.steps.length
        return (
          <div key={section.title} className="mt-14">
            <h3 className="mb-6 text-2xl font-bold" style={{ ...displayFont, color: '#F7F3EC' }}>
              <span style={{ color: '#C9A84C' }}>Part {i + 1}.</span> {section.title}
            </h3>
            <ol className="grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
              {guide.steps.slice(section.start, end).map((text, j) => (
                <StepCard key={section.start + j} platform={platform} index={section.start + j} text={text} />
              ))}
            </ol>
          </div>
        )
      })}
    </div>
  )
}

export default function Support() {
  usePageMeta({
    title: 'Support & FAQs: Install the App on iPhone or Android',
    canonical: 'https://languagethreshold.com/support',
    description:
      'Step-by-step help for Language Threshold: add the app to your iPhone or Android home screen, sign in, and open your first lesson. Videos, pictures and FAQs.',
  })
  const [platform, setPlatform] = useState<Platform>(() =>
    typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent) ? 'android' : 'ios',
  )
  const active = PLATFORMS.find((p) => p.id === platform) ?? PLATFORMS[0]

  return (
    <div style={{ backgroundColor: '#0D0D0D' }}>
      <section className="px-6 pb-12 pt-40">
        <div className="mx-auto max-w-5xl">
          <p className="mb-6 text-xs uppercase" style={{ ...sansFont, color: '#C9A84C', letterSpacing: '0.15em' }}>
            Support &amp; FAQs
          </p>
          <h1 className="mb-6 text-4xl font-black leading-tight md:text-6xl" style={{ ...displayFont, color: '#F7F3EC' }}>
            Get the app on your phone and reach your first lesson
          </h1>
          <p className="max-w-2xl text-xl leading-relaxed" style={{ ...sansFont, color: '#A89F94' }}>
            Three things to do: add Language Threshold to your home screen, sign in with your work email, and open
            lesson 01. Pick your phone below and follow along.
          </p>
          <a
            href="#espanol"
            lang="es"
            className="mt-6 inline-flex min-h-12 items-center rounded-xl px-5 text-base font-semibold"
            style={{ ...sansFont, border: '1px solid rgba(201,168,76,0.5)', color: '#C9A84C' }}
          >
            ¿Hablas español? Aprende inglés →
          </a>
        </div>
      </section>

      <section id="install" className="scroll-mt-24 px-6 pb-20">
        <div className="mx-auto max-w-5xl">
          <div role="tablist" aria-label="Choose your phone" className="mb-10 inline-flex rounded-2xl p-1" style={{ backgroundColor: '#15130F', border: '1px solid rgba(201,168,76,0.25)' }}>
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={platform === p.id}
                onClick={() => setPlatform(p.id)}
                className="min-h-12 rounded-xl px-6 text-lg font-bold transition-colors active:scale-[0.98]"
                style={{
                  ...sansFont,
                  backgroundColor: platform === p.id ? '#C9A84C' : 'transparent',
                  color: platform === p.id ? '#0D0D0D' : '#D9D4CC',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Guide key={active.id} platform={active.id} browser={active.browser} guide={active.guide} />
        </div>
      </section>

      <section id="espanol" lang="es" className="scroll-mt-24 px-6 pb-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl" style={{ ...displayFont, color: '#F7F3EC' }}>
            ¿Hablas español y quieres aprender inglés?
          </h2>
          <p className="mb-10 max-w-2xl text-lg leading-relaxed" style={{ ...sansFont, color: '#D9D4CC' }}>
            Pon el español como tu idioma y el inglés como el idioma que quieres aprender. Toma un minuto. El círculo
            dorado te muestra dónde tocar.{' '}
            <span lang="en" style={{ color: '#A89F94' }}>
              Spanish speakers learning English: set Spanish as your own language in one minute.
            </span>
          </p>
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-[repeat(2,minmax(0,300px))]">
            {SPANISH_NATIVE_VIDEOS.map((v) => (
              <figure key={v.id} className="m-0">
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={`${NATIVE_MEDIA}/ios-${v.id}-poster.jpg`}
                  className="w-full max-w-[300px] rounded-2xl"
                  style={{ border: '1px solid rgba(201,168,76,0.35)', aspectRatio: '9 / 16', backgroundColor: '#090E18' }}
                >
                  <source src={`${NATIVE_MEDIA}/ios-spanish-native-${v.id}.mp4`} type="video/mp4" />
                </video>
                <figcaption className="mt-3 text-base font-semibold" lang={v.id} style={{ ...sansFont, color: '#F7F3EC' }}>
                  {v.label}
                </figcaption>
              </figure>
            ))}
          </div>
          <ol className="mt-10 max-w-2xl space-y-2 pl-6 text-lg leading-relaxed" style={{ ...sansFont, color: '#D9D4CC' }}>
            {SPANISH_NATIVE_STEPS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 px-6 pb-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-3xl font-bold md:text-4xl" style={{ ...displayFont, color: '#F7F3EC' }}>
            Common questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="rounded-2xl px-5 py-4" style={{ backgroundColor: '#15130F', border: '1px solid rgba(201,168,76,0.18)' }}>
                <summary className="cursor-pointer text-lg font-semibold" style={{ ...sansFont, color: '#F7F3EC' }}>
                  {f.q}
                </summary>
                <p className="mt-3 text-lg leading-relaxed" style={{ ...sansFont, color: '#D9D4CC' }}>
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 px-6 pb-24">
        <div className="mx-auto max-w-3xl rounded-2xl p-8" style={{ border: '1px solid rgba(201,168,76,0.35)', backgroundColor: '#15130F' }}>
          <h2 className="mb-3 text-2xl font-bold" style={{ ...displayFont, color: '#F7F3EC' }}>
            Still stuck?
          </h2>
          <p className="mb-5 text-lg leading-relaxed" style={{ ...sansFont, color: '#D9D4CC' }}>
            Email us and say which phone you have and which step you are on. A screenshot helps.
          </p>
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=Help%20setting%20up%20Language%20Threshold`}
            className="inline-flex min-h-12 items-center rounded-xl px-5 text-base font-bold"
            style={{ backgroundColor: '#C9A84C', color: '#0D0D0D' }}
          >
            {SUPPORT_EMAIL}
          </a>
        </div>
      </section>
    </div>
  )
}
