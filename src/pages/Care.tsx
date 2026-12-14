import { ChevronLeft, Headset, MessageSquareText, Plus, Send } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Btn, Card, ChoiceChips, cx, EmptyState, PageTitle, Segmented, Sheet, Stars } from '../components/ui'
import type { CareTicket } from '../data/types'
import { fmtTime, relative } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'

type Tab = CareTicket['status']
const statusLabel: Record<Tab, string> = { active: 'نشطة', waiting: 'قيد الانتظار', closed: 'مغلقة' }
const topics = ['المكافآت', 'التأشيرات والإقامة', 'السكن الجامعي', 'مشكلة تقنية', 'أخرى']

export default function Care() {
  const { id } = useParams()
  const { tickets } = useStore()
  const t = tickets.find((x) => String(x.id) === id)
  return t ? <Chat t={t} /> : <TicketList />
}

function TicketList() {
  const { tickets, createTicket } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('active')
  const [compose, setCompose] = useState(false)
  const [topic, setTopic] = useState(topics[0])
  const [text, setText] = useState('')
  const [tried, setTried] = useState(false)
  const topicLabel = useId()
  const list = tickets.filter((t) => t.status === tab)

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="العناية بالمستفيدين"
        subtitle="تواصل مباشر مع موظفي الإدارة"
        action={
          <button onClick={() => setCompose(true)} className="inline-flex min-h-11 items-center gap-1 rounded-full bg-accent px-4 text-sm font-bold text-white hover:brightness-110">
            <Plus size={18} strokeWidth={3} aria-hidden /> محادثة
          </button>
        }
      />
      <Segmented<Tab>
        label="حالة المحادثات"
        value={tab}
        onChange={setTab}
        items={(['active', 'waiting', 'closed'] as Tab[]).map((s) => ({ value: s, label: statusLabel[s], count: tickets.filter((t) => t.status === s).length }))}
      />
      <div className="mt-5">
        {list.length === 0 ? (
          <EmptyState icon={<Headset size={28} />} title="لا توجد محادثات" text="ابدأ محادثة جديدة وسيتم الرد عليك في أقرب وقت." />
        ) : (
          <ul className="space-y-3">
            {list.map((t) => {
              const last = t.messages[t.messages.length - 1]
              return (
                <li key={t.id}>
                  <Link to={`/care/${t.id}`} className="block rounded-card">
                    <Card className="flex items-center gap-3 p-4 transition hover:shadow-md">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent/12 text-accent-ink" aria-hidden>
                        <MessageSquareText size={20} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{t.subject}</span>
                        <span className="mt-0.5 block truncate text-sm text-muted">{last?.text}</span>
                        <span className="mt-1 block text-xs text-muted">
                          <span dir="ltr" className="tabular-nums">
                            #{t.id}
                          </span>{' '}
                          · {t.category} · {relative(last?.at ?? t.createdAt)}
                        </span>
                      </span>
                      <ChevronLeft size={18} className="text-muted" aria-hidden />
                    </Card>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <Sheet open={compose} onClose={() => setCompose(false)} title="محادثة جديدة">
        <div className="space-y-5 pb-4">
          <div>
            <div id={topicLabel} className="mb-2 text-sm font-bold">
              الموضوع
            </div>
            <ChoiceChips options={topics} value={topic} onChange={setTopic} labelledBy={topicLabel} />
          </div>
          <div>
            <label htmlFor="care-msg" className="mb-2 block text-sm font-bold">
              رسالتك <span className="text-bad-ink">*</span>
            </label>
            <textarea
              id="care-msg"
              rows={4}
              value={text}
              aria-invalid={(tried && !text.trim()) || undefined}
              aria-describedby="care-hint"
              onChange={(e) => setText(e.target.value)}
              placeholder="اكتب رسالتك…"
              className={cx(
                'w-full rounded-3xl border-2 bg-card p-4 outline-none focus:border-accent focus:ring-4 focus:ring-accent/15',
                tried && !text.trim() ? 'border-bad-ink/70' : 'border-ink/15',
              )}
            />
            <p id="care-hint" className="mt-1.5 text-xs text-muted">
              إن كان لديك محادثة مفتوحة لنفس الموضوع، تابعها بدلاً من فتح محادثة جديدة.
            </p>
          </div>
          <Btn
            tone="accent"
            className="w-full"
            onClick={async () => {
              setTried(true)
              if (!text.trim()) return document.getElementById('care-msg')?.focus()
              const t = await createTicket(topic, topic, text.trim())
              setCompose(false)
              setText('')
              setTried(false)
              navigate(`/care/${t.id}`)
            }}
          >
            إرسال
          </Btn>
        </div>
      </Sheet>
    </div>
  )
}

function Chat({ t }: { t: CareTicket }) {
  const { sendMessage, rateTicket } = useStore()
  const toast = useToast()
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), [t.messages.length])
  const closed = t.status === 'closed'

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-13rem)] max-w-3xl flex-col">
      <PageTitle
        title={t.subject}
        subtitle={
          <>
            <span dir="ltr" className="tabular-nums">
              #{t.id}
            </span>{' '}
            · {t.category} · {statusLabel[t.status]}
          </>
        }
      />

      <div role="log" aria-live="polite" aria-label="الرسائل" className="flex-1 space-y-3 rounded-card bg-card/60 p-3 sm:p-4">
        {t.messages.map((m) => {
          const mine = m.from === 'student'
          return (
            <div key={m.id} className={cx('flex', mine ? 'justify-end' : 'justify-start')}>
              <div
                className={cx(
                  'max-w-[82%] rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed',
                  mine && 'rounded-tl-md bg-ksu text-white',
                  m.from === 'staff' && 'rounded-tr-md bg-card shadow-soft',
                  m.from === 'bot' && 'rounded-tr-md bg-ink/5',
                )}
              >
                <div className={cx('mb-0.5 text-xs font-bold', mine ? 'sr-only' : 'text-accent-ink')}>{mine ? 'أنت' : m.from === 'bot' ? 'المساعد الآلي' : 'موظف الإدارة'}</div>
                {m.text}
                <div className={cx('mt-1 text-xs', mine ? 'text-white/80' : 'text-muted')}>{fmtTime(m.at)}</div>
              </div>
            </div>
          )
        })}
        <div ref={end} />
      </div>

      {closed ? (
        <Card className="mt-4 flex flex-col items-center gap-2 p-5 text-center">
          <div className="font-bold">{t.rating ? 'شكراً لتقييمك 💙' : 'تم إغلاق المحادثة — قيّم الخدمة'}</div>
          <Stars
            label="تقييم المحادثة"
            value={t.rating}
            onChange={(n) => {
              rateTicket(t.id, n)
              toast('تم حفظ تقييمك')
            }}
          />
        </Card>
      ) : (
        <form
          className="sticky bottom-3 mt-4 flex items-center gap-2 rounded-full bg-card p-1.5 shadow-soft focus-within:ring-2 focus-within:ring-accent-ink"
          onSubmit={(e) => {
            e.preventDefault()
            if (!text.trim()) return
            sendMessage(t.id, text.trim())
            setText('')
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label="اكتب رسالة" placeholder="اكتب رسالة…" className="h-11 min-w-0 flex-1 bg-transparent px-4 outline-none" />
          <button disabled={!text.trim()} aria-label="إرسال" className="grid size-11 shrink-0 place-items-center rounded-full bg-ksu text-white transition disabled:opacity-40">
            <Send size={18} className="-scale-x-100" aria-hidden />
          </button>
        </form>
      )}
    </div>
  )
}
