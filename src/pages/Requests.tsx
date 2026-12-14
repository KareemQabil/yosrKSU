import { CheckCircle2, ChevronLeft, CreditCard, Inbox, Plus, RotateCcw, Search, UserRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Btn, Card, cx, EmptyState, PageTitle, Segmented, Sheet, Stars, StatusBadge } from '../components/ui'
import { serviceById } from '../data/services'
import type { StudentRequest } from '../data/types'
import { fmtDate, fmtTime, isOpen, statusMeta } from '../lib/format'
import { useStore } from '../lib/store'

type Tab = 'open' | 'approved' | 'rejected' | 'all'

const stripe = { ksu: 'bg-ksu', ok: 'bg-ok', bad: 'bg-bad', warn: 'bg-warn', muted: 'bg-black/20' }

export default function Requests() {
  const { requests } = useStore()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'open'
  const openId = Number(params.get('open')) || null
  const [q, setQ] = useState('')

  const counts = {
    open: requests.filter((r) => isOpen(r.status)).length,
    approved: requests.filter((r) => r.status === 'approved').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
    all: requests.length,
  }

  const list = useMemo(() => {
    let l = requests
    if (tab === 'open') l = l.filter((r) => isOpen(r.status))
    if (tab === 'approved') l = l.filter((r) => r.status === 'approved')
    if (tab === 'rejected') l = l.filter((r) => r.status === 'rejected')
    if (q.trim()) l = l.filter((r) => r.serviceName.includes(q.trim()) || String(r.id).includes(q.trim()))
    return l
  }, [requests, tab, q])

  const set = (k: string, v: string | null) => {
    const p = new URLSearchParams(params)
    if (v === null) p.delete(k)
    else p.set(k, v)
    setParams(p, { replace: k === 'tab' })
  }
  const selected = requests.find((r) => r.id === openId)

  return (
    <div>
      <PageTitle
        title="طلباتي"
        subtitle={`${requests.length} طلب منذ الالتحاق`}
        action={
          <Link to="/new" className="inline-flex items-center gap-1 rounded-full bg-ok px-4 py-2.5 text-sm font-bold text-white">
            <Plus size={18} strokeWidth={3} /> طلب جديد
          </Link>
        }
      />

      <Segmented<Tab>
        value={tab}
        onChange={(v) => set('tab', v)}
        items={[
          { value: 'open', label: 'متابعة', count: counts.open },
          { value: 'approved', label: 'المعتمدة', count: counts.approved },
          { value: 'rejected', label: 'المرفوضة', count: counts.rejected },
          { value: 'all', label: 'الكل', count: counts.all },
        ]}
      />

      <label className="mt-4 flex h-12 items-center gap-2 rounded-full bg-white px-4 shadow-soft">
        <Search size={18} className="text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم الخدمة أو رقم الطلب" className="h-full flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70" />
      </label>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {list.map((r) => (
          <RequestCard key={r.id} r={r} onOpen={() => set('open', String(r.id))} />
        ))}
      </div>
      {list.length === 0 && (
        <div className="mt-4">
          <EmptyState
            icon={<Inbox size={28} />}
            title={q ? 'لا توجد نتائج' : tab === 'open' ? 'لا توجد طلبات قيد المتابعة' : 'لا توجد طلبات'}
            text={tab === 'open' && !q ? 'كل طلباتك منتهية. تقدر تقدّم طلب جديد في أي وقت.' : undefined}
            action={
              tab === 'open' && !q ? (
                <Link to="/new" className="rounded-full bg-ok px-5 py-2.5 font-bold text-white">
                  طلب جديد
                </Link>
              ) : undefined
            }
          />
        </div>
      )}

      <Sheet open={!!selected} onClose={() => set('open', null)} title={selected?.serviceName}>
        {selected && <RequestDetails r={selected} />}
      </Sheet>
    </div>
  )
}

