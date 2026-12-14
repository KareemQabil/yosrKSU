import { ChevronLeft, Headset, MessageSquareText, Plus, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Btn, Card, cx, EmptyState, PageTitle, Segmented, Sheet, Stars } from '../components/ui'
import type { CareTicket } from '../data/types'
import { fmtTime, relative } from '../lib/format'
import { useStore } from '../lib/store'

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
  const list = tickets.filter((t) => t.status === tab)

  return (
    <div>
      <PageTitle
        title="العناية بالمستفيدين"
        subtitle="تواصل مباشر مع موظفي الإدارة"
        action={
          <button onClick={() => setCompose(true)} className="inline-flex items-center gap-1 rounded-full bg-accent px-4 py-2.5 text-sm font-bold text-white">
            <Plus size={18} strokeWidth={3} /> محادثة
          </button>
        }
      />
      <Segmented<Tab>
        value={tab}
        onChange={setTab}
        items={(['active', 'waiting', 'closed'] as Tab[]).map((s) => ({ value: s, label: statusLabel[s], count: tickets.filter((t) => t.status === s).length }))}
      />
      <div className="mt-4 space-y-3">
        {list.length === 0 && <EmptyState icon={<Headset size={28} />} title="لا توجد محادثات" text="ابدأ محادثة جديدة وسيتم الرد عليك في أقرب وقت." />}
        {list.map((t) => {
          const last = t.messages[t.messages.length - 1]
          return (
            <Link key={t.id} to={`/care/${t.id}`} className="block">
              <Card className="flex items-center gap-3 p-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent/10 text-accent">
                  <MessageSquareText size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-bold">{t.subject}</span>
                  </div>
                  <div className="mt-0.5 truncate text-sm text-muted">{last?.text}</div>
                  <div className="mt-1 text-xs text-muted">
                    <span dir="ltr">#{t.id}</span> · {t.category} · {relative(last?.at ?? t.createdAt)}
                  </div>
                </div>
                <ChevronLeft size={18} className="text-muted" />
              </Card>
            </Link>
          )
        })}
      </div>

      <Sheet open={compose} onClose={() => setCompose(false)} title="محادثة جديدة">
        <div className="space-y-4 pb-4">
          <div className="text-sm font-bold">الموضوع</div>
          <div className="flex flex-wrap gap-2">
            {topics.map((x) => (
              <button
                key={x}
                onClick={() => setTopic(x)}
                className={cx('rounded-full border-2 px-4 py-2 text-sm font-semibold', topic === x ? 'border-accent bg-accent text-white' : 'border-black/10 bg-white')}
              >
                {x}
              </button>
            ))}
          </div>
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب رسالتك…"
            className="w-full rounded-3xl border-2 border-black/10 bg-white p-4 outline-none focus:border-accent"
          />
          <p className="text-xs text-muted">قبل الإرسال: إن كان لديك محادثة مفتوحة لنفس الموضوع، تابعها بدلاً من فتح محادثة جديدة.</p>
          <Btn
            className="w-full bg-accent"
            disabled={!text.trim()}
            onClick={async () => {
              const t = await createTicket(topic, topic, text.trim())
              setCompose(false)
              setText('')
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
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => end.current?.scrollIntoView({ behavior: 'smooth' }), [t.messages.length])
  const closed = t.status === 'closed'

  return (
    <div className="flex min-h-[calc(100dvh-12rem)] flex-col">
      <div className="mb-3">
        <h1 className="text-xl font-bold">{t.subject}</h1>
        <div className="mt-1 text-sm text-muted">
          <span dir="ltr">#{t.id}</span> · {t.category} · {statusLabel[t.status]}
        </div>
      </div>

      <div className="flex-1 space-y-3 rounded-[1.75rem] bg-white/60 p-3">
        {t.messages.map((m) => (
          <div key={m.id} className={cx('flex', m.from === 'student' ? 'justify-end' : 'justify-start')}>
            <div
              className={cx(
                'max-w-[82%] rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed',
                m.from === 'student' && 'rounded-tl-md bg-ksu text-white',
                m.from === 'staff' && 'rounded-tr-md bg-white shadow-soft',
                m.from === 'bot' && 'rounded-tr-md bg-black/5 text-ink/80',
              )}
            >
              {m.from !== 'student' && <div className="mb-0.5 text-xs font-bold text-accent">{m.from === 'bot' ? 'المساعد الآلي' : 'موظف الإدارة'}</div>}
              {m.text}
              <div className={cx('mt-1 text-[11px]', m.from === 'student' ? 'text-white/70' : 'text-muted')}>{fmtTime(m.at)}</div>
            </div>
          </div>
        ))}
        <div ref={end} />
      </div>

      {closed ? (
        <Card className="mt-4 flex flex-col items-center gap-2 p-5 text-center">
          <div className="font-bold">{t.rating ? 'شكراً لتقييمك 💙' : 'تم إغلاق المحادثة — قيّم الخدمة'}</div>
          <Stars value={t.rating} onChange={(n) => rateTicket(t.id, n)} />
        </Card>
      ) : (
        <form
          className="sticky bottom-3 mt-4 flex items-center gap-2 rounded-full bg-white p-1.5 shadow-soft"
          onSubmit={(e) => {
            e.preventDefault()
            if (!text.trim()) return
            sendMessage(t.id, text.trim())
            setText('')
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب رسالة…" className="h-11 flex-1 bg-transparent px-4 outline-none" />
          <button disabled={!text.trim()} aria-label="إرسال" className="grid size-11 place-items-center rounded-full bg-ksu text-white disabled:opacity-40">
            <Send size={18} className="-scale-x-100" />
          </button>
        </form>
      )}
    </div>
  )
}
