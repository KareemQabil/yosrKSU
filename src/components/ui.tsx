import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Monitor, Moon, Star, Sun, UserRound, X } from 'lucide-react'
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDialog } from '../lib/a11y'
import { statusMeta } from '../lib/format'
import { useTheme, type ThemeMode } from '../lib/theme'
import type { RequestStatus } from '../data/types'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/** شعار نصي (ليس شعار الجامعة الرسمي) */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <img src="/icon.svg" alt="" className={compact ? 'size-9' : 'size-11'} />
      <div className="leading-none">
        <div className={cx('font-bold text-ksu-ink', compact ? 'text-lg' : 'text-2xl')}>نظام يُسر</div>
        <div className={cx('mt-1 font-medium text-muted', compact ? 'text-[11px]' : 'text-xs')}>لإدارة الطلبة الدوليين</div>
      </div>
    </div>
  )
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'lg' ? 'size-20' : size === 'sm' ? 'size-9' : 'size-14'
  return (
    <div
      role="img"
      aria-label={`صورة ${name}`}
      className={cx(s, 'grid shrink-0 place-items-center rounded-full text-white ring-4 ring-ksu-100', 'bg-[radial-gradient(circle_at_30%_25%,#16a3dd,#065c86)]')}
    >
      <UserRound className="size-[55%] translate-y-[8%]" strokeWidth={1.8} aria-hidden />
    </div>
  )
}

export const tones = {
  ksu: 'bg-ksu-50 text-ksu-ink',
  ok: 'bg-ok-50 text-ok-ink',
  bad: 'bg-bad-50 text-bad-ink',
  warn: 'bg-warn-50 text-warn-ink',
  muted: 'bg-ink/5 text-muted',
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const m = statusMeta[status]
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', tones[m.tone])}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {m.label}
    </span>
  )
}

export function Card({ className, children, as: As = 'div' }: { className?: string; children: ReactNode; as?: 'div' | 'section' | 'ul' }) {
  return <As className={cx('rounded-card bg-card shadow-soft', className)}>{children}</As>
}

/** Tabs with roving focus + arrow keys (RTL aware) */
export function Segmented<T extends string>({
  value,
  onChange,
  items,
  label,
}: {
  value: T
  onChange: (v: T) => void
  items: { value: T; label: string; count?: number }[]
  label: string
}) {
  const id = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const activeIndex = items.findIndex((it) => it.value === value)
  // keep the selected tab visible when the strip scrolls horizontally
  useEffect(() => {
    refs.current[activeIndex]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [activeIndex])
  const onKey = (e: KeyboardEvent, i: number) => {
    // RTL: ArrowLeft moves forward
    const delta = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0
    let next = i
    if (delta) next = (i + delta + items.length) % items.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = items.length - 1
    else return
    e.preventDefault()
    onChange(items[next].value)
    refs.current[next]?.focus()
  }
  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4 py-1">
      <div role="tablist" aria-label={label} className="inline-flex min-w-full gap-1 rounded-full bg-card p-1 shadow-soft">
        {items.map((it, i) => {
          const active = it.value === value
          return (
            <button
              key={it.value}
              ref={(el) => {
                refs.current[i] = el
              }}
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onKeyDown={(e) => onKey(e, i)}
              onClick={() => onChange(it.value)}
              className={cx(
                'relative min-h-11 flex-1 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors',
                active ? 'text-white' : 'text-muted hover:text-ink',
              )}
            >
              {active && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} />}
              <span className="relative">
                {it.label}
                {it.count !== undefined && <span className={cx('ms-1.5 text-xs tabular-nums', active ? 'text-white/85' : 'text-muted')}>{it.count}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 grid size-16 place-items-center rounded-full bg-ksu-50 text-ksu-ink" aria-hidden>
        {icon}
      </div>
      <h2 className="text-lg font-bold">{title}</h2>
      {text && <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </Card>
  )
}

export function Stars({ value, onChange, size = 30, label = 'التقييم' }: { value?: number; onChange?: (n: number) => void; size?: number; label?: string }) {
  if (!onChange)
    return (
      <div className="flex gap-1" dir="ltr" role="img" aria-label={`${label}: ${value ?? 0} من 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={size} aria-hidden className={n <= (value ?? 0) ? 'fill-[#f5b301] text-[#f5b301]' : 'text-ink/20'} />
        ))}
      </div>
    )
  return (
    <div className="flex gap-0.5" dir="ltr" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} من 5`}
          onClick={() => onChange(n)}
          className="grid size-11 place-items-center rounded-full transition-transform active:scale-90"
        >
          <Star size={size} aria-hidden className={n <= (value ?? 0) ? 'fill-[#f5b301] text-[#f5b301]' : 'text-ink/20'} />
        </button>
      ))}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode }) {
  const ref = useDialog(open, onClose)
  const titleId = useId()
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
          <motion.div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative flex outline-none max-h-[88dvh] w-full flex-col rounded-t-[2rem] bg-surface shadow-2xl sm:max-w-lg sm:rounded-[2rem]"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', bounce: 0.12, duration: 0.45 }}
          >
            <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-ink/15 sm:hidden" aria-hidden />
            <div className="flex shrink-0 items-start gap-3 px-6 pt-4 pb-3">
              <h2 id={titleId} className="flex-1 pt-2 text-lg leading-snug font-bold">
                {title}
              </h2>
              <button onClick={onClose} aria-label="إغلاق" className="grid size-11 shrink-0 place-items-center rounded-full bg-ink/5 text-muted hover:bg-ink/10">
                <X size={20} aria-hidden />
              </button>
            </div>
            <div className="pb-safe overflow-y-auto overscroll-contain px-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function Btn({ children, tone = 'ksu', className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'ksu' | 'ok' | 'bad' | 'accent' | 'ghost' }) {
  const t = {
    ksu: 'bg-ksu text-white hover:bg-ksu-600 shadow-lift',
    ok: 'bg-ok text-white hover:bg-ok-600 shadow-ok',
    bad: 'bg-bad text-white',
    accent: 'bg-accent text-white hover:brightness-110',
    ghost: 'bg-ink/5 text-ink hover:bg-ink/10',
  }[tone]
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex min-h-13 items-center justify-center gap-2 rounded-pill px-6 font-bold transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100',
        t,
        className,
      )}
    >
      {children}
    </button>
  )
}

