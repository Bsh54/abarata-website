import { useEffect, useLayoutEffect, useRef, useState, forwardRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EASE, WA, Wasvg, Reveal, SplitHead } from './ui.jsx'

gsap.registerPlugin(ScrollTrigger)

let lenis = null

export default function App() {
  const [ready, setReady] = useState(false)
  const [dark, setDark] = useState(false)
  const [progress, setProgress] = useState(0)
  const [chapter, setChapter] = useState({ no: '01', name: 'The farm' })

  /* ---- Lenis smooth scroll + GSAP sync ---- */
  useEffect(() => {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    lenis.stop() // locked during preloader
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenis = null
    }
  }, [])

  /* ---- Preloader timing ---- */
  useEffect(() => {
    const t = setTimeout(() => {
      setReady(true)
      lenis && lenis.start()
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }, 2100)
    return () => clearTimeout(t)
  }, [])

  /* ---- Scroll-driven UI state (progress, dark sections, chapter, nav) ---- */
  const navRef = useRef(null)
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      const y = window.scrollY
      setProgress(h > 0 ? y / h : 0)
      if (navRef.current) {
        navRef.current.classList.toggle('solid', y > 60)
        navRef.current.classList.toggle('hide', y > navRef.current._last && y > 500)
        navRef.current._last = y
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    // dark-section + chapter observer
    const io = new IntersectionObserver(
      (ents) => {
        ents.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio > 0.5) {
            setDark(e.target.dataset.dark === '1')
            setChapter({ no: e.target.dataset.no, name: e.target.dataset.chapter })
          }
        })
      },
      { threshold: [0.5, 0.75] }
    )
    document.querySelectorAll('[data-chapter]').forEach((s) => io.observe(s))
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  /* ---- GSAP cinematic scenes ---- */
  const scope = useRef(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // HERO — hatching scenario (egg grows → cracks → chick → grows strong)
      const heroEl = document.querySelector('.hero')
      if (heroEl) {
        // gentle idle wobble while the egg is at rest
        gsap.to('.egg-body', { rotate: 2.4, duration: 2.6, ease: 'sine.inOut', repeat: -1, yoyo: true, transformOrigin: '50% 82%' })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 1 },
        })
        // phase 1 — intro out, egg grows, first caption in
        tl.to('.h-intro', { autoAlpha: 0, y: -20, duration: 0.5 }, 0.04)
        tl.to('.scroll-cue', { autoAlpha: 0, duration: 0.3 }, 0.04)
        tl.to('.hatch-in', { scale: 1.2, duration: 1.1, ease: 'power1.out' }, 0.02)
        tl.fromTo('.cap-1', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.16)
        // phase 2 — crack draws + shake
        tl.to('.egg-crack path', { strokeDashoffset: 0, duration: 1.0 }, 0.3)
        tl.to('.hatch-in', { keyframes: { rotate: [0, -3, 3, -2, 2, 0] }, duration: 0.9 }, 0.44)
        tl.to('.cap-1', { autoAlpha: 0, y: -18, duration: 0.4 }, 0.52)
        // phase 3 — hatch: shell breaks, chick rises
        tl.set('.shell-bit', { autoAlpha: 1 }, 0.56)
        tl.to('.egg-body', { autoAlpha: 0, scale: 0.9, duration: 0.4 }, 0.58)
        tl.to('.egg-crack', { autoAlpha: 0, duration: 0.2 }, 0.58)
        tl.to('.shell-bit', {
          x: (i) => [-130, 140, -95, 115][i], y: (i) => [50, 70, 100, 130][i],
          rotate: (i) => [-90, 80, -55, 120][i], autoAlpha: 0, duration: 0.8, ease: 'power2.out',
        }, 0.58)
        tl.fromTo('.chick', { autoAlpha: 0, scale: 0.2, y: 46 }, { autoAlpha: 1, scale: 0.7, y: 16, duration: 0.5, ease: 'back.out(1.6)' }, 0.6)
        tl.fromTo('.glow', { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.6 }, 0.66)
        tl.fromTo('.cap-2', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.64)
        // phase 4 — grows strong, healthy
        tl.to('.chick', { scale: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.76)
        tl.to('.cap-2', { autoAlpha: 0, y: -18, duration: 0.3 }, 0.78)
        tl.fromTo('.cap-3', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.45 }, 0.82)
        tl.to('.glow', { scale: 1.12, duration: 0.6, ease: 'sine.inOut' }, 0.84)
      }

      // SURVIVAL counters + meter
      gsap.utils.toArray('.count').forEach((el) => {
        const to = parseFloat(el.dataset.to)
        const obj = { v: 0 }
        ScrollTrigger.create({
          trigger: el,
          start: 'top 85%',
          once: true,
          onEnter: () =>
            gsap.to(obj, {
              v: to,
              duration: 1.7,
              ease: 'power2.out',
              onUpdate: () => (el.textContent = Math.round(obj.v)),
            }),
        })
      })
      gsap.fromTo(
        '.meter i',
        { scaleX: 0 },
        { scaleX: 0.08, duration: 1.7, ease: 'power2.out',
          scrollTrigger: { trigger: '.meter', start: 'top 85%', once: true } }
      )

      // PROMISES horizontal pin
      const track = document.querySelector('.htrack')
      if (track) {
        const dist = () => track.scrollWidth - window.innerWidth + window.innerWidth * 0.1
        gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.hpin',
            start: 'top top',
            end: () => '+=' + dist(),
            scrub: 1,
            pin: true,
            invalidateOnRefresh: true,
          },
        })
      }

      // BIRDS parallax
      gsap.fromTo(
        '.birds-media',
        { yPercent: -8 },
        { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.birds', start: 'top bottom', end: 'bottom top', scrub: true } }
      )
    }, scope)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={scope}>
      <div className="grain" />
      <Preloader show={!ready} />
      <Cursor dark={dark} />
      <Progress value={progress} dark={dark} />
      <Chapter chapter={chapter} dark={dark} />
      <Nav ref={navRef} dark={dark} />

      <main>
        <Hero ready={ready} />
        <Survival />
        <Promises />
        <Birds />
        <Marquee />
        <Order />
        <Founder />
        <Finale />
      </main>

      <Footer />
      <WaFloat />
    </div>
  )
}

