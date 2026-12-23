import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Monitor, Moon, Star, Sun, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDialog } from '../lib/a11y'
import { statusMeta } from '../lib/format'
import { sections, toneCls, toneFor, type SectionId } from '../lib/sections'
import { Yosr, type Pose } from './Yosr'
import { useMotionPref, type MotionMode } from '../lib/motion-pref'
import { useTheme, type ThemeMode } from '../lib/theme'
import type { RequestStatus } from '../data/types'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/** شعار نصي (ليس شعار الجامعة الرسمي) */
export function Logo({ onBlue }: { onBlue?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 select-none">
      <img src="/icon.svg" alt="" className={cx('size-8', onBlue && 'rounded-lg ring-2 ring-white/80')} />
      <span className="text-xl font-bold">يُسر</span>
    </span>
  )
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'lg' ? 'size-16 text-2xl' : size === 'sm' ? 'size-9 text-sm' : 'size-12 text-lg'
  return (
    <span aria-hidden className={cx(s, 'grid shrink-0 place-items-center rounded-[38%] font-bold', toneFor(name).tint, toneFor(name).ink)}>
      {name.trim().charAt(0)}
    </span>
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
    <span className={cx('inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap', tones[m.tone].split(' ')[1])}>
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
      <div role="tablist" aria-label={label} className="inline-flex gap-1">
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
                'relative min-h-11 rounded-xl px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-offset-[-2px]',
                active ? 'text-white' : 'text-muted hover:text-ink',
              )}
            >
              {active && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-xl bg-ksu" transition={{ type: 'spring', bounce: 0.35, duration: 0.5 }} />}
              <span className="relative">
                {it.label}
                {it.count !== undefined && <span className="ms-1.5 text-xs font-medium tabular-nums">{it.count}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function EmptyState({ title, text, action, pose = 'sleep' }: { pose?: Pose; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <Yosr pose={pose} className="mb-5 h-32" />
      <h2 className="text-lg font-bold">{title}</h2>
      {text && <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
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
          <motion.div className="absolute inset-0 bg-black/45 " initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="relative flex outline-none max-h-[88dvh] w-full flex-col rounded-t-2xl bg-surface shadow-2xl sm:max-w-lg sm:rounded-2xl"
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
              <button onClick={onClose} aria-label="إغلاق" className="-me-3 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-ink/5">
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
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-pill px-5 text-[15px] font-semibold transition active:scale-95 disabled:opacity-50',
        t,
        className,
      )}
    >
      {children}
    </button>
  )
}

/** صف "عنوان، قيمة" بخط فاصل رفيع */
export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-h-13 items-center justify-between gap-4 border-b border-ink/8 py-3 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="text-end font-semibold tabular-nums">{value || '—'}</dd>
    </div>
  )
}

/** عنوان الصفحة: يستقبل التركيز عند التنقل (لقارئ الشاشة) + زر رجوع على الجوال */
export function PageTitle({ title, subtitle, action, back = true, section }: { title: string; subtitle?: ReactNode; action?: ReactNode; back?: boolean; section?: SectionId }) {
  const navigate = useNavigate()
  const sec = section && sections[section]
  const tone = sec && toneCls[sec.tone]
  const Icon = sec?.icon
  return (
    <div className={cx('relative mb-6 flex items-center gap-2', tone && cx(tone.tint, 'overflow-hidden rounded-card px-5 py-6 sm:px-7 sm:py-8'))}>
      {Icon && (
        <motion.span
          aria-hidden
          className={cx('pointer-events-none absolute -bottom-6 left-3 opacity-15', tone!.ink)}
          initial={{ rotate: 20, scale: 0.6 }}
          animate={{ rotate: -12, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.6, duration: 0.9 }}
        >
          <Icon size={130} strokeWidth={1.6} />
        </motion.span>
      )}
      {back && !section && (
        <button
          onClick={() => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate('/'))}
          aria-label="رجوع"
          className="-ms-3 grid size-11 shrink-0 place-items-center self-start rounded-full text-ink hover:bg-ink/5"
        >
          <ChevronRight size={22} aria-hidden />
        </button>
      )}
      <div className="relative min-w-0 flex-1">
        <h1 id="page-title" tabIndex={-1} className={cx('leading-snug font-bold outline-none', section ? 'text-3xl' : 'text-2xl')}>
          {title}
        </h1>
        {subtitle && <p className={cx('mt-1 text-sm', section ? 'text-ink/80' : 'text-muted')}>{subtitle}</p>}
      </div>
      {action && <div className="relative shrink-0">{action}</div>}
    </div>
  )
}

/** زر الإجراء الأساسي داخل عنوان القسم */
export const actionCls = 'inline-flex min-h-11 items-center gap-1 rounded-xl bg-ksu px-4 text-sm font-semibold text-white transition hover:bg-ksu-600 active:scale-95'

