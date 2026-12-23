import { motion, useSpring } from 'motion/react'
import { useEffect, useId, useRef } from 'react'
import { useMotionPref } from '../lib/motion-pref'

/** wave ترحيب · celebrate نجاح · think بحث بلا نتائج · document طلبات · point توجيه لزر · sleep لا جديد */
export type Pose = 'wave' | 'celebrate' | 'think' | 'document' | 'point' | 'sleep'

const BODY =
  'M217 127C246 125 275 125 303 125C355 128 385 170 393 227C397 255 398 285 396 315C395 375 375 402 343 412C315 419 290 420 257 420C225 420 195 419 172 412C135 398 120 365 118 320C117 290 117 262 118 233C122 175 155 130 217 127Z'
const BODY_SITTING =
  'M217 157C250 152 285 149 312 149C365 150 408 185 418 245C427 290 428 330 427 360L420 400C380 424 250 424 180 421C135 418 115 400 117 365C120 330 130 270 135 245C143 195 175 163 217 157Z'
const ARM_DOWN = 'M147 295C157 300 158 318 156 335C150 365 140 398 116 398C97 398 90 380 93 358C98 330 118 300 147 295Z'
const ARM_UP = 'M380 240C392 220 408 204 425 204C438 204 447 216 446 232C443 255 420 280 397 297L380 305Z'

const viewBox: Partial<Record<Pose, string>> = { celebrate: '25 28 455 436', sleep: '55 140 405 296' }

const confetti: [x: number, y: number, w: number, h: number, turn: number, green: boolean][] = [
  [116, 108, 26, 32, -22, true],
  [204, 56, 19, 24, -38, false],
  [351, 91, 22, 30, 28, true],
  [430, 97, 20, 32, 30, false],
  [457, 166, 20, 28, 42, true],
  [69, 181, 16, 21, -42, false],
  [49, 276, 17, 24, 42, true],
  [465, 287, 16, 23, -42, false],
]