/* ========================= PRELOADER ========================= */
function Preloader({ show }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    let p = 0
    const id = setInterval(() => {
      p = Math.min(100, p + Math.random() * 16)
      setN(Math.round(p))
      if (p >= 100) clearInterval(id)
    }, 110)
    return () => clearInterval(id)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="pre"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <div className="pre-word">
            <span className="pre-egg" />
            <b>abarata</b>
          </div>
          <div className="pre-num">{n}</div>
          <div className="pre-bar">
            <motion.i animate={{ scaleX: n / 100 }} transition={{ ease: 'linear' }} style={{ width: '100%' }} />
          </div>
          <div className="mono" style={{ color: 'rgba(251,244,232,.5)' }}>From a chick to a living</div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ========================= CURSOR ========================= */
function Cursor({ dark }) {
  const ref = useRef(null)
  const lbl = useRef(null)
  useEffect(() => {
    if (window.matchMedia('(hover:none)').matches) return
    const el = ref.current
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y
    const move = (e) => { tx = e.clientX; ty = e.clientY }
    window.addEventListener('mousemove', move)
    let raf
    const loop = () => {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`
      raf = requestAnimationFrame(loop)
    }
    loop()
    const over = (e) => {
      const t = e.target.closest('[data-cursor],a,button')
      if (t) { el.classList.add('hover'); if (lbl.current) lbl.current.textContent = t.getAttribute('data-cursor') || '' }
    }
    const out = (e) => {
      const t = e.target.closest('[data-cursor],a,button')
      if (t) { el.classList.remove('hover'); if (lbl.current) lbl.current.textContent = '' }
    }
    document.addEventListener('mouseover', over)
    document.addEventListener('mouseout', out)
    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseover', over)
      document.removeEventListener('mouseout', out)
      cancelAnimationFrame(raf)
    }
  }, [])
  return <div ref={ref} className={'cursor' + (dark ? ' dark' : '')}><b ref={lbl} /></div>
}

/* ========================= PROGRESS RING ========================= */
function Progress({ value, dark }) {
  const C = 2 * Math.PI * 24
  return (
    <div className={'prog' + (dark ? ' on-dark' : '')}>
      <svg width="54" height="54" viewBox="0 0 54 54">
        <circle className="track" cx="27" cy="27" r="24" />
        <circle className="bar" cx="27" cy="27" r="24" strokeDasharray={C} strokeDashoffset={C * (1 - value)} />
      </svg>
      <div className="prog-lbl">{Math.round(value * 100)}</div>
    </div>
  )
}

/* ========================= CHAPTER ========================= */
function Chapter({ chapter, dark }) {
  return (
    <div className={'chap' + (dark ? ' on-dark' : '')}>
      <em>{chapter.no}</em>
      <span>{chapter.name}</span>
    </div>
  )
}

/* ========================= NAV ========================= */
const Nav = forwardRef(function Nav({ dark }, ref) {
  const go = (e, id) => {
    e.preventDefault()
    const el = document.querySelector(id)
    if (el && lenis) lenis.scrollTo(el)
    else if (el) el.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <header ref={ref} className={'nav' + (dark ? ' on-dark' : '')}>
      <a className="logo" href="#top" data-cursor="Top" onClick={(e) => { e.preventDefault(); lenis && lenis.scrollTo(0) }}>
        <i /> abarata
      </a>
      <nav className="nav-mid">
        <a href="#promise" onClick={(e) => go(e, '#promise')}>Promise</a>
        <a href="#survival" onClick={(e) => go(e, '#survival')}>Survival</a>
        <a href="#birds" onClick={(e) => go(e, '#birds')}>The birds</a>
        <a href="#order" onClick={(e) => go(e, '#order')}>Order</a>
        <a href="#founder" onClick={(e) => go(e, '#founder')}>Founder</a>
      </nav>
      <a className="btn btn-dark" href={WA} target="_blank" rel="noopener" data-cursor="Chat"><Wasvg /> Book now</a>
    </header>
  )
})

/* ========================= CHICK (svg) ========================= */
function Chick() {
  return (
    <svg className="chick" viewBox="0 0 200 224" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="cg" cx="40%" cy="30%" r="78%">
          <stop offset="0" stopColor="#FFEFB8" />
          <stop offset="52%" stopColor="#FFD35C" />
          <stop offset="100%" stopColor="#F7A42A" />
        </radialGradient>
      </defs>
      {/* feet */}
      <g stroke="#EE7D1C" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M84 196 V210 M84 210 l-11 9 M84 210 V222 M84 210 l11 9" />
        <path d="M116 196 V210 M116 210 l-11 9 M116 210 V222 M116 210 l11 9" />
      </g>
      {/* body */}
      <ellipse cx="100" cy="142" rx="60" ry="56" fill="url(#cg)" />
      {/* wing */}
      <path d="M150 140 q20 10 8 36 q-18 8 -28 -10 z" fill="#F7AE38" />
      {/* head */}
      <circle cx="100" cy="78" r="47" fill="url(#cg)" />
      {/* tuft */}
      <g stroke="#F7A42A" strokeWidth="6.5" strokeLinecap="round">
        <path d="M100 34 V18" /><path d="M85 39 l-9 -13" /><path d="M115 39 l9 -13" />
      </g>
      {/* cheeks */}
      <circle cx="70" cy="90" r="8" fill="#FF8FA3" opacity=".45" />
      <circle cx="130" cy="90" r="8" fill="#FF8FA3" opacity=".45" />
      {/* eyes */}
      <circle cx="83" cy="74" r="8" fill="#2A1A0D" />
      <circle cx="117" cy="74" r="8" fill="#2A1A0D" />
      <circle cx="85.6" cy="71" r="2.6" fill="#fff" />
      <circle cx="119.6" cy="71" r="2.6" fill="#fff" />
      {/* beak */}
      <path d="M89 88 L111 88 L100 99 Z" fill="#EE7D1C" />
      <path d="M92 99 L108 99 L100 107 Z" fill="#D2660F" />
    </svg>
  )
}

/* ========================= HERO — hatching scenario ========================= */
function Hero({ ready }) {
  return (
    <section className="hero" id="top" data-chapter="The hatch" data-no="01" data-dark="0">
      <div className="hero-stage">
        {/* headline (dark, always legible) */}
        <div className="h-head">
          <motion.span className="mono eyebrow"
            initial={{ opacity: 0, y: 16 }} animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}>
            Abarata Agro Ventures — Teso, Uganda
          </motion.span>
          <SplitHead className="display" trigger="mount" delay={0.25}
            lines={[[{ t: 'Born' }, { t: 'to' }], [{ t: 'survive.', serif: true }]]} />
        </div>

        {/* the hatching stage */}
        <div className="hatch">
          <div className="hatch-in">
            <span className="glow" />
            <span className="egg-body" />
            <svg className="egg-crack" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength="1" d="M0.52 0.1 L0.43 0.26 L0.57 0.37 L0.45 0.5 L0.58 0.62 L0.46 0.74 L0.55 0.88" />
            </svg>
            <span className="shell-bit b1" />
            <span className="shell-bit b2" />
            <span className="shell-bit b3" />
            <span className="shell-bit b4" />
            <Chick />
          </div>
        </div>

        {/* intro pitch — phase 0 */}
        <motion.div className="h-intro"
          initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: EASE, delay: 0.6 }}>
          <p>Healthy, vaccinated, one-month-old birds — carried through the hardest first month, beside the farmer families of Teso.</p>
          <div className="h-cta">
            <a className="btn btn-fill" href={WA} target="_blank" rel="noopener" data-cursor="Chat"><Wasvg /> Book on WhatsApp</a>
            <a className="btn btn-line" href="#survival" data-cursor="Look"
              onClick={(e) => { e.preventDefault(); lenis && lenis.scrollTo('#survival') }}>See the proof →</a>
          </div>
        </motion.div>

        {/* captions during the hatch — dark ink, never on the egg */}
        <div className="h-caps">
          <div className="h-cap cap-1"><h2 className="display">It starts as <span className="serif">one egg.</span></h2><p>Small, fragile — and full of promise.</p></div>
          <div className="h-cap cap-2"><h2 className="display">A crack… <span className="serif">new life.</span></h2><p>After the hardest month, it hatches — warm, clean, protected.</p></div>
          <div className="h-cap cap-3"><h2 className="display">And it grows <span className="serif">strong.</span></h2><p>No disease, from the very first day all the way to market.</p></div>
        </div>

        <div className="scroll-cue"><span className="mono">Scroll</span><i /></div>
      </div>
    </section>
  )
}

/* ========================= SURVIVAL ========================= */
function Survival() {
  return (
    <section className="survival pad" id="survival" data-chapter="The hard month" data-no="03" data-dark="1">
      <span className="ring" />
      <div className="survival-in">
        <Reveal><p className="mono eyebrow" style={{ color: 'var(--yolk)' }}>Why the first month decides everything</p></Reveal>
        <SplitHead className="display" lines={[[{ t: 'The' }, { t: 'first' }, { t: 'month' }], [{ t: 'is' }, { t: 'the' }, { t: 'hardest.', serif: true }]]} />
        <Reveal delay={0.1}><p className="lead">Cold nights, crowding and disease can take up to a third of young chicks at home. In our brooders, they stay warm, clean and protected.</p></Reveal>
        <div className="duel">
          <div className="st loss">
            <span className="mono tag">Lost at home</span>
            <span className="num"><i className="count" data-to="40">0</i>%</span>
            <span className="sub">of chicks in the first month</span>
          </div>
          <span className="vs">vs</span>
          <div className="st win">
            <span className="mono tag">Lost with Abarata</span>
            <span className="num">&lt;<i className="count" data-to="3">0</i>%</span>
            <span className="sub">in warm, clean brooders</span>
          </div>
        </div>
        <div className="meter"><i /></div>
      </div>
    </section>
  )
}

/* ========================= PROMISES (horizontal) ========================= */
function Promises() {
  const cards = [
    { no: '01', ico: '🛡️', h: 'Chicks that survive', p: 'We carry the hardest first month in warm, clean brooders and vaccinate every bird. Under 3% losses — against 20–40% at home.' },
    { no: '02', ico: '🤝', h: 'Support that stays', p: 'Once the birds come home, we keep helping your group: feed, housing and keeping the flock healthy. We don’t disappear.', dark: true },
    { no: '03', ico: '📈', h: 'A market that pays', p: 'When your birds reach full size, the GEMS SACCO buy-back turns your work into real, steady income.' },
  ]
  return (
    <section className="promises" id="promise" data-chapter="The promise" data-no="04" data-dark="0">
      <div className="promises-head">
        <SplitHead className="display" lines={[[{ t: 'Three' }, { t: 'things' }, { t: 'you' }], [{ t: 'can' }, { t: 'count', serif: true }, { t: 'on.', serif: true }]]} />
        <Reveal delay={0.1}><p>Most chicks are lost in the very first month. That is the month we carry for you.</p></Reveal>
      </div>
      <div className="hpin">
        <div className="htrack">
          {cards.map((c) => (
            <article key={c.no} className={'pcard' + (c.dark ? ' dark' : '')} data-cursor={c.no}>
              <span className="edge" />
              <span className="no">{c.no}</span>
              <span className="ico">{c.ico}</span>
              <h3>{c.h}</h3>
              <p>{c.p}</p>
            </article>
          ))}
          <article className="pcard" style={{ background: 'var(--ember)', color: '#fff', justifyContent: 'center' }}>
            <h3 style={{ fontSize: '2.6rem' }}>Ready when<br />you are.</h3>
            <a className="btn btn-cream" href={WA} target="_blank" rel="noopener" data-cursor="Chat" style={{ marginTop: 20, alignSelf: 'flex-start' }}><Wasvg /> Book now</a>
          </article>
        </div>
      </div>
    </section>
  )
}

/* ========================= BIRDS ========================= */
function Birds() {
  return (
    <section className="birds" id="birds" data-chapter="The birds" data-no="05" data-dark="1">
      <div className="birds-media"><img src="./img/farmer.webp" alt="Two healthy one-month-old chicks held by a Teso farmer" /></div>
      <div className="birds-scrim" />
      <div className="birds-copy">
        <Reveal><p className="mono eyebrow">Meet the birds</p></Reveal>
        <SplitHead className="display" lines={[[{ t: 'Layers' }, { t: 'or' }, { t: 'broilers?' }], [{ t: 'Both' }, { t: 'ready' }, { t: 'to' }, { t: 'thrive.', serif: true }]]} />
        <Reveal delay={0.1}><p>Local improved breeds, bred from hardy indigenous stock — built for the realities of Teso. One month old and vaccinated, ready to come home.</p></Reveal>
        <Reveal delay={0.2}>
          <div className="birds-tags">
            <span>Vaccinated</span><span>One month old</span><span>Local improved</span><span>Warm &amp; clean</span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ========================= MARQUEE ========================= */
function Marquee() {
  const items = ['Vaccinated', 'One month old', 'Local improved', 'Warm & clean', 'A market that pays']
  const row = [...items, ...items]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="track">
        {row.map((t, i) => (
          <span key={i}>{t} <span className="serif">·</span></span>
        ))}
      </div>
    </div>
  )
}

/* ========================= ORDER ========================= */
function Order() {
  return (
    <section className="order pad" id="order" data-chapter="Take a flock" data-no="06" data-dark="0">
      <div className="center">
        <div className="order-head">
          <SplitHead className="display" lines={[[{ t: 'Take' }, { t: 'ten.' }, { t: 'Or' }, { t: 'a', serif: true }, { t: 'hundred.', serif: true }]]} />
          <Reveal delay={0.1}><p>Tell us the breed, the number of birds, and the month you need them. We answer on WhatsApp.</p></Reveal>
        </div>
        <div className="pg">
          <Reveal className="oc" y={50}>
            <span className="mono tag">A starter flock</span>
            <h3>10 birds</h3>
            <p className="price"><small>from</small>100,000 <b>UGX</b></p>
            <p className="desc">A gentle first step for a household — one month old and vaccinated.</p>
            <a className="btn btn-line block" href={WA} target="_blank" rel="noopener" data-cursor="Chat">Reserve →</a>
          </Reveal>
          <Reveal className="oc feat" y={50} delay={0.08}>
            <span className="mono tag">Most chosen</span>
            <h3>A full brood</h3>
            <p className="price"><small>from</small>10,000 <b>UGX / bird</b></p>
            <p className="desc">Scale to your group’s size. Layers or broilers, with support that stays after delivery.</p>
            <a className="btn btn-fill block" href={WA} target="_blank" rel="noopener" data-cursor="Chat"><Wasvg /> Book now →</a>
          </Reveal>
          <Reveal className="oc" y={50} delay={0.16}>
            <span className="mono tag">For groups</span>
            <h3>A cooperative</h3>
            <p className="price">Let’s <b>talk</b></p>
            <p className="desc">Farmer groups, NGOs and programs — buy-back and training included.</p>
            <a className="btn btn-line block" href={WA} target="_blank" rel="noopener" data-cursor="Chat">Reserve →</a>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <div className="pay">
            <b>Ways to pay</b>
            <span>Cash</span><i>·</i><span>Deposit</span><i>·</i><span>GEMS SACCO loan</span><i>·</i><span>NGO / program</span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ========================= FOUNDER ========================= */
function Founder() {
  return (
    <section className="founder pad" id="founder" data-chapter="The founder" data-no="07" data-dark="0">
      <Reveal className="founder-ph">
        <span className="r" />
        <img src="./img/jessica.jpg" alt="Aanyu Jessica Sheillah, founder of Abarata" />
      </Reveal>
      <div>
        <Reveal><p className="mono eyebrow">Every chick, in good hands</p></Reveal>
        <SplitHead className="display" lines={[[{ t: 'Built' }, { t: 'by' }, { t: 'someone' }], [{ t: 'who' }, { t: 'stays.', serif: true }]]} />
        <Reveal delay={0.1}><p className="lead">Abarata was founded by <b>Aanyu Jessica Sheillah</b> — a 2025 Mandela Washington Fellowship laureate and co-founder of GEMS Agribusiness SACCO. Our small team cares for every bird, every single day.</p></Reveal>
        <Reveal delay={0.2}><blockquote>“We don’t just sell chicks. We walk with the farmer until the flock pays.”</blockquote></Reveal>
      </div>
    </section>
  )
}

/* ========================= FINALE ========================= */
function Finale() {
  return (
    <section className="finale pad" data-chapter="Your turn" data-no="08" data-dark="0">
      <span className="ring a" />
      <span className="ring b" />
      <div className="in">
        <Reveal><p className="mono eyebrow">From a chick to a living</p></Reveal>
        <SplitHead className="display" lines={[[{ t: 'Ready' }, { t: 'for' }, { t: 'chicks' }], [{ t: 'that' }, { t: 'survive?', serif: true }]]} />
        <Reveal delay={0.1}><p>Send us the breed, the number of birds and your month. We’ll reply on WhatsApp.</p></Reveal>
        <Reveal delay={0.2}><a className="btn btn-cream lg" href={WA} target="_blank" rel="noopener" data-cursor="Chat"><Wasvg /> Book on WhatsApp</a></Reveal>
      </div>
    </section>
  )
}

/* ========================= FOOTER ========================= */
function Footer() {
  return (
    <footer className="footer">
      <div className="f-top">
        <div className="f-brand">
          <h3>abarata<i /></h3>
          <p>Turning a one-month-old chick into real income for the farmer families of Teso, Uganda.</p>
        </div>
        <div className="f-cols">
          <div>
            <h4>Explore</h4>
            <a href="#promise">Promise</a>
            <a href="#survival">The hard month</a>
            <a href="#birds">The birds</a>
            <a href="#order">Order</a>
            <a href="#founder">Founder</a>
          </div>
          <div>
            <h4>Say hello</h4>
            <a href={WA} target="_blank" rel="noopener">WhatsApp 0761 328957</a>
            <a href="tel:+256761328957">Call 0761 328957</a>
            <a href="mailto:jessica.aanyu97@gmail.com">jessica.aanyu97@gmail.com</a>
          </div>
          <div>
            <h4>Find us</h4>
            <address>Tilling Gawa, Kobwin<br />Ngora District, Teso<br />Uganda</address>
          </div>
        </div>
      </div>
      <div className="f-bot">
        <span>© 2026 Abarata Agro Ventures Ltd. All rights reserved.</span>
        <button data-cursor="Top" onClick={() => lenis && lenis.scrollTo(0)}>Back to top ↑</button>
      </div>
    </footer>
  )
}

function WaFloat() {
  return (
    <a className="wa" href={WA} target="_blank" rel="noopener" data-cursor="Chat" aria-label="Chat on WhatsApp"><Wasvg /></a>
  )
}