/** عنصر قائمة يدخل بالتتابع */
export function Pop({ i = 0, className, children }: { i?: number; className?: string; children: ReactNode }) {
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', bounce: 0.35, duration: 0.6, delay: Math.min(i, 8) * 0.05 }}
      className={className}
    >
      {children}
    </motion.li>
  )
}

/** رقم يقفز عند تغيّره */
export function Tick({ n }: { n: number }) {
  return (
    <motion.span key={n} initial={{ y: -8, scale: 1.4 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', bounce: 0.6, duration: 0.45 }} className="inline-block tabular-nums">
      {n}
    </motion.span>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2 flex min-h-11 items-center justify-between gap-3">
      <h2 className="text-lg font-bold text-ksu-ink">{children}</h2>
      {action}
    </div>
  )
}

const themeItems: { value: ThemeMode; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'فاتح', icon: <Sun size={17} aria-hidden /> },
  { value: 'dark', label: 'داكن', icon: <Moon size={17} aria-hidden /> },
  { value: 'system', label: 'تلقائي', icon: <Monitor size={17} aria-hidden /> },
]

function Switcher<T extends string>({ label, value, onChange, items, className }: { label: string; value: T; onChange: (v: T) => void; items: { value: T; label: string; icon?: ReactNode }[]; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cx('flex gap-1 rounded-xl bg-ink/5 p-1', className)}>
      {items.map((it) => (
        <button
          key={it.value}
          role="radio"
          aria-checked={value === it.value}
          onClick={() => onChange(it.value)}
          className={cx(
            'flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition',
            value === it.value ? 'bg-card text-ink shadow-soft' : 'text-muted hover:text-ink',
          )}
        >
          {it.icon}
          {it.label}
        </button>
      ))}
    </div>
  )
}

/** اختيار المظهر: فاتح / داكن / تلقائي */
export function ThemeSwitch({ className }: { className?: string }) {
  const { mode, setMode } = useTheme()
  return <Switcher label="المظهر" value={mode} onChange={setMode} items={themeItems} className={className} />
}

/** اختيار الحركة: يتقدم على إعداد الجهاز */
export function MotionSwitch() {
  const { mode, deviceStill, setMode } = useMotionPref()
  return (
    <>
      <Switcher<MotionMode>
        label="الحركة"
        value={mode}
        onChange={setMode}
        items={[
          { value: 'on', label: 'تشغيل' },
          { value: 'off', label: 'إيقاف' },
          { value: 'system', label: 'حسب الجهاز' },
        ]}
      />
      {mode === 'system' && deviceStill && <p className="mt-2 text-xs text-muted">الحركة متوقفة في إعدادات جهازك. اختر «تشغيل» لتراها في يُسر.</p>}
    </>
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
            'min-h-11 rounded-xl border px-4 text-sm font-semibold transition',
            value === o ? 'border-ksu bg-ksu text-white' : invalid ? 'border-bad-ink/60 bg-card' : 'border-ink/15 bg-card hover:border-ksu/60',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  )
}

export const inputCls = 'min-h-12 w-full rounded-xl border border-ink/15 bg-card px-4 text-[15px] outline-none transition focus:border-ksu focus:ring-2 focus:ring-ksu/25'

/** حقل نموذج: عنوان مرتبط + رسالة خطأ. الـ children تستقبل خصائص الوصول الجاهزة */
export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string
  error?: string | false
  hint?: string
  children: (p: { id: string; className: string; 'aria-invalid'?: true; 'aria-describedby'?: string }) => ReactNode
}) {
  const id = useId()
  const note = error || hint
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      {children({ id, className: cx(inputCls, error && 'border-bad-ink'), 'aria-invalid': error ? true : undefined, 'aria-describedby': note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={cx('mt-1.5 text-xs', error ? 'font-semibold text-bad-ink' : 'text-muted')}>
          {note}
        </p>
      )}
    </div>
  )
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-ksu" />
      {label}
    </label>
  )
}

/** حذف بخطوتين: الضغطة الأولى تطلب التأكيد */
export function ConfirmBtn({ children, confirm, onConfirm, className }: { children: ReactNode; confirm: string; onConfirm: () => void; className?: string }) {
  const [armed, setArmed] = useState(false)
  return (
    <button
      type="button"
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      onBlur={() => setArmed(false)}
      className={cx('min-h-11 rounded-xl px-3 text-sm font-semibold text-bad-ink transition', armed ? 'bg-bad-50' : 'hover:bg-bad-50', className)}
    >
      {armed ? confirm : children}
    </button>
  )
}

/** قائمة بخطوط فاصلة بدل البطاقات المنفصلة */
export function List({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-ink/8 border-y border-ink/8">{children}</ul>
}
