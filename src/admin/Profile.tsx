import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, cx, EmptyState, InfoRow, List, Sheet, StatusBadge } from '../components/ui'
import { depts } from '../data/departments'
import type { StudentRecord } from '../data/types'
import { daysUntil, deptOfRequest, deptOfTicket, needsReply, useAccess } from '../lib/access'
import { fmtDate, fmtDay, fmtTime, inDays } from '../lib/format'
import { useStore } from '../lib/store'
import { RequestPanel } from './Requests'

/**
 * ملف الطالب كما يحق لهذه الإدارة أن تراه: معاملاته معها فقط.
 * الطلب السري لا يُذكر هنا إطلاقًا، لأن ربطه باسم الطالب يكشفه حتى دون تفاصيل.
 */
export function StudentProfile({ x, seesIqama }: { x: StudentRecord; seesIqama: boolean }) {
  const { student } = useStore()
  const { requests, tickets, appointments, canRead, isSuper, can, name } = useAccess()
  const [openId, setOpenId] = useState<number | null>(null)
  const own = (r: { student?: { id: string } }) => (r.student?.id ?? student?.id) === x.id
  const reqs = can('requests') ? requests.filter((r) => own(r) && canRead(r)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : []
  const chats = can('care') ? tickets.filter(own) : []
  const meets = can('appointments') ? appointments.filter((a) => own(a) && !(isSuper && a.dept === 'health')).sort((a, b) => b.at.localeCompare(a.at)) : []
  const days = daysUntil(x.iqamaExpires)
  const selected = reqs.find((r) => r.id === openId)
  return (
    <div className="space-y-9">
      <div>
        <Link to="/admin/students" className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-ksu-ink">
          <ChevronRight size={18} aria-hidden /> سجل الطلاب
        </Link>
        <div className="flex items-center gap-4">
          <Avatar name={x.name} size="lg" />
          <div>
            <h1 id="page-title" tabIndex={-1} className="text-2xl font-bold outline-none">
              {x.name}
            </h1>
            <p className="text-sm text-muted">{isSuper ? 'كل معاملاته مع الإدارات' : `معاملاته مع ${name}`}</p>
          </div>
        </div>
        <dl className="mt-5 border-t border-ink/8">
          <InfoRow label="الرقم الجامعي" value={x.id} />
          <InfoRow label="البلد" value={x.country} />
          <InfoRow label="الكلية" value={x.college} />
          {seesIqama && <InfoRow label="الإقامة" value={days < 0 ? `انتهت في ${fmtDate(x.iqamaExpires)}` : `تنتهي ${inDays(days)}`} />}
        </dl>
      </div>
      {!reqs.length && !chats.length && !meets.length && <EmptyState title="لا توجد معاملات" />}
      {reqs.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-bold">الطلبات ({reqs.length})</h2>
          <List>
            {reqs.map((r) => (
              <li key={r.id}>
                <button onClick={() => setOpenId(r.id)} className="flex min-h-14 w-full items-center gap-3 py-2 text-start hover:bg-ink/[0.02]">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{r.serviceName}</span>
                    <span className="text-xs text-muted">
                      {fmtDate(r.createdAt)}
                      {isSuper && ` · ${depts[deptOfRequest(r)].name}`}
                    </span>
                  </span>
                  <StatusBadge status={r.status} />
                </button>
              </li>
            ))}
          </List>
        </section>
      )}
      {chats.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-bold">المحادثات ({chats.length})</h2>
          <List>
            {chats.map((t) => (
              <li key={t.id}>
                <Link to={`/admin/care?open=${t.id}`} className="flex min-h-14 items-center gap-3 py-2 hover:bg-ink/[0.02]">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{t.subject}</span>
                    <span className="block truncate text-sm text-muted">{t.messages.findLast((m) => m.from !== 'bot')?.text}</span>
                    {isSuper && <span className="text-xs text-muted">{depts[deptOfTicket(t)].name}</span>}
                  </span>
                  <span className={cx('shrink-0 text-xs font-semibold', needsReply(t) ? 'text-bad-ink' : 'text-muted')}>{t.status === 'closed' ? 'مغلقة' : needsReply(t) ? 'تنتظر ردًا' : 'تم الرد'}</span>
                </Link>
              </li>
            ))}
          </List>
        </section>
      )}
      {meets.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-bold">المواعيد ({meets.length})</h2>
          <List>
            {meets.map((a) => (
              <li key={a.id} className="flex justify-between gap-3 py-3 text-sm">
                <span>
                  <b className="block">{a.topic}</b>
                  {fmtDay(a.at)}، {fmtTime(a.at)}
                </span>
                <span className="text-muted">{a.status === 'booked' ? 'محجوز' : a.status === 'attended' ? 'حضر' : 'ملغي'}</span>
              </li>
            ))}
          </List>
        </section>
      )}
      <Sheet open={!!selected} onClose={() => setOpenId(null)} title={selected?.serviceName}>
        {selected && <RequestPanel key={selected.id} r={selected} onClose={() => setOpenId(null)} />}
      </Sheet>
    </div>
  )
}
