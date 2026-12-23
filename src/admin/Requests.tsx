import { LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Btn, cx, EmptyState, Field, inputCls, List, PageTitle, Segmented, Sheet, StatusBadge, tones } from '../components/ui'
import { depts, offices, staff, staffName, type OfficeId } from '../data/departments'
import { serviceById } from '../data/services'
import type { DeptId, RequestStatus, StudentRequest } from '../data/types'
import { deptOfRequest, isConfidential, overdueBy, useAccess } from '../lib/access'
import { fmtDate, nDays, statusMeta } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'
import { TemplatePicker } from './Services'

type Tab = 'pending' | 'mine' | 'late' | 'all'
const tabIds: Tab[] = ['pending', 'mine', 'late', 'all']

export function RequestsAdmin() {
  const { requests, myTurn, isSuper, canRead, nameOf, dept, me, assigneeOf } = useAccess()
  const { run } = useStore()
  const toast = useToast()
  const [picked, setPicked] = useState<number[]>([])
  const [params, setParams] = useSearchParams()
  const tab = tabIds.find((t) => t === params.get('tab')) ?? 'pending'
  const office = (params.get('dept') ?? '') as OfficeId | ''
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState<number | null>(null)
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params)
    if (v) p.set(k, v)
    else p.delete(k)
    setParams(p, { replace: true })
  }

  const s = q.trim()
  const scope = requests
    .filter((r) => !office || deptOfRequest(r) === office || r.steps?.some((x) => x.dept === office))
    .filter((r) => !s || r.serviceName.includes(s) || String(r.id).includes(s) || (canRead(r) && nameOf(r).includes(s)))
    // الأكثر تأخرًا أولًا، ثم الأقدم
    .sort((a, b) => overdueBy(b) - overdueBy(a) || a.createdAt.localeCompare(b.createdAt))
  const lists: Record<Tab, StudentRequest[]> = {
    pending: scope.filter(myTurn),
    mine: scope.filter((r) => myTurn(r) && !!me && assigneeOf(r) === me),
    late: scope.filter((r) => myTurn(r) && overdueBy(r) > 0),
    all: [...scope].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }
  const selected = requests.find((r) => r.id === openId)
  // التحديد يخص ما هو ظاهر الآن فقط
  const chosen = lists[tab].filter((r) => picked.includes(r.id) && myTurn(r))
  const startable = chosen.filter((r) => r.status === 'submitted' && !r.steps)

  return (
    <>
      <PageTitle back={false} title="الطلبات" subtitle="المتأخر أولًا. قرارك وملاحظتك يصلان إلى الطالب فورًا" />
      <div className="mb-3 flex flex-col gap-3 sm:flex-row">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث في الطلبات" placeholder="اسم الطالب أو الخدمة أو رقم الطلب" className={cx(inputCls, 'flex-1')} />
        {isSuper && (
          <select value={office} onChange={(e) => set('dept', e.target.value)} aria-label="الإدارة" className={cx(inputCls, 'sm:w-56')}>
            <option value="">كل الإدارات</option>
            {offices.map((d) => (
              <option key={d} value={d}>
                {depts[d].name}
              </option>
            ))}
          </select>
        )}
      </div>
      <Segmented<Tab>
        label="تصفية الطلبات"
        value={tab}
        onChange={(v) => set('tab', v)}
        items={[
          { value: 'pending', label: isSuper ? 'مفتوحة' : 'تنتظر قرارك', count: lists.pending.length },
          ...(me ? [{ value: 'mine' as const, label: 'المسندة لي', count: lists.mine.length }] : []),
          { value: 'late', label: 'متأخرة', count: lists.late.length },
          { value: 'all', label: 'الكل', count: lists.all.length },
        ]}
      />
      {!isSuper && chosen.length > 0 && (
        <div className="sticky top-17 z-20 mt-4 flex flex-wrap items-center gap-2 rounded-card bg-sky p-3">
          <b className="px-2 text-sm">المحدد: {chosen.length}</b>
          <select
            aria-label="إسناد المحدد إلى"
            value=""
            onChange={(e) => {
              run((api) => api.assign(chosen.map((r) => r.id), dept, e.target.value))
              toast(`أُسند المحدد إلى ${staffName(e.target.value)}`)
              setPicked([])
            }}
            className={cx(inputCls, 'w-auto flex-1')}
          >
            <option value="" disabled>
              إسناد إلى
            </option>
            {staff.filter((x) => x.dept === dept).map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
          {startable.length > 0 && (
            <Btn
              onClick={() => {
                run((api) => startable.forEach((r) => api.setRequestStatus(r.id, 'in_review')))
                toast('بدأت دراسة الطلبات ووصل الإشعار إلى أصحابها')
                setPicked([])
              }}
            >
              بدء الدراسة ({startable.length})
            </Btn>
          )}
        </div>
      )}
      <div className="mt-4">
        {lists[tab].length ? (
          <List>
            {lists[tab].map((r) => {
              const late = myTurn(r) ? overdueBy(r) : 0
              return (
                <li key={r.id} className="flex items-center">
                  {!isSuper && myTurn(r) && (
                    <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
                      <span className="sr-only">تحديد الطلب {r.id}</span>
                      <input type="checkbox" className="size-5 accent-ksu" checked={picked.includes(r.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, r.id] : picked.filter((x) => x !== r.id))} />
                    </label>
                  )}
                  <button onClick={() => setOpenId(r.id)} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-3 text-start hover:bg-ink/[0.02]">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{r.serviceName}</span>
                      <span className="text-xs text-muted">
                        {canRead(r) ? nameOf(r) : 'طلب سري'} · <span dir="ltr">#{r.id}</span> · {isSuper ? depts[deptOfRequest(r)].name : fmtDate(r.createdAt)}
                        {myTurn(r) && canRead(r) && ` · ${staffName(assigneeOf(r)) ?? 'بلا مسؤول'}`}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1">
                      <StatusBadge status={r.status} />
                      {late > 0 && <span className="text-xs font-bold text-bad-ink">متأخر {nDays(late)}</span>}
                    </span>
                  </button>
                </li>
              )
            })}
          </List>
        ) : (
          <EmptyState pose={s ? 'think' : 'celebrate'} title={s ? 'لا توجد نتائج' : tab === 'late' ? 'لا يوجد أي تأخير' : tab === 'mine' ? 'لا يوجد طلب مسند إليك' : 'لا توجد طلبات معلّقة'} />
        )}
      </div>
      <Sheet open={!!selected} onClose={() => setOpenId(null)} title={selected?.serviceName}>
        {selected && <RequestPanel key={selected.id} r={selected} onClose={() => setOpenId(null)} />}
      </Sheet>
    </>
  )
}