function RequestCard({ r, onOpen }: { r: StudentRequest; onOpen: () => void }) {
  const tone = statusMeta[r.status].tone
  return (
    <button onClick={onOpen} className="relative flex w-full items-center gap-3 overflow-hidden rounded-3xl bg-white p-4 ps-5 text-start shadow-soft transition active:scale-[0.99]">
      <span className={cx('absolute inset-y-0 right-0 w-1.5', stripe[tone])} />
      <div className="min-w-0 flex-1">
        <div className="truncate font-bold">{r.serviceName}</div>
        <div className="mt-1.5 flex items-center gap-2 text-xs text-muted">
          <span dir="ltr">#{r.id}</span>
          <span>·</span>
          <span>{fmtDate(r.createdAt)}</span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-2">
        <StatusBadge status={r.status} />
        {r.status === 'approved' && !r.rating && <span className="text-[11px] font-semibold text-[#c48a00]">★ بانتظار تقييمك</span>}
      </div>
      <ChevronLeft size={18} className="shrink-0 text-muted" />
    </button>
  )
}

function RequestDetails({ r }: { r: StudentRequest }) {
  const { rateRequest } = useStore()
  const navigate = useNavigate()
  const service = serviceById(r.serviceId)
  const lastStaffNote = [...r.events].reverse().find((e) => e.note)

  return (
    <div className="space-y-5 pb-4">
      <div className="flex items-center gap-2 text-sm text-muted">
        <StatusBadge status={r.status} />
        <span dir="ltr">#{r.id}</span>
        <span>·</span>
        <span>{fmtDate(r.createdAt)}</span>
      </div>

      {lastStaffNote && (
        <div className={cx('rounded-3xl p-4 text-sm leading-relaxed', r.status === 'approved' ? 'bg-ok-50' : 'bg-bad-50')}>
          <div className="mb-1 flex items-center gap-2 font-bold">
            <UserRound size={16} /> ملاحظة الموظف
          </div>
          {lastStaffNote.note}
        </div>
      )}

      {r.status === 'returned' && (
        <Btn tone="ok" className="w-full" onClick={() => navigate(`/new?service=${r.serviceId}`)}>
          <RotateCcw size={18} /> تعديل وإعادة الإرسال
        </Btn>
      )}
      {r.status === 'awaiting_payment' && (
        <Btn className="w-full">
          <CreditCard size={18} /> دفع الاشتراك
        </Btn>
      )}

      <div>
        <h3 className="mb-3 font-bold">مراحل الطلب</h3>
        <ol>
          {r.events.map((e, i) => {
            const last = i === r.events.length - 1
            const pending = isOpen(r.status) && r.status !== 'returned'
            return (
              <li key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className={cx('grid size-6 shrink-0 place-items-center rounded-full', last ? stripe[statusMeta[r.status].tone] : 'bg-ksu')}>
                    <CheckCircle2 size={14} className="text-white" />
                  </span>
                  {(!last || pending) && <span className="my-1 w-0.5 flex-1 bg-black/10" />}
                </div>
                <div className="pb-4">
                  <div className="text-sm font-semibold">{e.title}</div>
                  <div className="text-xs text-muted">
                    {fmtDate(e.at)} · {fmtTime(e.at)}
                  </div>
                </div>
              </li>
            )
          })}
          {isOpen(r.status) && r.status !== 'returned' && (
            <li className="flex gap-3 text-sm text-muted">
              <span className="size-6 shrink-0 rounded-full border-2 border-dashed border-black/25" />
              <span>
                بانتظار القرار{service?.eta && <> · المدة المتوقعة: {service.eta}</>}
              </span>
            </li>
          )}
        </ol>
      </div>

      {r.answers && Object.keys(r.answers).length > 0 && (
        <div>
          <h3 className="mb-2 font-bold">بيانات الطلب</h3>
          <Card className="divide-y divide-black/5 px-4">
            {Object.entries(r.answers).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-muted">{service?.fields.find((f) => f.key === k)?.label ?? k}</span>
                <span className="font-semibold">{v}</span>
              </div>
            ))}
          </Card>
        </div>
      )}

      {r.status === 'approved' && (
        <Card className="flex flex-col items-center gap-2 p-5 text-center">
          <div className="font-bold">{r.rating ? 'شكراً لتقييمك 💙' : 'كيف كانت تجربتك مع هذه الخدمة؟'}</div>
          <Stars value={r.rating} onChange={(n) => rateRequest(r.id, n)} size={32} />
        </Card>
      )}
    </div>
  )
}
