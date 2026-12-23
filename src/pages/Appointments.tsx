import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import { actionCls, Btn, ChoiceChips, ConfirmBtn, cx, EmptyState, Field, List, PageTitle, Sheet } from '../components/ui'
import { depts, offices, type OfficeId } from '../data/departments'
import { fmtDay, fmtTime } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'

const HOURS = [9, 10, 11, 12, 13]

/** أيام العمل الخمسة القادمة (الأحد إلى الخميس) */
function workdays() {
  const out: Date[] = []
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  while (out.length < 5) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() < 5) out.push(new Date(d))
  }
  return out
}
const slot = (day: Date, hour: number) => {
  const d = new Date(day)
  d.setHours(hour)
  return d.toISOString()
}

export default function Appointments() {
  const { appointments, run } = useStore()
  const toast = useToast()
  const [booking, setBooking] = useState(false)
  const mine = appointments.filter((a) => !a.student).sort((a, b) => a.at.localeCompare(b.at))
  const active = mine.filter((a) => a.status === 'booked')
  const past = mine.filter((a) => a.status !== 'booked')
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        section="appointments"
        title="مواعيدي"
        subtitle="احجز وقتك مع الإدارة بدل الانتظار"
        action={
          <button onClick={() => setBooking(true)} className={actionCls}>
            <Plus size={18} strokeWidth={3} aria-hidden /> حجز
          </button>
        }
      />
      {active.length ? (
        <List>
          {active.map((a) => (
            <li key={a.id} className="flex min-h-18 items-center gap-3 py-3">
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{depts[a.dept].name}</span>
                <span className="block text-sm">
                  {fmtDay(a.at)} · {fmtTime(a.at)}
                </span>
                <span className="block text-sm text-muted">{a.topic}</span>
              </span>
              <ConfirmBtn
                confirm="تأكيد الإلغاء"
                onConfirm={() => {
                  run((api) => api.cancelBooking(a.id))
                  toast('أُلغي الموعد')
                }}
              >
                إلغاء
              </ConfirmBtn>
            </li>
          ))}
        </List>
      ) : (
        <EmptyState pose="wave" title="لا توجد مواعيد قادمة" text="اختر الإدارة والوقت المناسب، ويصل موعدك إليها مباشرة." action={<Btn onClick={() => setBooking(true)}>احجز موعدًا</Btn>} />
      )}
      {past.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-2 font-bold text-muted">السابقة</h2>
          <List>
            {past.map((a) => (
              <li key={a.id} className="flex justify-between gap-3 py-3 text-sm">
                <span>
                  {depts[a.dept].name} · {fmtDay(a.at)}
                </span>
                <span className="text-muted">{a.status === 'attended' ? 'تم الحضور' : 'ملغي'}</span>
              </li>
            ))}
          </List>
        </section>
      )}
      <Sheet open={booking} onClose={() => setBooking(false)} title="حجز موعد">
        <Booking onDone={() => setBooking(false)} />
      </Sheet>
    </div>
  )
}

function Booking({ onDone }: { onDone: () => void }) {
  const { appointments, run } = useStore()
  const toast = useToast()
  const [days] = useState(workdays)
  const [dept, setDept] = useState<OfficeId | ''>('')
  const [day, setDay] = useState(0)
  const [at, setAt] = useState('')
  const [topic, setTopic] = useState('')
  const [tried, setTried] = useState(false)
  const dayLabel = useId()
  const hourLabel = useId()
  const labels = days.map((d) => fmtDay(d.toISOString()))
  const taken = (iso: string) => appointments.some((a) => a.dept === dept && a.at === iso && a.status === 'booked')
  return (
    <form
      noValidate
      className="space-y-6 pb-4"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!dept || !at || !topic.trim()) return
        if (!run((api) => api.book(dept, at, topic.trim()))) {
          setAt('')
          return toast('حُجز هذا الوقت قبل لحظات، اختر وقتًا آخر')
        }
        toast('تم حجز موعدك')
        onDone()
      }}
    >
      <Field label="الإدارة" error={tried && !dept && 'اختر الإدارة'} hint={dept ? depts[dept].about : undefined}>
        {(p) => (
          <select
            {...p}
            value={dept}
            onChange={(e) => {
              setDept(e.target.value as OfficeId)
              setAt('')
            }}
          >
            <option value="" disabled>
              اختر
            </option>
            {offices.map((d) => (
              <option key={d} value={d}>
                {depts[d].name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <div>
        <div id={dayLabel} className="mb-2 text-sm font-semibold">
          اليوم
        </div>
        <ChoiceChips
          labelledBy={dayLabel}
          options={labels}
          value={labels[day]}
          onChange={(v) => {
            setDay(labels.indexOf(v))
            setAt('')
          }}
        />
      </div>
      <div>
        <div id={hourLabel} className="mb-2 text-sm font-semibold">
          الوقت
        </div>
        <div role="radiogroup" aria-labelledby={hourLabel} className="flex flex-wrap gap-2">
          {HOURS.map((h) => {
            const iso = slot(days[day], h)
            const busy = taken(iso)
            return (
              <button
                key={h}
                type="button"
                role="radio"
                aria-checked={at === iso}
                disabled={busy}
                onClick={() => setAt(iso)}
                className={cx('min-h-11 rounded-xl border px-4 text-sm font-semibold tabular-nums transition disabled:line-through disabled:opacity-50', at === iso ? 'border-ksu bg-ksu text-white' : 'border-ink/15 bg-card hover:border-ksu/60')}
              >
                {fmtTime(iso)}
                {busy && <span className="sr-only"> محجوز</span>}
              </button>
            )
          })}
        </div>
        {tried && !at && <p className="mt-1.5 text-xs font-semibold text-bad-ink">اختر الوقت</p>}
      </div>
      <Field label="سبب الموعد" error={tried && !topic.trim() && 'اكتب السبب ليستعد الموظف'}>
        {(p) => <input {...p} type="text" maxLength={120} value={topic} onChange={(e) => setTopic(e.target.value)} />}
      </Field>
      <Btn type="submit" className="w-full">
        تأكيد الحجز
      </Btn>
    </form>
  )
}