export function RequestPanel({ r, onClose }: { r: StudentRequest; onClose: () => void }) {
  const { dept, isSuper, can, canRead, nameOf, myTurn, assigneeOf } = useAccess()
  const { student, run } = useStore()
  const assignFor: DeptId = isSuper ? deptOfRequest(r) : dept
  const fields = serviceById(r.serviceId)?.fields

  if (!canRead(r))
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <LockKeyhole size={32} className="text-ksu-ink" aria-hidden />
        <p className="font-bold">طلب سري</p>
        <p className="max-w-xs text-sm leading-relaxed text-muted">
          اسم الطالب وتفاصيل طلبه تظهر لإدارة {depts[deptOfRequest(r)].name} فقط. تصلك حالته ومدة تأخره دون محتواه.
        </p>
        <StatusBadge status={r.status} />
      </div>
    )

  return (
    <div className="space-y-6 pb-4">
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <StatusBadge status={r.status} />
        {can('students') ? (
          <Link to={`/admin/students?id=${r.student?.id ?? student?.id}`} onClick={onClose} className="inline-flex min-h-11 items-center font-bold text-ksu-ink underline-offset-4 hover:underline">
            {nameOf(r)}
          </Link>
        ) : (
          nameOf(r)
        )}
        {r.student && ` · ${r.student.country} · ${r.student.college}`} · <span dir="ltr">#{r.id}</span>
      </p>
      {myTurn(r) && (
        <Field label="المسؤول عن الطلب">
          {(p) => (
            <select {...p} value={assigneeOf(r) ?? ''} onChange={(e) => run((api) => api.assign([r.id], assignFor, e.target.value || undefined))}>
              <option value="">بلا مسؤول</option>
              {staff.filter((x) => x.dept === assignFor).map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}
      {r.answers && Object.keys(r.answers).length > 0 && (
        <dl className="divide-y divide-ink/8 border-y border-ink/8 text-sm">
          {Object.entries(r.answers).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3">
              <dt className="shrink-0 text-muted">{fields?.find((f) => f.key === k)?.label ?? k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {r.steps && (
        <section>
          <h3 className="mb-2 text-sm font-bold">موافقات الإدارات</h3>
          <ul className="space-y-2">
            {r.steps.map((s) => (
              <li key={s.dept} className={cx('rounded-xl px-4 py-2.5 text-sm', s.status === 'done' ? tones.ok : s.status === 'blocked' ? tones.bad : 'bg-ink/5')}>
                <span className="flex justify-between gap-3">
                  <b>{depts[s.dept].name}</b>
                  <span>{s.status === 'done' ? 'وافقت' : s.status === 'blocked' ? 'تنتظر الطالب' : 'لم تقرر بعد'}</span>
                </span>
                {s.note && <span className="block text-xs">{s.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <ol className="space-y-3 text-sm">
        {r.events.map((e, i) => (
          <li key={i}>
            <span className="font-semibold">{e.title}</span> <span className="text-xs text-muted">{fmtDate(e.at)}</span>
            {e.note && <p className="text-muted">{e.note}</p>}
          </li>
        ))}
      </ol>

      {r.steps ? myTurn(r) && !isSuper && <StepDecision r={r} onDone={onClose} /> : r.status !== 'withdrawn' && <Decision r={r} onDone={onClose} />}
      <InternalNotes r={r} />
      {!r.steps && !isConfidential(r) && myTurn(r) && <Transfer r={r} from={dept} onDone={onClose} />}
    </div>
  )
}

/** قرار إدارة واحدة ضمن طلب يمر على عدة إدارات */
function StepDecision({ r, onDone }: { r: StudentRequest; onDone: () => void }) {
  const { dept, name, nameOf } = useAccess()
  const { run } = useStore()
  const toast = useToast()
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  const decide = (ok: boolean) => {
    if (!ok && !note.trim()) return setTried(true)
    run((api) => api.decideStep(r.id, dept, ok, note.trim()))
    toast(ok ? 'سُجّلت موافقة إدارتك' : 'وصل المطلوب إلى الطالب')
    onDone()
  }
  return (
    <section className="space-y-4 rounded-card bg-sky p-5">
      <h3 className="font-bold">قرار {name}</h3>
      <TemplatePicker dept={dept} name={nameOf(r)} onPick={setNote} />
      <Field label="ملاحظة للطالب" hint="إلزامية إذا كان على الطالب إجراء" error={tried && !note.trim() && 'اكتب المطلوب من الطالب بوضوح'}>
        {(p) => <textarea {...p} rows={2} className={cx(p.className, 'py-3')} value={note} onChange={(e) => setNote(e.target.value)} />}
      </Field>
      <div className="flex gap-3">
        <Btn className="flex-1" onClick={() => decide(true)}>
          موافقة
        </Btn>
        <Btn tone="ghost" className="flex-1" onClick={() => decide(false)}>
          يلزم إجراء
        </Btn>
      </div>
    </section>
  )
}

const decisions: RequestStatus[] = ['in_review', 'awaiting_payment', 'approved', 'returned', 'rejected']

function Decision({ r, onDone }: { r: StudentRequest; onDone: () => void }) {
  const { nameOf } = useAccess()
  const { run } = useStore()
  const toast = useToast()
  const [status, setStatus] = useState<RequestStatus | ''>('')
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  // الطالب يحتاج سببًا واضحًا عند الرفض أو الإعادة
  const needsNote = status === 'rejected' || status === 'returned'
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!status || (needsNote && !note.trim())) return
        run((api) => api.setRequestStatus(r.id, status, note.trim()))
        toast('حُدّثت الحالة ووصل الإشعار إلى الطالب')
        onDone()
      }}
    >
      <Field label="الحالة الجديدة" error={tried && !status && 'اختر الحالة'}>
        {(p) => (
          <select {...p} value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)}>
            <option value="" disabled>
              اختر
            </option>
            {decisions
              .filter((s) => s !== r.status)
              .map((s) => (
                <option key={s} value={s}>
                  {statusMeta[s].label}
                </option>
              ))}
          </select>
        )}
      </Field>
      <TemplatePicker dept={deptOfRequest(r)} name={nameOf(r)} onPick={setNote} />
      <Field label={needsNote ? 'السبب' : 'ملاحظة للطالب (اختياري)'} error={tried && needsNote && !note.trim() && 'اكتب السبب ليعرف الطالب ما المطلوب'}>
        {(p) => <textarea {...p} rows={3} className={cx(p.className, 'py-3')} value={note} onChange={(e) => setNote(e.target.value)} />}
      </Field>
      <Btn type="submit" className="w-full">
        حفظ وإشعار الطالب
      </Btn>
    </form>
  )
}

function InternalNotes({ r }: { r: StudentRequest }) {
  const { run } = useStore()
  const [text, setText] = useState('')
  return (
    <section className="space-y-3 border-t border-ink/8 pt-5">
      <h3 className="text-sm font-bold">ملاحظات داخلية (لا يراها الطالب)</h3>
      {r.internalNotes?.map((n, i) => (
        <p key={i} className="rounded-xl bg-warn-50 px-4 py-2.5 text-sm leading-relaxed">
          <b className="block text-xs text-warn-ink">
            {depts[n.dept].name} · {fmtDate(n.at)}
          </b>
          {n.text}
        </p>
      ))}
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          run((api) => api.addInternalNote(r.id, text.trim()))
          setText('')
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="ملاحظة داخلية جديدة" placeholder="اكتب ملاحظة لزملائك" className={cx(inputCls, 'min-w-0 flex-1')} />
        <Btn type="submit" tone="ghost" disabled={!text.trim()}>
          إضافة
        </Btn>
      </form>
    </section>
  )
}

function Transfer({ r, from, onDone }: { r: StudentRequest; from: string; onDone: () => void }) {
  const { run } = useStore()
  const toast = useToast()
  const [to, setTo] = useState<OfficeId | ''>('')
  const [reason, setReason] = useState('')
  const [tried, setTried] = useState(false)
  return (
    <details className="border-t border-ink/8 pt-3">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-bold text-ksu-ink">تحويل إلى إدارة أخرى</summary>
      <form
        noValidate
        className="space-y-4 pt-2"
        onSubmit={(e) => {
          e.preventDefault()
          setTried(true)
          if (!to || !reason.trim()) return
          run((api) => api.transferRequest(r.id, to, reason.trim()))
          toast(`حُوّل الطلب إلى ${depts[to].name}`)
          onDone()
        }}
      >
        <Field label="الإدارة" error={tried && !to && 'اختر الإدارة'}>
          {(p) => (
            <select {...p} value={to} onChange={(e) => setTo(e.target.value as OfficeId)}>
              <option value="" disabled>
                اختر
              </option>
              {offices
                .filter((d) => d !== from && d !== deptOfRequest(r))
                .map((d) => (
                  <option key={d} value={d}>
                    {depts[d].name}
                  </option>
                ))}
            </select>
          )}
        </Field>
        <Field label="سبب التحويل" hint="يظهر للإدارة المستلمة فقط" error={tried && !reason.trim() && 'اكتب السبب'}>
          {(p) => <input {...p} type="text" value={reason} onChange={(e) => setReason(e.target.value)} />}
        </Field>
        <Btn type="submit" tone="ghost" className="w-full">
          تحويل الطلب
        </Btn>
      </form>
    </details>
  )
}
