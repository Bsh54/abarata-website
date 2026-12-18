import { motion } from 'framer-motion'

export const EASE = [0.19, 1, 0.22, 1]
export const WA = 'https://wa.me/256761328957'

export function Wasvg() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1-.4-.1-.9-.3-1.6-.6-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8 0-1.3.7-2 .9-2.2a1 1 0 0 1 .7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.1.1.3 0 .5l-.4.5-.3.3c-.1.1-.3.3-.1.5.1.3.6 1 1.3 1.7.9.8 1.6 1 1.9 1.2.2.1.4.1.5-.1l.7-.8c.2-.2.3-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.1.1.6-.1 1.1Z" />
    </svg>
  )
}

/* fade / rise on scroll into view */
export function Reveal({ children, y = 42, delay = 0, className, as = 'div', amount = 0.3 }) {
  const M = motion[as] || motion.div
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </M>
  )
}

/* word-by-word headline reveal */
export function SplitHead({ lines, className, trigger = 'view', delay = 0 }) {
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08, delayChildren: delay } },
  }
  const word = {
    hidden: { y: '110%' },
    show: { y: 0, transition: { duration: 0.95, ease: EASE } },
  }
  const props =
    trigger === 'view'
      ? { whileInView: 'show', viewport: { once: true, amount: 0.4 } }
      : { animate: 'show' }
  return (
    <motion.h2 className={className} variants={container} initial="hidden" {...props}>
      {lines.map((ln, i) => (
        <span key={i} style={{ display: 'block', overflow: 'hidden' }}>
          {ln.map((w, j) => (
            <span key={j} className="word">
              <motion.span variants={word} style={{ display: 'inline-block' }}>
                {w.serif ? <span className="serif">{w.t}</span> : w.t}
                {'\u00A0'}
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </motion.h2>
  )
}
