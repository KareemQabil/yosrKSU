import { useState } from 'react'
import { Btn, ConfirmBtn, cx, EmptyState, Field, List, PageTitle, Segmented, Sheet, StatusBadge } from '../components/ui'
import { serviceById } from '../data/services'
import type { CareTicket, Idea, IdeaStatus, RequestStatus, StudentRequest, Topic } from '../data/types'
import { fmtDate, fmtTime, nReplies, nVotes, relative, statusMeta } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'
import { ideaStatus } from '../pages/Ideas'
import { isReported, needsDecision, needsReply } from './Admin'

const rowBtn = 'min-h-11 rounded-xl px-3 text-sm font-semibold hover:bg-ink/5'

// ── الطلبات ────────────────────────────────────────────────────────

export function RequestsAdmin() {
  const { requests, run } = useStore()
  const toast = useToast()
  const [tab, setTab] = useState<'pending' | 'all'>('pending')
  const [openId, setOpenId] = useState<number | null>(null)
  const pending = requests.filter(needsDecision)
  const list = tab === 'pending' ? pending : requests
  const selected = requests.find((r) => r.id === openId)
  return (
    <>
      <PageTitle back={false} title="الطلبات" subtitle="قرارك وملاحظتك يصلان إلى الطالب فورًا" />
      <Segmented
        label="تصفية الطلبات"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'pending', label: 'تنتظر قرارًا', count: pending.length },
          { value: 'all', label: 'الكل', count: requests.length },
        ]}
      />
      <div className="mt-4">
        {list.length ? (
          <List>
            {list.map((r) => (
              <li key={r.id}>
                <button onClick={() => setOpenId(r.id)} className="flex min-h-16 w-full items-center gap-3 py-3 text-start hover:bg-ink/[0.02]">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{r.serviceName}</span>
                    <span className="text-xs text-muted">
                      <span dir="ltr">#{r.id}</span> · {fmtDate(r.createdAt)}
                    </span>
                  </span>
                  <StatusBadge status={r.status} />
                </button>
              </li>
            ))}
          </List>
        ) : (
          <EmptyState title="لا توجد طلبات معلّقة" text="كل الطلبات تمت مراجعتها." />
        )}
      </div>
      <Sheet open={!!selected} onClose={() => setOpenId(null)} title={selected?.serviceName}>
        {selected && (
          <Decision
            key={selected.id}
            r={selected}
            onSave={(status, note) => {
              run((api) => api.setRequestStatus(selected.id, status, note))
              setOpenId(null)
              toast('حُدّثت الحالة ووصل الإشعار إلى الطالب')
            }}
          />
        )}
      </Sheet>
    </>
  )
}

const decisions: RequestStatus[] = ['in_review', 'awaiting_payment', 'approved', 'returned', 'rejected']

