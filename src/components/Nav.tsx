import { useState, useEffect, type MouseEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { APP_URL, FREE_PLACEMENT_URL } from '../constants'

const GOLD = '#C9A84C'
const SKY = '#60A5FA'

const MODULES = [
  { slug: 'medical',      label: 'Medical',      color: '#34d399' },
  { slug: 'construction', label: 'Construction',  color: '#fb923c' },
  { slug: 'missionary',   label: 'Missionary',    color: '#60a5fa' },
  { slug: 'sports',       label: 'Sports',        color: '#818cf8' },
  { slug: 'agriculture',  label: 'Agriculture',   color: '#facc15' },
  { slug: 'education',    label: 'Education',     color: '#c084fc' },
  { slug: 'hospitality',  label: 'Hospitality',   color: '#fb7185' },
  { slug: 'kids',         label: 'Kids',          color: '#f472b6' },
  { slug: 'fishing',      label: 'Fishing',       color: '#0ea5e9' },
  { slug: 'climbing',     label: 'Climbing',      color: '#a3e635' },
  { slug: 'hunting',      label: 'Hunting',       color: '#d97706' },
  { slug: 'business',     label: 'Business',      color: '#e2e8f0' },
]
const PRIMARY_MODULES = MODULES.slice(0, 3)
const MORE_MODULES = MODULES.slice(3)

export default function Nav() {
  const [hasBlog, setHasBlog] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/blog?mode=nav', { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (data?.hasArticles) setHasBlog(true) })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMenuOpen(false) }, [pathname])

  const active = scrolled || menuOpen

  const goToPricing = (event: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== '/') return
    event.preventDefault()
    window.history.pushState(null, '', '/#pricing')
    document.getElementById('pricing')?.scrollIntoView({ behavior: 'instant', block: 'start' })
    setMenuOpen(false)
  }

  return (
    <nav
      className="fixed top-0 inset-x-0 z-50 transition-all duration-300"
      style={{
        backgroundColor: active ? '#02040F' : 'rgba(2,4,15,0.94)',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        borderBottom: active ? '1px solid rgba(201,168,76,0.07)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3 sm:gap-6">

        {/* Brand and pricing */}
        <div className="flex items-center gap-4 shrink-0">
          <Link to="/" className="flex items-center gap-2 no-underline whitespace-nowrap">
            <img src="/brand/open-door-mark-gold.svg" alt="" width="20" height="17" className="shrink-0" />
            <span className="text-[16px] sm:text-[18px] font-semibold tracking-normal text-white">
              Language Threshold
            </span>
          </Link>
          <a
            href="/#pricing"
            onClick={goToPricing}
            className="hidden lg:inline-flex min-h-9 items-center rounded-full border border-[#C9A84C]/40 px-3 text-[16px] font-semibold tracking-normal text-[#DCC272] transition-colors hover:border-[#C9A84C] hover:text-white"
          >
            Pricing
          </a>
        </div>

        {/* Module links — desktop */}
        <div className="hidden lg:flex min-w-0 flex-1 items-center justify-center gap-4">
          {PRIMARY_MODULES.map(m => {
            const isActive = pathname === `/module/${m.slug}`
            return (
              <Link
                key={m.slug}
                to={`/module/${m.slug}`}
                className="shrink-0 whitespace-nowrap text-[16px] font-semibold tracking-normal transition-all duration-200"
                style={{ color: isActive ? m.color : '#E8ECF2' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = m.color }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = isActive ? m.color : '#E8ECF2' }}
              >
                {m.label}
              </Link>
            )
          })}
          <details key={pathname} className="relative shrink-0 group">
            <summary
              className="cursor-pointer list-none whitespace-nowrap text-[16px] font-semibold tracking-normal text-[#E8ECF2] transition-colors hover:text-white"
              aria-label="More learning categories"
            >
              More <span aria-hidden="true">▾</span>
            </summary>
            <div className="absolute left-1/2 top-full mt-4 grid w-72 -translate-x-1/2 grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#02040f] p-3 shadow-2xl">
              <a href={FREE_PLACEMENT_URL} className="col-span-2 flex min-h-11 items-center rounded-lg border border-[#C9A84C]/40 px-3 py-2 text-base font-semibold text-white hover:bg-white/10">Free Spanish placement test →</a>
              {MORE_MODULES.map(m => (
                <Link
                  key={m.slug}
                  to={`/module/${m.slug}`}
                  className="rounded-lg px-3 py-2 text-[16px] font-semibold tracking-normal transition-colors hover:bg-white/10"
                  style={{ color: pathname === `/module/${m.slug}` ? m.color : '#FFFFFF' }}
                >
                  {m.label}
                </Link>
              ))}
            </div>
          </details>
        </div>

        {/* Blog uses a full navigation to its server-rendered page. */}
        {hasBlog && <a href="/blog" className="hidden lg:block font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: GOLD }}>Blog</a>}

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to="/about"
            className="hidden xl:block text-[16px] font-semibold tracking-normal transition-colors"
            style={{ color: pathname === '/about' ? GOLD : '#E8ECF2' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#FFFFFF' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = pathname === '/about' ? GOLD : '#E8ECF2' }}
          >
            About
          </Link>
          <Link
            to="/founder"
            className="hidden xl:block text-[16px] font-semibold tracking-normal transition-colors"
            style={{ color: pathname === '/founder' ? GOLD : '#E8ECF2' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#FFFFFF' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = pathname === '/founder' ? GOLD : '#E8ECF2' }}
          >
            Founder
          </Link>
          <Link
            to="/support"
            className="hidden xl:block text-[16px] font-semibold tracking-normal transition-colors"
            style={{ color: pathname === '/support' ? GOLD : '#E8ECF2' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#FFFFFF' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = pathname === '/support' ? GOLD : '#E8ECF2' }}
          >
            Support
          </Link>
          <a
            href={pathname === '/' ? '#first-free-lesson' : APP_URL}
            onClick={() => setMenuOpen(false)}
            className="hidden min-[360px]:inline-flex rounded-full px-3 sm:px-4 py-2 text-[14px] sm:text-[16px] font-semibold tracking-normal text-black hover:opacity-90 transition-opacity"
            style={{ backgroundColor: GOLD }}
          >
            Start Free
          </a>

          {/* Mobile menu toggle */}
          <button
            className="lg:hidden flex flex-col justify-center items-center gap-1.5 w-8 h-9"
            onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <span style={{ width: 20, height: 2, background: '#F7F3EC', display: 'block', borderRadius: 2, transition: 'transform 0.2s', transform: menuOpen ? 'rotate(45deg) translate(2px,5px)' : 'none' }} />
            <span style={{ width: 20, height: 2, background: '#F7F3EC', display: 'block', borderRadius: 2, transition: 'opacity 0.2s', opacity: menuOpen ? 0 : 1 }} />
            <span style={{ width: 20, height: 2, background: '#F7F3EC', display: 'block', borderRadius: 2, transition: 'transform 0.2s', transform: menuOpen ? 'rotate(-45deg) translate(2px,-5px)' : 'none' }} />
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div
          className="lg:hidden px-6 pb-6 grid grid-cols-2 gap-2"
          style={{ borderTop: '1px solid rgba(201,168,76,0.08)' }}
        >
          <a href="/#pricing" onClick={goToPricing} className="col-span-2 flex min-h-11 items-center justify-center rounded-xl border border-[#C9A84C]/40 px-4 py-3 text-sm font-semibold text-[#DCC272]">
            See pricing
          </a>
          {hasBlog && <a href="/blog" className="rounded-xl border border-white/10 px-4 py-3 text-sm" style={{ color: GOLD }}>Blog</a>}
          <a href={FREE_PLACEMENT_URL} className="col-span-2 flex min-h-11 items-center rounded-xl border border-[#C9A84C]/40 px-4 py-3 text-base font-semibold text-white">Free Spanish placement test →</a>
          {MODULES.map(m => (
            <Link
              key={m.slug}
              to={`/module/${m.slug}`}
              className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-[16px] font-semibold tracking-normal transition-colors"
              style={{ color: '#E8ECF2' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = m.color }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#E8ECF2' }}
            >
              {m.label}
            </Link>
          ))}
          <Link to="/why-learn-with-us/" className="flex min-h-11 items-center rounded-xl border border-white/10 px-4 py-3 text-sm text-white">Why learn with us</Link>
          <Link
            to="/about"
            className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-[16px] font-semibold tracking-normal transition-colors"
            style={{ color: '#E8ECF2' }}
          >
            About
          </Link>
          <Link
            to="/founder"
            className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-[16px] font-semibold tracking-normal transition-colors"
            style={{ color: '#E8ECF2' }}
          >
            Founder
          </Link>
          <Link
            to="/support"
            className="flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-[16px] font-semibold tracking-normal transition-colors"
            style={{ color: '#E8ECF2' }}
          >
            Support &amp; FAQs
          </Link>
          <Link
            to="/missionary-portal"
            className="col-span-2 flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-[16px] font-semibold tracking-normal transition-colors"
            style={{ borderColor: `${SKY}35`, color: SKY, backgroundColor: 'rgba(96,165,250,0.05)' }}
          >
            🕊️ Missionary Log In — Save Progress
          </Link>
          <a
            href={pathname === '/' ? '#first-free-lesson' : APP_URL}
            onClick={() => setMenuOpen(false)}
            className="col-span-2 mt-1 text-center rounded-full py-3 text-[16px] font-semibold tracking-normal text-black"
            style={{ backgroundColor: GOLD }}
          >
            Start Learning Free →
          </a>
        </div>
      )}
    </nav>
  )
}
