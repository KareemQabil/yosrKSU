import { MotionConfig } from 'motion/react'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/** system يتبع إعداد الجهاز، والاختيار اليدوي يتقدم عليه */
export type MotionMode = 'system' | 'on' | 'off'
const KEY = 'yosr-motion'
const query = '(prefers-reduced-motion: reduce)'

const Ctx = createContext<{ mode: MotionMode; still: boolean; deviceStill: boolean; setMode: (m: MotionMode) => void } | null>(null)

/** لمن يعمل خارج React. القيمة تُكتب قبل أول رسم في index.html */
export const isStill = () => document.documentElement.dataset.motion === 'off'

export function MotionProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<MotionMode>(() => {
    try {
      const m = localStorage.getItem(KEY)
      return m === 'on' || m === 'off' ? m : 'system'
    } catch {
      return 'system'
    }
  })
  const [deviceStill, setDeviceStill] = useState(() => matchMedia(query).matches)
  const still = mode === 'off' || (mode === 'system' && deviceStill)

  useEffect(() => {
    const mq = matchMedia(query)
    const on = () => setDeviceStill(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.motion = still ? 'off' : 'on'
  }, [still])

  const setMode = (m: MotionMode) => {
    setModeState(m)
    try {
      localStorage.setItem(KEY, m)
    } catch {
      /* ignore */
    }
  }
  return (
    <Ctx.Provider value={{ mode, still, deviceStill, setMode }}>
      <MotionConfig reducedMotion={still ? 'always' : 'never'}>{children}</MotionConfig>
    </Ctx.Provider>
  )
}

export function useMotionPref() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useMotionPref outside provider')
  return v
}