/** شخصية يُسر: وجهها يتبع المؤشر وترمش، وتقفز عند الضغط. زخرفية، لذلك تتجاهلها قارئات الشاشة */
export function Yosr({ pose = 'wave', className }: { pose?: Pose; className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const id = useId()
  const { still } = useMotionPref()
  const x = useSpring(0, { stiffness: 180, damping: 18 })
  const y = useSpring(0, { stiffness: 180, damping: 18 })
  const asleep = pose === 'sleep'

  useEffect(() => {
    if (still || asleep) return
    const on = (e: PointerEvent) => {
      const b = ref.current?.getBoundingClientRect()
      if (!b) return
      const dx = e.clientX - (b.left + b.width / 2)
      const dy = e.clientY - (b.top + b.height / 2)
      const d = Math.hypot(dx, dy) || 1
      const pull = Math.min(14, d / 12)
      x.set((dx / d) * pull)
      y.set((dy / d) * pull)
    }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [still, asleep, x, y])

  const url = (name: string) => `url(#${id}${name})`
  const body = url('body')
  const arm = url('arm')
  const bag = url('bag')
  const strap = { fill: 'none', stroke: bag, strokeWidth: 19 }
  const line = { fill: 'none', stroke: '#fff', strokeWidth: 9, strokeLinecap: 'round' as const }
  const raised = pose === 'celebrate'

  return (
    <motion.svg
      ref={ref}
      viewBox={viewBox[pose] ?? '48 112 446 354'}
      aria-hidden
      className={`overflow-visible ${className ?? ''}`}
      whileTap={{ y: -14, scale: 1.06 }}
      transition={{ type: 'spring', stiffness: 420, damping: 11 }}
    >
      <defs>
        <linearGradient id={`${id}body`} gradientUnits="userSpaceOnUse" x1="165" y1="140" x2="345" y2="420">
          <stop offset="0" stopColor="#14b9f4" />
          <stop offset="0.45" stopColor="#078ccb" />
          <stop offset="1" stopColor="#005a92" />
        </linearGradient>
        <linearGradient id={`${id}arm`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#11a6e3" />
          <stop offset="1" stopColor="#0579b8" />
        </linearGradient>
        <linearGradient id={`${id}bag`} gradientUnits="userSpaceOnUse" x1="60" y1="240" x2="180" y2="340">
          <stop offset="0" stopColor="#165a90" />
          <stop offset="1" stopColor="#0b3d6b" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <path d={asleep ? BODY_SITTING : BODY} />
        </clipPath>
      </defs>

      {/* الحقيبة */}
      {asleep ? (
        <g>
          <path d="M103 262C101 228 120 208 148 211" fill="none" stroke={bag} strokeWidth="17" />
          <path d="M150 243C100 246 75 265 69 300C65 330 64 345 66 355C70 375 90 388 118 390L160 390Z" fill={bag} />
        </g>
      ) : raised ? (
        <path d="M150 278C98 282 81 292 79 318C76 340 76 352 78 364C82 380 98 388 140 390Z" fill={bag} />
      ) : (
        <g>
          <path d="M87 256C85 222 95 205 126 205" fill="none" stroke={bag} strokeWidth="16.5" />
          <path d="M150 235C85 238 61 262 59 300C57 315 57 325 57 335C59 358 72 370 97 372L150 372Z" fill={bag} />
        </g>
      )}

      {/* الأرجل */}
      {!asleep && (
        <g fill="#036ba5">
          <path d="M172 405C166 425 166 440 173 448C180 456 190 458 201 458C213 458 223 455 229 445C234 435 234 425 234 405Z" />
          <path d="M280 405C279 425 279 436 285 446C291 455 300 458 312 458C324 458 335 455 341 446C346 437 346 425 343 405Z" />
        </g>
      )}

      {/* الأذرع خلف الجسم */}
      {(pose === 'wave' || raised) && <path className="yosr-wave" style={{ transformOrigin: '385px 285px' }} d={ARM_UP} fill={arm} />}
      {pose === 'point' && (
        <path
          className="yosr-point"
          d="M380 264L405 258C430 248 455 241 472 242C485 243 488 254 482 261C477 267 469 266 465 269C469 283 462 294 451 300C435 308 420 313 405 319L380 326Z"
          fill={arm}
        />
      )}

      {/* الجسم */}
      <g className={asleep ? 'yosr-breathe' : undefined}>
        <path d={asleep ? BODY_SITTING : BODY} fill={body} />
        <g clipPath={url('clip')}>
          {asleep && <path d="M122 307C155 311 175 330 194 364" {...strap} />}
          {raised && <path d="M112 243C146 247 156 275 156 302C156 335 146 355 120 374" {...strap} />}
          {pose === 'document' && <path d="M112 269C145 270 165 290 178 328M404 284C384 292 372 310 364 334" {...strap} />}
          {(pose === 'wave' || pose === 'think' || pose === 'point') && <path d="M112 269C150 270 167 295 167 328C167 355 158 375 140 394" {...strap} />}
          {raised && <path d="M402 214C368 245 366 312 402 350Z" fill={bag} />}
          {pose === 'point' && <path d="M402 250C376 278 374 335 402 370Z" fill={bag} />}
        </g>

        {/* الوجه */}
        <motion.g style={{ x, y }}>
          {asleep ? (
            <path d="M240 279C246 295 275 298 282 272M327 263C333 280 362 282 367 254M292 317C302 327 330 328 339 308" {...line} />
          ) : (
            <g transform={pose === 'document' ? 'translate(0 -11)' : undefined}>
              <g className="blink" fill="#fff">
                <circle cx={pose === 'think' ? 239 : 236} cy="227" r="10.8" />
                <circle cx={pose === 'think' ? 330 : 322} cy={pose === 'think' ? 214 : 220} r="10.4" />
              </g>
              {pose === 'think' ? (
                <path d="M270 262C285 272 308 270 319 251" {...line} />
              ) : (
                <path d="M252 257C252 253 254 252 258 252C275 254 293 253 309 248C313 247 315 249 315 253C313 272 301 285 284 285C266 285 254 273 252 257Z" fill="#fff" />
              )}
            </g>
          )}
        </motion.g>
        {pose !== 'document' && <circle cx={asleep ? 302 : 278} cy={asleep ? 372 : 374} r="11.7" fill="#1bdc3e" />}
      </g>

      {/* الأذرع أمام الجسم */}
      {(pose === 'wave' || pose === 'think' || pose === 'point') && <path d={ARM_DOWN} fill={arm} />}
      {raised && (
        <path
          className="yosr-wave-left"
          style={{ transformOrigin: '138px 285px' }}
          d="M146 292C110 280 68 258 63 234C60 214 74 205 87 206C112 208 133 236 146 262Z"
          fill={arm}
        />
      )}
      {pose === 'think' && (
        <path
          className="yosr-think"
          d="M311 288C314 275 328 273 342 277C360 281 368 293 378 300C398 310 412 325 409 345C406 360 395 368 380 367C352 364 338 335 334 306C322 308 309 302 311 288Z"
          fill={arm}
        />
      )}
      {pose === 'document' && (
        <g className="yosr-think">
          <rect x="216" y="286" width="136" height="116" rx="14" fill="#fff" />
          <path d="M246 318H323M246 342H323M246 366H278" fill="none" stroke="#0585d8" strokeWidth="10.5" strokeLinecap="round" />
          <path d="M146 296C130 318 132 358 165 371C190 380 231 376 231 351C230 330 200 328 180 319C165 313 153 303 146 296Z" fill={arm} />
          <path d="M405 296C417 313 422 338 410 358C397 376 361 383 343 368C331 356 335 338 353 331C375 324 392 314 405 296Z" fill={arm} />
        </g>
      )}
      {asleep && (
        <g fill={arm}>
          <ellipse cx="219" cy="390" rx="66" ry="37" transform="rotate(14 219 390)" />
          <ellipse cx="387" cy="388" rx="66" ry="37" transform="rotate(-22 387 388)" />
        </g>
      )}

      {pose === 'wave' && (
        <path className="yosr-ticks" d="M416 132L409 155M448 149L431 167M463 180L446 186" fill="none" stroke="#0585d8" strokeWidth="14" strokeLinecap="round" />
      )}
      {raised &&
        confetti.map(([cx, cy, w, h, turn, green], i) => (
          <g key={i} className="yosr-bit" style={{ animationDelay: `${i * 0.12}s` }}>
            <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx="4" transform={`rotate(${turn} ${cx} ${cy})`} fill={green ? '#1fd137' : '#0585d8'} />
          </g>
        ))}
    </motion.svg>
  )
}
