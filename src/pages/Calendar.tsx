import { CalendarPlus, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { actionCls, cx, EmptyState, PageTitle } from '../components/ui'
import { depts } from '../data/departments'
import { documents, payments } from '../data/operations'
import { daysUntil } from '../lib/access'
import { fmtDay, fmtTime, inDays } from '../lib/format'
import { downloadIcs, type IcsEvent } from '../lib/ics'
import { useStore } from '../lib/store'

const kinds = {
  activity: { label: 'أنشطة ولقاءات', dot: 'bg-ksu' },
  appointment: { label: 'مواعيد', dot: 'bg-ok' },
  payment: { label: 'مكافآت', dot: 'bg-warn' },
  expiry: { label: 'انتهاء وثائق', dot: 'bg-bad' },
}
interface Item extends IcsEvent {
  kind: keyof typeof kinds
  to: string
}

const monthFmt = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { month: 'long', year: 'numeric' })
const week = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت']
const key = (d: Date) => d.toDateString()

/** كل ما له تاريخ يخص الطالب: ما سجّل فيه وما حجزه وما سيُصرف له وما سينتهي */
function useItems(): Item[] {
  const { posts, meetups, appointments } = useStore()
  return [
    ...posts.filter((p) => p.published && p.joinedByMe && p.startsAt).map((p): Item => ({ uid: `activity-${p.id}`, kind: 'activity', title: p.title, at: p.startsAt!, place: p.place, to: `/activities/${p.id}` })),
    ...meetups.filter((m) => m.joinedByMe && !m.cancelled).map((m): Item => ({ uid: `meetup-${m.id}`, kind: 'activity', title: m.title, at: m.startsAt, place: m.place, to: '/community?tab=meetups' })),
    ...appointments.filter((a) => !a.student && a.status === 'booked').map((a): Item => ({ uid: `appointment-${a.id}`, kind: 'appointment', title: `موعد ${depts[a.dept].name}: ${a.topic}`, at: a.at, to: '/appointments' })),
    ...payments.filter((p) => p.status === 'scheduled').map((p): Item => ({ uid: `payment-${p.id}`, kind: 'payment', title: p.label, at: p.at, allDay: true, to: '/stipend' })),
    ...documents.map((d): Item => ({ uid: `document-${d.id}`, kind: 'expiry', title: `انتهاء ${d.name}`, at: d.expires, allDay: true, to: '/documents' })),
  ].sort((a, b) => a.at.localeCompare(b.at))
}

export default function Calendar() {
  const items = useItems()
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [picked, setPicked] = useState<string | null>(null)
  const today = key(new Date())
  const cells = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const move = (n: number) => {
    setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))
    setPicked(null)
  }
  const future = items.filter((i) => daysUntil(i.at) >= 0)
  const list = picked ? items.filter((i) => key(new Date(i.at)) === picked) : future
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        section="appointments"
        title="التقويم"
        subtitle="مواعيدك وأنشطتك ومكافأتك وتواريخ وثائقك"
        action={
          future.length > 0 && (
            <button onClick={() => downloadIcs('yosr-calendar', future)} className={actionCls}>
              <CalendarPlus size={18} aria-hidden /> لجوالي
            </button>
          )
        }
      />
      <section aria-label="الشهر" className="rounded-card bg-card p-4 shadow-soft sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => move(-1)} aria-label="الشهر السابق" className="grid size-11 place-items-center rounded-full hover:bg-ink/5">
            <ChevronRight size={20} aria-hidden />
          </button>
          <h2 className="font-bold" aria-live="polite">
            {monthFmt.format(month)}
          </h2>
          <button onClick={() => move(1)} aria-label="الشهر التالي" className="grid size-11 place-items-center rounded-full hover:bg-ink/5">
            <ChevronLeft size={20} aria-hidden />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {week.map((d) => (
            <span key={d} className="pb-1 text-[11px] text-muted" aria-hidden>
              {d}
            </span>
          ))}
          {Array.from({ length: cells }, (_, n) => {
            const d = new Date(month.getFullYear(), month.getMonth(), n + 1)
            const k = key(d)
            const on = items.filter((i) => key(new Date(i.at)) === k)
            const dots = [...new Set(on.map((i) => i.kind))]
            const cell = (
              <>
                <span className={cx('grid size-8 place-items-center rounded-full text-sm tabular-nums', picked === k ? 'bg-ksu font-bold text-white' : k === today ? 'bg-ink/8 font-bold' : on.length ? 'font-bold' : 'text-muted')}>{n + 1}</span>
                <span className="flex h-1.5 gap-0.5" aria-hidden>
                  {dots.map((x) => (
                    <span key={x} className={cx('size-1.5 rounded-full', kinds[x].dot)} />
                  ))}
                </span>
              </>
            )
            const cls = 'flex min-h-11 w-full flex-col items-center justify-center gap-0.5 rounded-xl'
            return (
              <div key={k} style={n === 0 ? { gridColumnStart: d.getDay() + 1 } : undefined}>
                {on.length ? (
                  <button aria-pressed={picked === k} aria-label={`${fmtDay(d.toISOString())}: ${on.map((i) => i.title).join('، ')}`} onClick={() => setPicked(picked === k ? null : k)} className={cx(cls, 'hover:bg-ink/5')}>
                    {cell}
                  </button>
                ) : (
                  <span className={cls} aria-current={k === today ? 'date' : undefined}>
                    {cell}
                  </span>
                )}
              </div>
            )
          })}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-ink/8 pt-3 text-xs text-muted">
          {Object.values(kinds).map((k) => (
            <li key={k.label} className="flex items-center gap-1.5">
              <span className={cx('size-2 rounded-full', k.dot)} aria-hidden /> {k.label}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8 mb-3 flex min-h-11 items-center justify-between">
        <h2 className="text-lg font-bold">{picked ? fmtDay(new Date(picked).toISOString()) : 'القادم'}</h2>
        {picked && (
          <button onClick={() => setPicked(null)} className="min-h-11 text-sm font-semibold text-ksu-ink">
            عرض كل القادم
          </button>
        )}
      </div>
      {list.length ? (
        <ul className="space-y-2">
          {list.map((i) => (
            <li key={i.uid}>
              <Link to={i.to} className="flex min-h-16 items-center gap-3 rounded-card bg-card px-5 py-3 shadow-soft transition active:scale-[0.98]">
                <span className={cx('size-2.5 shrink-0 rounded-full', kinds[i.kind].dot)} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block leading-relaxed font-semibold">{i.title}</span>
                  <span className="block text-sm text-muted">
                    {fmtDay(i.at)}
                    {!i.allDay && `، ${fmtTime(i.at)}`}
                    {i.place && ` · ${i.place}`}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-muted">{inDays(daysUntil(i.at))}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="لا شيء قادم" text="ما تسجّل فيه أو تحجزه يظهر هنا." />
      )}
    </div>
  )
}
