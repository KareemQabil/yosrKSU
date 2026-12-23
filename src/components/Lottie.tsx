import type { AnimationItem } from 'lottie-web'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useMotionPref } from '../lib/motion-pref'

// المشغّل والملفات تُحمّل عند أول استخدام فقط. الملفات تُولَّد من scripts/build-lottie.mjs
const files = {
  loading: () => import('../assets/lottie/loading.json'),
  success: () => import('../assets/lottie/success.json'),
  send: () => import('../assets/lottie/send.json'),
}
const player = () => import('lottie-web/build/player/lottie_light')

/** يجهّز الأنيميشن في وقت الفراغ حتى يظهر فورًا عند الحاجة */
export const preloadLottie = () => void Promise.all([player(), files.success(), files.send()]).catch(() => {})

/** زخرفي دائمًا: النص المجاور هو ما يقرؤه قارئ الشاشة. children بديل يظهر حتى يجهز الأنيميشن */
export function Lottie({ name, loop = true, className, children }: { name: keyof typeof files; loop?: boolean; className?: string; children?: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null)
  const [ready, setReady] = useState(false)
  const { still } = useMotionPref()

  useEffect(() => {
    let item: AnimationItem | undefined
    let gone = false
    Promise.all([player(), files[name]()])
      .then(([lottie, data]) => {
        if (gone || !box.current) return
        item = lottie.default.loadAnimation({ container: box.current, renderer: 'svg', loop: loop && !still, autoplay: !still, animationData: structuredClone(data.default) })
        // بلا حركة: إطار ثابت واضح (الأخير لما يُعرض مرة واحدة)
        if (still) item.goToAndStop(loop ? 0 : item.totalFrames - 1, true)
        setReady(true)
      })
      .catch(() => {
        /* يبقى البديل ظاهرًا */
      })
    return () => {
      gone = true
      item?.destroy()
      setReady(false)
    }
  }, [name, loop, still])

  return (
    <span aria-hidden className={`relative block ${className ?? ''}`}>
      {!ready && children}
      <span ref={box} className="absolute inset-0 block" />
    </span>
  )
}

/** شاشة الانتظار: يُسر يمشي بحقيبته */
export function Loader({ label = 'جارٍ التحميل…', className }: { label?: string; className?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className ?? ''}`} aria-busy="true">
      <Lottie name="loading" className="size-44" />
      <p role="status" className="text-sm font-semibold text-muted">
        {label}
      </p>
    </div>
  )
}
