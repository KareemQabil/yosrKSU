import { motion, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useRef } from 'react'

/** وجه «يُسر» من الشعار: عيناه تتبعان المؤشر ويرمش، ويقفز عند الضغط عليه */
export function Yosr({ className, mood = 'happy', onBlue }: { className?: string; mood?: 'happy' | 'calm'; onBlue?: boolean }) {
  const ref = useRef<SVGSVGElement>(null)
  // الألوان من الشعار؛ تنعكس فوق الأسطح الزرقاء
  const face = onBlue ? '#ffffff' : '#0a7cb3'
  const line = onBlue ? '#0a6a99' : '#ffffff'
  const still = useReducedMotion()
  const x = useSpring(0, { stiffness: 180, damping: 18 })
  const y = useSpring(0, { stiffness: 180, damping: 18 })
  useEffect(() => {
    if (still) return
    const on = (e: PointerEvent) => {
      const b = ref.current?.getBoundingClientRect()
      if (!b) return
      const dx = e.clientX - (b.left + b.width / 2)
      const dy = e.clientY - (b.top + b.height / 2)
      const d = Math.hypot(dx, dy) || 1
      const pull = Math.min(26, d / 8)
      x.set((dx / d) * pull)
      y.set((dy / d) * pull)
    }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [still, x, y])
  return (
    <motion.svg
      ref={ref}
      viewBox="0 0 512 512"
      aria-hidden
      className={className}
      whileHover={{ rotate: -6 }}
      whileTap={{ scale: 0.85, rotate: 12 }}
      transition={{ type: 'spring', stiffness: 400, damping: 10 }}
    >
      <rect width="512" height="512" rx="170" fill={face} />
      <motion.g style={{ x, y }}>
        <g className="blink" fill={line}>
          <circle cx="190" cy="200" r="32" />
          <circle cx="322" cy="200" r="32" />
        </g>
        <path d={mood === 'happy' ? 'M150 282c0 72 48 110 106 110s106-38 106-110' : 'M190 330c20 22 42 30 66 30s46-8 66-30'} fill="none" stroke={line} strokeWidth="38" strokeLinecap="round" />
      </motion.g>
    </motion.svg>
  )
}