/** صف "عنوان | قيمة" بأسلوب البروتوتايب: كبسولة زرقاء + قيمة بإطار */
export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-h-12 overflow-hidden rounded-full border-2 border-ksu bg-card">
      <dt className="flex w-[52%] items-center bg-ksu px-4 py-2 text-[13px] leading-snug font-semibold text-white">{label}</dt>
      <dd className="flex flex-1 items-center justify-center px-3 py-2 text-center text-sm font-bold tabular-nums">{value || '—'}</dd>
    </div>
  )
}

/** عنوان الصفحة: يستقبل التركيز عند التنقل (لقارئ الشاشة) + زر رجوع على الجوال */
export function PageTitle({ title, subtitle, action, back = true }: { title: string; subtitle?: ReactNode; action?: ReactNode; back?: boolean }) {
  const navigate = useNavigate()
  return (
    <div className="mb-5 flex items-center gap-3">
      {back && (
        <button
          onClick={() => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate('/'))}
          aria-label="رجوع"
          className="-ms-1 grid size-11 shrink-0 place-items-center rounded-full bg-card text-ink shadow-soft lg:hidden"
        >
          <ChevronRight size={22} aria-hidden />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 id="page-title" tabIndex={-1} className="text-2xl leading-tight font-bold outline-none">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between px-2">
      <h2 className="text-sm font-bold text-muted">{children}</h2>
      {action}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('skeleton rounded-2xl', className)} aria-hidden />
}

const themeItems: { value: ThemeMode; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'فاتح', icon: <Sun size={17} aria-hidden /> },
  { value: 'dark', label: 'داكن', icon: <Moon size={17} aria-hidden /> },
  { value: 'system', label: 'تلقائي', icon: <Monitor size={17} aria-hidden /> },
]

/** اختيار المظهر: فاتح / داكن / تلقائي */
export function ThemeSwitch({ className }: { className?: string }) {
  const { mode, setMode } = useTheme()
  return (
    <div role="radiogroup" aria-label="المظهر" className={cx('flex gap-1 rounded-full bg-card p-1 shadow-soft', className)}>
      {themeItems.map((it) => (
        <button
          key={it.value}
          role="radio"
          aria-checked={mode === it.value}
          onClick={() => setMode(it.value)}
          className={cx(
            'flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition',
            mode === it.value ? 'bg-ksu text-white' : 'text-muted hover:text-ink',
          )}
        >
          {it.icon}
          {it.label}
        </button>
      ))}
    </div>
  )
}

/** زر صغير يبدّل بين الفاتح والداكن (للهيدر) */
export function ThemeToggle({ className }: { className?: string }) {
  const { dark, setMode } = useTheme()
  return (
    <button
      onClick={() => setMode(dark ? 'light' : 'dark')}
      aria-label={dark ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
      className={cx('grid size-11 place-items-center rounded-full text-ink transition hover:bg-ink/5', className)}
    >
      {dark ? <Sun size={22} aria-hidden /> : <Moon size={22} aria-hidden />}
    </button>
  )
}

/** Choice chips that behave as a radio group (forms) */
export function ChoiceChips({
  options,
  value,
  onChange,
  labelledBy,
  invalid,
  describedBy,
}: {
  options: string[]
  value?: string
  onChange: (v: string) => void
  labelledBy: string
  invalid?: boolean
  describedBy?: string
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} aria-invalid={invalid || undefined} aria-describedby={describedBy} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          type="button"
          role="radio"
          aria-checked={value === o}
          key={o}
          onClick={() => onChange(o)}
          className={cx(
            'min-h-11 rounded-full border-2 px-4 text-sm font-semibold transition',
            value === o ? 'border-ksu bg-ksu text-white' : invalid ? 'border-bad-ink/60 bg-card' : 'border-ink/15 bg-card hover:border-ksu/60',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  )
}
