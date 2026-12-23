import { CalendarPlus, Flag, MapPin, Plus } from 'lucide-react'
import { useState } from 'react'
import { actionCls, Avatar, Btn, ConfirmBtn, cx, EmptyState, Field, Pop, Sheet } from '../components/ui'
import type { Meetup } from '../data/types'
import { celebrate } from '../lib/celebrate'
import { fmtDay, fmtTime, plural } from '../lib/format'
import { downloadIcs } from '../lib/ics'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'

export const openMeetups = (list: Meetup[]) => list.filter((m) => !m.cancelled && new Date(m.startsAt).getTime() > Date.now()).sort((a, b) => a.startsAt.localeCompare(b.startsAt))

const nPeople = (n: number) => plural(n, ['', 'شخص واحد', 'شخصين', 'أشخاص', 'شخصًا'])

function state(m: Meetup) {
  const left = m.min - m.going.length
  if (left > 0) return { text: `يتأكد بانضمام ${nPeople(left)}`, sure: false }
  if (m.going.length >= m.capacity) return { text: 'مؤكد، واكتمل العدد', sure: true }
  return { text: 'مؤكد', sure: true }
}

export function MeetupCard({ m, i = 0 }: { m: Meetup; i?: number }) {
  const { run } = useStore()
  const toast = useToast()
  const s = state(m)
  const full = m.going.length >= m.capacity && !m.joinedByMe
  return (
    <Pop i={i} className="rounded-card bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <h3 className="leading-relaxed font-bold">{m.title}</h3>
        <span className={cx('shrink-0 rounded-full px-3 py-1 text-xs font-bold', s.sure ? 'bg-ok-50 text-ok-ink' : 'bg-ink/5 text-ink/80')}>{s.text}</span>
      </div>
      <p className="mt-1 text-sm text-ink/80">
        {fmtDay(m.startsAt)}، {fmtTime(m.startsAt)}
      </p>
      <p className="mt-0.5 flex items-center gap-1 text-sm text-ink/80">
        <MapPin size={14} aria-hidden /> {m.place}
      </p>
      {m.note && <p className="mt-2 text-sm leading-relaxed text-muted">{m.note}</p>}
      <div className="mt-3 flex items-center gap-2">
        <span className="flex -space-x-2 space-x-reverse" aria-hidden>
          {m.going.slice(0, 5).map((n, k) => (
            <span key={k} className="rounded-xl ring-2 ring-card">
              <Avatar name={n} size="sm" />
            </span>
          ))}
        </span>
        <span className="text-xs text-muted">
          {m.going.length} من {m.capacity} · ينظمه {m.host}
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {m.mine ? (
          <ConfirmBtn
            confirm="تأكيد إلغاء اللقاء"
            onConfirm={() => {
              run((api) => api.cancelMeetup(m.id))
              toast('أُلغي اللقاء')
            }}
          >
            إلغاء اللقاء
          </ConfirmBtn>
        ) : (
          <Btn
            tone={m.joinedByMe ? 'ghost' : 'ksu'}
            disabled={full}
            className="min-w-32"
            onClick={(e) => {
              if (!m.joinedByMe) celebrate(e.currentTarget, 14)
              run((api) => api.toggleMeetup(m.id))
              toast(m.joinedByMe ? 'اعتذرت عن اللقاء' : 'أنت معهم')
            }}
          >
            {m.joinedByMe ? 'أعتذر' : full ? 'اكتمل العدد' : 'أنا معكم'}
          </Btn>
        )}
        {m.joinedByMe && (
          <button onClick={() => downloadIcs(`yosr-meetup-${m.id}`, [{ uid: `meetup-${m.id}`, title: m.title, at: m.startsAt, place: m.place }])} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold hover:bg-ink/5">
            <CalendarPlus size={16} aria-hidden /> التقويم
          </button>
        )}
        {!m.mine && (
          <button
            disabled={m.reported}
            onClick={() => {
              run((api) => api.reportMeetup(m.id))
              toast('وصل بلاغك إلى المشرفين')
            }}
            className="ms-auto inline-flex min-h-11 items-center gap-1.5 text-xs text-muted hover:text-ink"
          >
            <Flag size={14} aria-hidden /> {m.reported ? 'تم الإبلاغ' : 'إبلاغ'}
          </button>
        )}
      </div>
    </Pop>
  )
}

