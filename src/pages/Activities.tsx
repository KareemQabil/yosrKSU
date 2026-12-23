import { motion } from 'motion/react'
import { CalendarDays, CalendarPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Btn, cx, EmptyState, InfoRow, PageTitle, Pop, Segmented } from '../components/ui'
import type { Post } from '../data/types'
import { fmtDay, fmtTime } from '../lib/format'
import { celebrate } from '../lib/celebrate'
import { toneAt } from '../lib/sections'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'
import { PostBody } from './News'

type Tab = 'upcoming' | 'mine' | 'past'
const activities = (posts: Post[]) => posts.filter((p) => p.published && p.type === 'activity' && p.startsAt)
const isPast = (p: Post) => new Date(p.startsAt!).getTime() < Date.now()
const bySoonest = (a: Post, b: Post) => a.startsAt!.localeCompare(b.startsAt!)
export const upcoming = (posts: Post[]) => activities(posts).filter((p) => !isPast(p)).sort(bySoonest)

const isFull = (p: Post) => !!p.capacity && (p.joined ?? 0) >= p.capacity
function seats(p: Post) {
  if (p.joinedByMe) return 'أنت مسجّل'
  if (isPast(p)) return 'انتهى'
  if (isFull(p)) return 'اكتمل العدد'
  return p.capacity ? `المتبقي: ${p.capacity - (p.joined ?? 0)}` : 'التسجيل مفتوح'
}

const monthFmt = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { month: 'short' })

/** بطاقة على شكل تذكرة: التاريخ في الكعب، وشريط امتلاء المقاعد */
export function ActivityRow({ p, i = 0 }: { p: Post; i?: number }) {
  const d = new Date(p.startsAt!)
  const tone = toneAt(i)
  return (
    <Pop i={i}>
      <Link to={`/activities/${p.id}`} className={cx('flex items-stretch rounded-card transition hover:-translate-y-1 hover:-rotate-1 active:scale-[0.97]', tone.tint)}>
        <span className={cx('grid w-20 shrink-0 place-content-center border-e-2 border-dashed border-ink/20 py-5 text-center', tone.ink)} aria-hidden>
          <span className="text-3xl leading-none font-bold tabular-nums">{d.getDate()}</span>
          <span className="mt-1.5 text-xs font-semibold">{monthFmt.format(d)}</span>
        </span>
        <span className="min-w-0 flex-1 p-4">
          <span className="block leading-relaxed font-bold">{p.title}</span>
          <span className="sr-only">{fmtDay(p.startsAt!)}</span>
          <span className="block text-sm text-ink/80">
            {fmtTime(p.startsAt!)}
            {p.place && ` · ${p.place}`}
          </span>
          {!!p.capacity && <SeatBar p={p} fill={tone.fill} />}
          <span className={cx('mt-1.5 block text-xs font-semibold', tone.ink)}>{seats(p)}</span>
        </span>
      </Link>
    </Pop>
  )
}

function SeatBar({ p, fill }: { p: Post; fill: string }) {
  return (
    <span className="mt-3 block h-2 overflow-hidden rounded-full bg-ink/10" aria-hidden>
      <motion.span
        className={cx('block h-full rounded-full', fill)}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, ((p.joined ?? 0) / p.capacity!) * 100)}%` }}
        transition={{ type: 'spring', bounce: 0.3, duration: 1 }}
      />
    </span>
  )
}

export default function Activities() {
  const { posts } = useStore()
  const [tab, setTab] = useState<Tab>('upcoming')
  const all = activities(posts)
  const lists: Record<Tab, Post[]> = {
    upcoming: upcoming(posts),
    mine: all.filter((p) => p.joinedByMe).sort(bySoonest),
    past: all.filter(isPast).sort((a, b) => bySoonest(b, a)),
  }
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle section="activities"
        title="الأنشطة" subtitle="فعاليات وورش ورحلات للطلبة الدوليين" />
      <Segmented<Tab>
        label="تصفية الأنشطة"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'upcoming', label: 'القادمة', count: lists.upcoming.length },
          { value: 'mine', label: 'تسجيلاتي', count: lists.mine.length },
          { value: 'past', label: 'السابقة', count: lists.past.length },
        ]}
      />
      {lists[tab].length ? (
        <ul className="mt-4 space-y-3">
          {lists[tab].map((p, i) => (
            <ActivityRow key={p.id} p={p} i={i} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<CalendarDays size={28} />}
          title={tab === 'mine' ? 'لم تسجّل في نشاط بعد' : tab === 'past' ? 'لا توجد أنشطة سابقة' : 'لا توجد أنشطة قادمة'}
          text={tab === 'mine' ? 'سجّل في أي نشاط قادم وسيظهر هنا.' : undefined}
        />
      )}
    </div>
  )
}

/** ملف تقويم .ics يعمل مع تقويم الجوال وGoogle وOutlook (مدة افتراضية ساعتان) */
function downloadIcs(p: Post) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const esc = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
  const start = new Date(p.startsAt!)
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Yosr//Activities//AR',
    'BEGIN:VEVENT',
    `UID:activity-${p.id}@yosr`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + 2 * 3600_000))}`,
    `SUMMARY:${esc(p.title)}`,
    `LOCATION:${esc(p.place ?? '')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `yosr-${p.id}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ActivityPage() {
  const { id } = useParams()
  const { posts, run } = useStore()
  const toast = useToast()
  const p = activities(posts).find((x) => String(x.id) === id)
  if (!p) return <Navigate to="/activities" replace />
  const past = isPast(p)
  const full = isFull(p) && !p.joinedByMe
  return (
    <article className="mx-auto max-w-2xl">
      <PageTitle title={p.title} subtitle={seats(p)} />
      <dl className="mb-8 border-t border-ink/8">
        <InfoRow label="اليوم" value={fmtDay(p.startsAt!)} />
        <InfoRow label="الوقت" value={fmtTime(p.startsAt!)} />
        <InfoRow label="المكان" value={p.place ?? ''} />
        <InfoRow label="المسجّلون" value={p.capacity ? `${p.joined ?? 0} من ${p.capacity}` : String(p.joined ?? 0)} />
      </dl>
      {!!p.capacity && <div className="mb-8"><SeatBar p={p} fill="bg-ksu" /></div>}
      <PostBody p={p} />
      {!past && (
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Btn
            tone={p.joinedByMe ? 'ghost' : 'ksu'}
            disabled={full}
            className="flex-1"
            onClick={(e) => {
              if (!p.joinedByMe) celebrate(e.currentTarget)
              run((api) => api.toggleJoin(p.id))
              toast(p.joinedByMe ? 'أُلغي تسجيلك' : 'تم تسجيلك في النشاط')
            }}
          >
            {p.joinedByMe ? 'إلغاء التسجيل' : full ? 'اكتمل العدد' : 'سجّل في النشاط'}
          </Btn>
          <Btn tone="ghost" className="flex-1" onClick={() => downloadIcs(p)}>
            <CalendarPlus size={18} aria-hidden /> أضف إلى التقويم
          </Btn>
        </div>
      )}
    </article>
  )
}
