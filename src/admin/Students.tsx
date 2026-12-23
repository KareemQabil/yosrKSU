import { useState } from 'react'
import { Btn, ConfirmBtn, cx, EmptyState, Field, List, PageTitle, Segmented, Sheet } from '../components/ui'
import { depts, offices, type OfficeId } from '../data/departments'
import type { CareTicket, Idea, IdeaStatus, Topic } from '../data/types'
import { deptOfTicket, needsReply, useAccess } from '../lib/access'
import { fmtTime, nReplies, nVotes, relative } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'
import { ideaStatus } from '../pages/Ideas'

export const isReported = (t: Topic) => !!t.reported || t.replies.some((r) => r.reported)

const rowBtn = 'min-h-11 rounded-xl px-3 text-sm font-semibold hover:bg-ink/5'

// ── العناية بالمستفيدين ──────────────────────────────────────────────

export function CareInbox() {
  const { tickets, nameOf, isSuper } = useAccess()
  const [openId, setOpenId] = useState<number | null>(null)
  const list = [...tickets].sort((a, b) => Number(needsReply(b)) - Number(needsReply(a)))
  const selected = tickets.find((t) => t.id === openId)
  return (
    <>
      <PageTitle back={false} title="المحادثات" subtitle="التي تنتظر ردًا تظهر أولًا" />
      {list.length === 0 && <EmptyState title="لا توجد محادثات لإدارتك" />}
      <List>
        {list.map((t) => (
          <li key={t.id}>
            <button onClick={() => setOpenId(t.id)} className="flex min-h-16 w-full items-center gap-3 py-3 text-start hover:bg-ink/[0.02]">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{t.subject}</span>
                <span className="block text-xs text-muted">
                  {nameOf(t)}
                  {isSuper && ` · ${depts[deptOfTicket(t)].name}`}
                </span>
                <span className="block truncate text-sm text-muted">{t.messages.findLast((m) => m.from !== 'bot')?.text}</span>
              </span>
              <span className={cx('shrink-0 text-xs font-semibold', needsReply(t) ? 'text-bad-ink' : 'text-muted')}>{t.status === 'closed' ? 'مغلقة' : needsReply(t) ? 'تنتظر ردًا' : 'تم الرد'}</span>
            </button>
          </li>
        ))}
      </List>
      <Sheet open={!!selected} onClose={() => setOpenId(null)} title={selected?.subject}>
        {selected && <TicketThread t={selected} onMoved={() => setOpenId(null)} />}
      </Sheet>
    </>
  )
}

function TicketThread({ t, onMoved }: { t: CareTicket; onMoved: () => void }) {
  const { run } = useStore()
  const toast = useToast()
  const owner = deptOfTicket(t)
  const [text, setText] = useState('')
  const who = { student: 'الطالب', staff: 'الإدارة', bot: 'المساعد الآلي' }
  return (
    <div className="space-y-5 pb-4">
      <div role="log" aria-label="الرسائل">
        <ol className="space-y-3">
        {t.messages.map((m) => (
          <li key={m.id} className={cx('w-fit max-w-[88%] rounded-card px-4 py-3 text-sm leading-relaxed', m.from === 'staff' ? 'ms-auto bg-sky' : 'bg-ink/5')}>
            <b className="block text-xs">
              {who[m.from]} · {fmtTime(m.at)}
            </b>
            {m.text}
          </li>
        ))}
      </ol>
      </div>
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
      {/* محادثات الإرشاد لا تُحوّل: قد تحوي ما كتبه الطالب للمرشد وحده */}
      {t.status !== 'closed' && owner !== 'health' && (
        <Field label="تحويل إلى إدارة أخرى">
          {(p) => (
            <select
              {...p}
              value=""
              onChange={(e) => {
                const to = e.target.value as OfficeId
                run((api) => api.transferTicket(t.id, to))
                toast(`حُوّلت المحادثة إلى ${depts[to].name}`)
                onMoved()
              }}
            >
              <option value="" disabled>
                اختر الإدارة
              </option>
              {offices
                .filter((d) => d !== owner)
                .map((d) => (
                  <option key={d} value={d}>
                    {depts[d].name}
                  </option>
                ))}
            </select>
          )}
        </Field>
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
          <EmptyState pose={tab === 'reported' ? 'celebrate' : 'sleep'} title={tab === 'reported' ? 'لا توجد بلاغات' : 'لا يوجد شيء هنا'} />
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