export function Meetups() {
  const { meetups, run } = useStore()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const list = openMeetups(meetups)
  return (
    <>
      <div className="mt-5 mb-4 flex items-center justify-between gap-4">
        <p className="text-sm leading-relaxed text-muted">لقاءات صغيرة ينظمها الطلاب داخل الجامعة. لا ينعقد اللقاء حتى يكتمل الحد الأدنى.</p>
        <button onClick={() => setOpen(true)} className={cx(actionCls, 'shrink-0')}>
          <Plus size={18} aria-hidden /> لقاء
        </button>
      </div>
      {list.length ? (
        <ul className="space-y-3">
          {list.map((m, i) => (
            <MeetupCard key={m.id} m={m} i={i} />
          ))}
        </ul>
      ) : (
        <EmptyState pose="sleep" title="لا توجد لقاءات قادمة" text="اقترح مذاكرة أو مباراة أو قهوة بعد المحاضرات." />
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title="لقاء جديد">
        <MeetupForm
          onSubmit={(m) => {
            run((api) => api.createMeetup(m))
            setOpen(false)
            toast('نُشر اللقاء')
          }}
        />
      </Sheet>
    </>
  )
}

function MeetupForm({ onSubmit }: { onSubmit: (m: Pick<Meetup, 'title' | 'startsAt' | 'place' | 'note' | 'min' | 'capacity'>) => void }) {
  const [title, setTitle] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [place, setPlace] = useState('')
  const [min, setMin] = useState('3')
  const [capacity, setCapacity] = useState('8')
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  const whole = (v: string, from: number, to: number) => Number.isInteger(+v) && +v >= from && +v <= to
  const errors = {
    title: !title.trim() && 'اكتب ماذا ستفعلون',
    startsAt: (!startsAt || new Date(startsAt).getTime() <= Date.now()) && 'اختر وقتًا قادمًا',
    place: !place.trim() && 'اكتب مكانًا واضحًا',
    min: !whole(min, 2, 30) && 'عدد من 2 إلى 30',
    capacity: !(whole(capacity, 2, 30) && +capacity >= +min) && 'لا يقل عن الحد الأدنى ولا يزيد على 30',
  }
  return (
    <form
      noValidate
      className="space-y-5 pb-4"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (Object.values(errors).some(Boolean)) return
        onSubmit({ title: title.trim(), startsAt: new Date(startsAt).toISOString(), place: place.trim(), note: note.trim() || undefined, min: +min, capacity: +capacity })
      }}
    >
      <Field label="ماذا ستفعلون؟" error={tried && errors.title}>
        {(p) => <input {...p} maxLength={80} placeholder="مذاكرة فيزياء، مباراة كرة، قهوة" value={title} onChange={(e) => setTitle(e.target.value)} />}
      </Field>
      <Field label="الموعد" error={tried && errors.startsAt}>
        {(p) => <input {...p} type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />}
      </Field>
      <Field label="المكان" error={tried && errors.place} hint="اختر مكانًا عامًا داخل الجامعة، لا غرفة سكن.">
        {(p) => <input {...p} maxLength={80} value={place} onChange={(e) => setPlace(e.target.value)} />}
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="ينعقد إذا وصلنا" error={tried && errors.min}>
          {(p) => <input {...p} type="number" min={2} max={30} value={min} onChange={(e) => setMin(e.target.value)} />}
        </Field>
        <Field label="أقصى عدد" error={tried && errors.capacity}>
          {(p) => <input {...p} type="number" min={2} max={30} value={capacity} onChange={(e) => setCapacity(e.target.value)} />}
        </Field>
      </div>
      <Field label="ملاحظة (اختياري)">{(p) => <input {...p} maxLength={140} placeholder="المستوى لا يهم، أحضر كتابك" value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
      <Btn type="submit" className="w-full">
        نشر اللقاء
      </Btn>
    </form>
  )
}
