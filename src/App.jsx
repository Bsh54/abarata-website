import { useEffect, useLayoutEffect, useRef, useState, forwardRef } from 'react'
import { motion } from 'framer-motion'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EASE, WA, Wasvg, Reveal, SplitHead } from './ui.jsx'

gsap.registerPlugin(ScrollTrigger)

let lenis = null

export default function App() {
  const [ready, setReady] = useState(false)
  const [dark, setDark] = useState(false)

  /* ---- Lenis smooth scroll + GSAP sync ---- */
  useEffect(() => {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenis = null
    }
  }, [])

  /* ---- Entrance timing (no preloader) ---- */
  useEffect(() => {
    const t = setTimeout(() => {
      setReady(true)
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }, 150)
    return () => clearTimeout(t)
  }, [])

  /* ---- Scroll-driven UI state (progress, dark sections, chapter, nav) ---- */
  const navRef = useRef(null)
  useEffect(() => {
    const sections = [...document.querySelectorAll('[data-chapter]')]
    const onScroll = () => {
      const y = window.scrollY
      if (navRef.current) {
        navRef.current.classList.toggle('solid', y > 60)
        navRef.current.classList.toggle('hide', y > navRef.current._last && y > 500)
        navRef.current._last = y
      }
      // pick the section under the middle of the viewport (works with tall + pinned sections)
      const mid = window.innerHeight * 0.5
      let cur = sections[0]
      for (const s of sections) {
        if (s.getBoundingClientRect().top <= mid) cur = s
      }
      if (cur) setDark(cur.dataset.dark === '1')
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  /* ---- GSAP cinematic scenes ---- */
  const scope = useRef(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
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

/* ========================= HERO · full-screen video, centered copy ========================= */
function Hero({ ready }) {
  return (
    <section className="hero" id="top" data-chapter="The hatch" data-no="01" data-dark="1">
      <video
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="./img/hero/hatch-poster.jpg"
      >
        <source src="./img/hero/baby-chick-hatching.webm" type="video/webm" />
        <source src="./img/hero/baby-chick-hatching.mp4" type="video/mp4" />
      </video>
      <div className="hero-scrim" />

      <div className="hero-content">
        <SplitHead className="display" trigger="mount" delay={0.15}
          lines={[[{ t: 'Born' }, { t: 'to' }, { t: 'survive.', serif: true }]]} />
        <motion.p className="hero-lead"
          initial={{ opacity: 0, y: 22 }} animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}>
          Healthy, vaccinated, one-month-old birds, carried through the hardest
          first month, beside the farmer families of Teso.
        </motion.p>
        <motion.div className="h-cta"
          initial={{ opacity: 0, y: 22 }} animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: EASE, delay: 0.66 }}>
          <a className="btn btn-fill" href={WA} target="_blank" rel="noopener"><Wasvg /> Book on WhatsApp</a>
          <a className="btn btn-ghost" href="#survival"
            onClick={(e) => { e.preventDefault(); lenis && lenis.scrollTo('#survival') }}>See the proof →</a>
        </motion.div>
      </div>
    </section>
  )
}

/* ========================= SURVIVAL ========================= */
function Survival() {
  return (
    <section className="survival pad" id="survival" data-chapter="The hard month" data-no="02" data-dark="1">
      <span className="ring" />
      <div className="survival-in">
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
function PromiseIcon({ kind }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' }
  if (kind === 'shield') return (
    <svg viewBox="0 0 32 32" {...p}>
      <path d="M16 3.5 6 7.3v7.9c0 6.2 4.3 10.9 10 13.3 5.7-2.4 10-7.1 10-13.3V7.3L16 3.5Z" />
      <path d="m11.4 16.2 3.1 3.1 6.2-6.2" />
    </svg>
  )
  if (kind === 'link') return (
    <svg viewBox="0 0 32 32" {...p}>
      <path d="M13.2 18.8a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.2 1.2" />
      <path d="M18.8 13.2a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.2-1.2" />
    </svg>
  )
  return (
    <svg viewBox="0 0 32 32" {...p}>
      <path d="M4.5 24.5 12.7 16.3l4.8 4.8 10-10" />
      <path d="M20.5 11.1h7v7" />
    </svg>
  )
}

function Promises() {
  const cards = [
    { no: '01', ico: 'shield', h: 'Chicks that survive', p: 'We carry the hardest first month in warm, clean brooders and vaccinate every bird. Under 3% losses, against 20 to 40% at home.' },
    { no: '02', ico: 'link', h: 'Support that stays', p: 'Once the birds come home, we keep helping your group: feed, housing and keeping the flock healthy. We don’t disappear.', dark: true },
    { no: '03', ico: 'trend', h: 'A market that pays', p: 'When your birds reach full size, the GEMS SACCO buy-back turns your work into real, steady income.' },
  ]
  return (
    <section className="promises" id="promise" data-chapter="The promise" data-no="03" data-dark="0">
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
              <span className="ico"><PromiseIcon kind={c.ico} /></span>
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
    <section className="birds" id="birds" data-chapter="The birds" data-no="04" data-dark="1">
      <div className="birds-media"><img src="./img/farmer.webp" alt="Two healthy one-month-old chicks held by a Teso farmer" /></div>
      <div className="birds-scrim" />
      <div className="birds-copy">
        <Reveal><p className="mono eyebrow">Meet the birds</p></Reveal>
        <SplitHead className="display" lines={[[{ t: 'Layers' }, { t: 'or' }, { t: 'broilers?' }], [{ t: 'Both' }, { t: 'ready' }, { t: 'to' }, { t: 'thrive.', serif: true }]]} />
        <Reveal delay={0.1}><p>Local improved breeds, bred from hardy indigenous stock, built for the realities of Teso. One month old and vaccinated, ready to come home.</p></Reveal>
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
    <section className="order pad" id="order" data-chapter="Take a flock" data-no="05" data-dark="0">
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
            <p className="desc">A gentle first step for a household: one month old and vaccinated.</p>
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
            <p className="desc">Farmer groups, NGOs and programs: buy-back and training included.</p>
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
    <section className="founder pad" id="founder" data-chapter="The founder" data-no="06" data-dark="0">
      <Reveal className="founder-ph">
        <span className="r" />
        <img src="./img/jessica.jpg" alt="Aanyu Jessica Sheillah, founder of Abarata" />
      </Reveal>
      <div>
        <Reveal><p className="mono eyebrow">Every chick, in good hands</p></Reveal>
        <SplitHead className="display" lines={[[{ t: 'Built' }, { t: 'by' }, { t: 'someone' }], [{ t: 'who' }, { t: 'stays.', serif: true }]]} />
        <Reveal delay={0.1}><p className="lead">Abarata was founded by <b>Aanyu Jessica Sheillah</b>, a 2025 Mandela Washington Fellowship laureate and co-founder of GEMS Agribusiness SACCO. Our small team cares for every bird, every single day.</p></Reveal>
        <Reveal delay={0.2}><blockquote>“We don’t just sell chicks. We walk with the farmer until the flock pays.”</blockquote></Reveal>
      </div>
    </section>
  )
}

/* ========================= FINALE ========================= */
function Finale() {
  return (
    <section className="finale pad" data-chapter="Your turn" data-no="07" data-dark="0">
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
        <span>Copyright 2026 Abarata Agro Ventures Ltd. All rights reserved.</span>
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
