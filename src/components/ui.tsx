import { AnimatePresence, motion } from 'motion/react'
import { Star, UserRound, X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { statusMeta } from '../lib/format'
import type { RequestStatus } from '../data/types'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/** شعار نصي (ليس شعار الجامعة الرسمي) */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <img src="/icon.svg" alt="" className={compact ? 'size-8' : 'size-10'} />
      <div className="leading-none">
        <div className={cx('font-bold text-ksu', compact ? 'text-lg' : 'text-2xl')}>نظام يُسر</div>
        <div className={cx('text-ksu-700/80 font-medium mt-1', compact ? 'text-[10px]' : 'text-xs')}>لإدارة الطلبة الدوليين</div>
      </div>
    </div>
  )
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const s = size === 'lg' ? 'size-20' : size === 'sm' ? 'size-9' : 'size-14'
  return (
    <div
      className={cx(
        s,
        'shrink-0 rounded-full grid place-items-center font-bold text-white ring-4 ring-ksu-100',
        'bg-[radial-gradient(circle_at_30%_25%,#16a3dd,#006a99)]',
      )}
      aria-label={name}
    >
      <UserRound className="size-[55%] translate-y-[8%]" strokeWidth={1.8} />
    </div>
  )
}

const tones = {
  ksu: 'bg-ksu-50 text-ksu-700',
  ok: 'bg-ok-50 text-ok-600',
  bad: 'bg-bad-50 text-bad',
  warn: 'bg-warn-50 text-[#9a6b00]',
  muted: 'bg-black/5 text-muted',
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const m = statusMeta[status]
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', tones[m.tone])}>
      <span className="size-1.5 rounded-full bg-current" />
      {m.label}
    </span>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('bg-white rounded-[1.75rem] shadow-soft', className)}>{children}</div>
}

export function Segmented<T extends string>({
  value,
  onChange,
  items,
}: {
  value: T
  onChange: (v: T) => void
  items: { value: T; label: string; count?: number }[]
}) {
  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4">
      <div role="tablist" className="inline-flex min-w-full gap-1 rounded-full bg-white p-1 shadow-soft">
        {items.map((it) => {
          const active = it.value === value
          return (
            <button
              key={it.value}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(it.value)}
              className={cx(
                'relative flex-1 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                active ? 'text-white' : 'text-muted hover:text-ink',
              )}
            >
              {active && (
                <motion.span layoutId={`seg-${items[0].value}`} className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} />
              )}
              <span className="relative">
                {it.label}
                {it.count !== undefined && <span className={cx('ms-1.5 text-xs', active ? 'text-white/80' : 'text-muted/70')}>{it.count}</span>}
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
      <div className="mb-4 grid size-16 place-items-center rounded-full bg-ksu-50 text-ksu">{icon}</div>
      <div className="text-lg font-bold">{title}</div>
      {text && <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  )
}

export function Stars({ value, onChange, size = 28 }: { value?: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <div className="flex gap-1" dir="ltr">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          aria-label={`${n} نجوم`}
          onClick={() => onChange?.(n)}
          className="transition-transform active:scale-90 disabled:cursor-default"
        >
          <Star size={size} className={n <= (value ?? 0) ? 'fill-[#f5b301] text-[#f5b301]' : 'text-black/15'} />
        </button>
      ))}
    </div>
  )
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal>
          <motion.div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="relative flex max-h-[88dvh] w-full flex-col rounded-t-[2rem] bg-surface sm:max-w-lg sm:rounded-[2rem]"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', bounce: 0.12, duration: 0.45 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_, i) => i.offset.y > 120 && onClose()}
          >
            <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-black/15 sm:hidden" />
            <div className="flex shrink-0 items-center gap-3 px-5 pt-4 pb-3">
              <div className="flex-1 text-lg font-bold">{title}</div>
              <button onClick={onClose} aria-label="إغلاق" className="grid size-9 place-items-center rounded-full bg-black/5 text-muted hover:bg-black/10">
                <X size={18} />
              </button>
            </div>
            <div className="pb-safe overflow-y-auto px-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function Btn({
  children,
  tone = 'ksu',
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'ksu' | 'ok' | 'bad' | 'ghost' }) {
  const t = {
    ksu: 'bg-ksu text-white hover:bg-ksu-600 shadow-lift',
    ok: 'bg-ok text-white hover:bg-ok-600 shadow-[0_10px_30px_-10px_rgb(0_191_79/0.55)]',
    bad: 'bg-bad text-white',
    ghost: 'bg-black/5 text-ink hover:bg-black/10',
  }[tone]
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex h-13 items-center justify-center gap-2 rounded-pill px-6 font-bold transition active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100',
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
    <div className="flex min-h-12 overflow-hidden rounded-full border-2 border-ksu bg-white">
      <div className="flex w-[52%] items-center bg-ksu px-4 py-2 text-[13px] leading-snug font-semibold text-white">{label}</div>
      <div className="flex flex-1 items-center justify-center px-3 py-2 text-center text-sm font-bold">{value || '—'}</div>
    </div>
  )
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end gap-3">
      <div className="flex-1">
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