function Decision({ r, onSave }: { r: StudentRequest; onSave: (s: RequestStatus, note: string) => void }) {
  const { student } = useStore()
  const [status, setStatus] = useState<RequestStatus | ''>('')
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  const fields = serviceById(r.serviceId)?.fields
  // الطالب يحتاج سببًا واضحًا عند الرفض أو الإعادة
  const needsNote = status === 'rejected' || status === 'returned'
  return (
    <div className="space-y-6 pb-4">
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <StatusBadge status={r.status} /> {student?.name} · <span dir="ltr">#{r.id}</span>
      </p>
      {r.answers && Object.keys(r.answers).length > 0 && (
        <dl className="divide-y divide-ink/8 border-y border-ink/8 text-sm">
          {Object.entries(r.answers).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3">
              <dt className="text-muted">{fields?.find((f) => f.key === k)?.label ?? k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <ol className="space-y-3 text-sm">
        {r.events.map((e, i) => (
          <li key={i}>
            <span className="font-semibold">{e.title}</span> <span className="text-xs text-muted">{fmtDate(e.at)}</span>
            {e.note && <p className="text-muted">{e.note}</p>}
          </li>
        ))}
      </ol>
      <form
        noValidate
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          setTried(true)
          if (status && (!needsNote || note.trim())) onSave(status, note.trim())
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
        <Field label={needsNote ? 'السبب' : 'ملاحظة للطالب (اختياري)'} error={tried && needsNote && !note.trim() && 'اكتب السبب ليعرف الطالب ما المطلوب'}>
          {(p) => <textarea {...p} rows={3} className={cx(p.className, 'py-3')} value={note} onChange={(e) => setNote(e.target.value)} />}
        </Field>
        <Btn type="submit" className="w-full">
          حفظ وإشعار الطالب
        </Btn>
      </form>
    </div>
  )
}

// ── العناية بالمستفيدين ──────────────────────────────────────────────

export function CareInbox() {
  const { tickets } = useStore()
  const [openId, setOpenId] = useState<number | null>(null)
  const list = [...tickets].sort((a, b) => Number(needsReply(b)) - Number(needsReply(a)))
  const selected = tickets.find((t) => t.id === openId)
  return (
    <>
      <PageTitle back={false} title="العناية بالمستفيدين" subtitle="المحادثات التي تنتظر ردًا تظهر أولًا" />
      <List>
        {list.map((t) => (
          <li key={t.id}>
            <button onClick={() => setOpenId(t.id)} className="flex min-h-16 w-full items-center gap-3 py-3 text-start hover:bg-ink/[0.02]">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{t.subject}</span>
                <span className="block truncate text-sm text-muted">{t.messages.at(-1)?.text}</span>
              </span>
              <span className={cx('shrink-0 text-xs font-semibold', needsReply(t) ? 'text-bad-ink' : 'text-muted')}>{t.status === 'closed' ? 'مغلقة' : needsReply(t) ? 'تنتظر ردًا' : 'تم الرد'}</span>
            </button>
          </li>
        ))}
      </List>
      <Sheet open={!!selected} onClose={() => setOpenId(null)} title={selected?.subject}>
        {selected && <TicketThread t={selected} />}
      </Sheet>
    </>
  )
}

function TicketThread({ t }: { t: CareTicket }) {
  const { run } = useStore()
  const [text, setText] = useState('')
  const who = { student: 'الطالب', staff: 'الإدارة', bot: 'المساعد الآلي' }
  return (
    <div className="space-y-5 pb-4">
      <ol className="space-y-3" role="log" aria-label="الرسائل">
        {t.messages.map((m) => (
          <li key={m.id} className={cx('w-fit max-w-[88%] rounded-card px-4 py-3 text-sm leading-relaxed', m.from === 'staff' ? 'ms-auto bg-sky' : 'bg-ink/5')}>
            <b className="block text-xs">
              {who[m.from]} · {fmtTime(m.at)}
            </b>
            {m.text}
          </li>
        ))}
      </ol>
      {t.status !== 'closed' && (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (!text.trim()) return
            run((api) => api.staffReply(t.id, text.trim()))
            setText('')
          }}
        >
          <Field label="ردك">{(p) => <textarea {...p} rows={3} className={cx(p.className, 'py-3')} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
          <div className="flex gap-3">
            <Btn type="submit" disabled={!text.trim()} className="flex-1">
              إرسال
            </Btn>
            <ConfirmBtn confirm="تأكيد الإغلاق" onConfirm={() => run((api) => api.closeTicket(t.id))}>
              إغلاق المحادثة
            </ConfirmBtn>
          </div>
        </form>
      )}
    </div>
  )
}

// ── المنتدى ────────────────────────────────────────────────────────

export function Forum() {
  const { topics } = useStore()
  const [tab, setTab] = useState<'reported' | 'all' | 'hidden'>(() => (topics.some(isReported) ? 'reported' : 'all'))
  const [openId, setOpenId] = useState<number | null>(null)
  const hasHidden = (t: Topic) => !!t.hidden || t.replies.some((r) => r.hidden)
  const lists = { reported: topics.filter(isReported), all: topics, hidden: topics.filter(hasHidden) }
  const selected = topics.find((t) => t.id === openId)
  return (
    <>
      <PageTitle back={false} title="المنتدى" subtitle="راجع البلاغات وثبّت المفيد وشارك باسم الإدارة" />
      <Segmented
        label="تصفية المواضيع"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'reported', label: 'بلاغات', count: lists.reported.length },
          { value: 'all', label: 'الكل', count: lists.all.length },
          { value: 'hidden', label: 'مخفي', count: lists.hidden.length },
        ]}
      />
      <div className="mt-4">
        {lists[tab].length ? (
          <List>
            {lists[tab].map((t) => (
              <li key={t.id}>
                <button onClick={() => setOpenId(t.id)} className="block min-h-16 w-full py-3 text-start hover:bg-ink/[0.02]">
                  <span className="block font-semibold">{t.title}</span>
                  <span className="text-xs text-muted">
                    {isReported(t) && <b className="text-bad-ink">بلاغ · </b>}
                    {t.hidden && 'مخفي · '}
                    {t.category} · {t.author} · {nReplies(t.replies.length)} · {relative(t.at)}
                  </span>
                </button>
              </li>
            ))}
          </List>
        ) : (
          <EmptyState title={tab === 'reported' ? 'لا توجد بلاغات' : 'لا يوجد شيء هنا'} />
        )}
      </div>
      <Sheet open={!!selected} onClose={() => setOpenId(null)} title={selected?.title}>
        {selected && <Moderate t={selected} onDeleted={() => setOpenId(null)} />}
      </Sheet>
    </>
  )
}

function Moderate({ t, onDeleted }: { t: Topic; onDeleted: () => void }) {
  const { run } = useStore()
  const toast = useToast()
  const [text, setText] = useState('')
  return (
    <div className="space-y-6 pb-4">
      <div>
        <p className="text-xs text-muted">
          {t.author} · {t.category}
        </p>
        <p className="mt-2 leading-relaxed whitespace-pre-line">{t.body}</p>
      </div>
      {t.reported && (
        <div className="flex items-center gap-3 rounded-2xl bg-bad-50 px-4 py-2 text-sm">
          <span className="flex-1">أبلغ طالب عن هذا الموضوع.</span>
          <button className={rowBtn} onClick={() => run((api) => api.moderateTopic(t.id, { reported: false }))}>
            تجاهل البلاغ
          </button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button className={cx(rowBtn, 'bg-ink/5')} onClick={() => run((api) => api.moderateTopic(t.id, { hidden: !t.hidden, reported: false }))}>
          {t.hidden ? 'إظهار' : 'إخفاء'}
        </button>
        <button className={cx(rowBtn, 'bg-ink/5')} onClick={() => run((api) => api.moderateTopic(t.id, { pinned: !t.pinned }))}>
          {t.pinned ? 'إلغاء التثبيت' : 'تثبيت'}
        </button>
        <button className={cx(rowBtn, 'bg-ink/5')} onClick={() => run((api) => api.moderateTopic(t.id, { locked: !t.locked }))}>
          {t.locked ? 'فتح الردود' : 'إغلاق الردود'}
        </button>
        <ConfirmBtn
          confirm="تأكيد الحذف النهائي"
          onConfirm={() => {
            run((api) => api.deleteTopic(t.id))
            onDeleted()
            toast('حُذف الموضوع')
          }}
        >
          حذف
        </ConfirmBtn>
      </div>
      {t.replies.length > 0 && (
        <List>
          {t.replies.map((r) => (
            <li key={r.id} className="py-3 text-sm">
              <div className="flex items-center gap-2">
                <b className="flex-1">
                  {r.author}
                  {r.reported && <span className="text-bad-ink"> · بلاغ</span>}
                  {r.hidden && <span className="font-medium text-muted"> · مخفي</span>}
                </b>
                {r.reported && (
                  <button className={rowBtn} onClick={() => run((api) => api.moderateReply(t.id, r.id, { reported: false }))}>
                    تجاهل
                  </button>
                )}
                <button className={rowBtn} onClick={() => run((api) => api.moderateReply(t.id, r.id, { hidden: !r.hidden, reported: false }))}>
                  {r.hidden ? 'إظهار' : 'إخفاء'}
                </button>
              </div>
              <p className="leading-relaxed">{r.text}</p>
            </li>
          ))}
        </List>
      )}
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          run((api) => api.reply(t.id, text.trim(), true))
          setText('')
        }}
      >
        <Field label="رد باسم الإدارة">{(p) => <textarea {...p} rows={3} className={cx(p.className, 'py-3')} value={text} onChange={(e) => setText(e.target.value)} />}</Field>
        <Btn type="submit" disabled={!text.trim()} className="w-full">
          نشر الرد
        </Btn>
      </form>
    </div>
  )
}

// ── الأفكار ────────────────────────────────────────────────────────

export function IdeasAdmin() {
  const { ideas, run } = useStore()
  const toast = useToast()
  const [openId, setOpenId] = useState<number | null>(null)
  const list = [...ideas].sort((a, b) => Number(b.status === 'new') - Number(a.status === 'new') || b.votes - a.votes)
  const selected = ideas.find((i) => i.id === openId)
  return (
    <>
      <PageTitle back={false} title="الأفكار" subtitle="الأفكار الجديدة أولًا، ثم الأعلى تصويتًا" />
      <List>
        {list.map((i) => (
          <li key={i.id}>
            <button onClick={() => setOpenId(i.id)} className="flex min-h-16 w-full items-center gap-3 py-3 text-start hover:bg-ink/[0.02]">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{i.title}</span>
                <span className="text-xs text-muted">
                  {nVotes(i.votes)} · {i.author}
                </span>
              </span>
              <span className={cx('shrink-0 text-xs font-semibold', ideaStatus[i.status].cls)}>{ideaStatus[i.status].label}</span>
            </button>
          </li>
        ))}
      </List>
      <Sheet open={!!selected} onClose={() => setOpenId(null)} title={selected?.title}>
        {selected && (
          <IdeaDecision
            key={selected.id}
            i={selected}
            onSave={(status, response) => {
              run((api) => api.setIdea(selected.id, status, response))
              setOpenId(null)
              toast('حُفظ الرد')
            }}
          />
        )}
      </Sheet>
    </>
  )
}

function IdeaDecision({ i, onSave }: { i: Idea; onSave: (s: IdeaStatus, response: string) => void }) {
  const [status, setStatus] = useState(i.status)
  const [response, setResponse] = useState(i.response ?? '')
  return (
    <form
      className="space-y-5 pb-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(status, response.trim())
      }}
    >
      <p className="leading-relaxed">{i.body}</p>
      <Field label="الحالة">
        {(p) => (
          <select {...p} value={status} onChange={(e) => setStatus(e.target.value as IdeaStatus)}>
            {(Object.keys(ideaStatus) as IdeaStatus[]).map((s) => (
              <option key={s} value={s}>
                {ideaStatus[s].label}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="رد الإدارة (يظهر للجميع)">{(p) => <textarea {...p} rows={3} className={cx(p.className, 'py-3')} value={response} onChange={(e) => setResponse(e.target.value)} />}</Field>
      <Btn type="submit" className="w-full">
        حفظ
      </Btn>
    </form>
  )
}
