import { CheckCircle2, ChevronLeft, CreditCard, Plus, Printer, RotateCcw, Search, UserRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Receipt } from '../components/Receipt'
import { actionCls, Btn, Card, ConfirmBtn, cx, EmptyState, PageTitle, Pop, Segmented, Sheet, Stars, StatusBadge, tones } from '../components/ui'
import { serviceById } from '../data/services'
import { depts } from '../data/departments'
import type { StudentRequest } from '../data/types'
import { fmtDate, fmtTime, isOpen, statusMeta } from '../lib/format'
import { deptOfRequest } from '../lib/access'
import { celebrate } from '../lib/celebrate'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'

type Tab = 'open' | 'approved' | 'rejected' | 'all'

const stripe = { ksu: 'bg-ksu', ok: 'bg-ok', bad: 'bg-bad', warn: 'bg-warn', muted: 'bg-ink/20' }
const tabLabels: Record<Tab, string> = { open: 'متابعة', approved: 'المعتمدة', rejected: 'المرفوضة', all: 'الكل' }

export default function Requests() {
  const { requests } = useStore()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'open'
  const openId = Number(params.get('open')) || null
  const [q, setQ] = useState('')

  const counts: Record<Tab, number> = {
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
    const s = q.trim()
    if (s) l = l.filter((r) => r.serviceName.includes(s) || String(r.id).includes(s))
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
        section="requests"
        title="طلباتي"
        subtitle={`${requests.length} طلب منذ الالتحاق`}
        action={
          <Link to="/new" className={actionCls}>
            <Plus size={18} strokeWidth={3} aria-hidden /> طلب جديد
          </Link>
        }
      />

      <Segmented<Tab>
        label="تصفية الطلبات"
        value={tab}
        onChange={(v) => set('tab', v)}
        items={(Object.keys(tabLabels) as Tab[]).map((t) => ({ value: t, label: tabLabels[t], count: counts[t] }))}
      />

      <div className="mt-4 flex h-12 items-center gap-2 rounded-xl bg-card px-4 shadow-soft focus-within:ring-2 focus-within:ring-accent-ink">
        <Search size={18} className="shrink-0 text-muted" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="بحث في الطلبات"
          placeholder="ابحث باسم الخدمة أو رقم الطلب"
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {list.length} طلب
      </p>

      {list.length > 0 ? (
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          {list.map((r, i) => (
            <Pop key={r.id} i={i} className="min-w-0">
              <RequestCard r={r} onOpen={() => set('open', String(r.id))} />
            </Pop>
          ))}
        </ul>
      ) : (
        <div className="mt-4">
          <EmptyState
            pose={q ? 'think' : 'document'}
            title={q ? 'لا توجد نتائج' : tab === 'open' ? 'لا توجد طلبات قيد المتابعة' : 'لا توجد طلبات'}
            text={tab === 'open' && !q ? 'كل طلباتك منتهية. تقدر تقدّم طلب جديد في أي وقت.' : undefined}
            action={
              tab === 'open' && !q ? (
                <Link to="/new" className="inline-flex min-h-11 items-center rounded-xl bg-ksu px-6 font-semibold text-white">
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
  return (
    <button
      onClick={onOpen}
      className="flex min-h-20 w-full items-center gap-3 rounded-card bg-card p-4 text-start shadow-soft transition hover:-translate-y-0.5 active:scale-[0.98]"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{r.serviceName}</span>
        <span className="mt-1 flex items-center gap-2 text-xs text-muted">
          <span dir="ltr" className="tabular-nums">
            #{r.id}
          </span>
          <span aria-hidden>·</span>
          <span>{fmtDate(r.createdAt)}</span>
        </span>
      </span>
      <span className="flex flex-col items-end gap-1.5">
        <StatusBadge status={r.status} />
        {r.status === 'approved' && !r.rating && <span className="text-xs font-semibold text-warn-ink">بانتظار تقييمك</span>}
      </span>
      <ChevronLeft size={18} className="shrink-0 text-muted" aria-hidden />
    </button>
  )
}

function RequestDetails({ r }: { r: StudentRequest }) {
  const { rateRequest, run } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const service = serviceById(r.serviceId)
  const lastStaffNote = [...r.events].reverse().find((e) => e.note)
  const pending = isOpen(r.status) && r.status !== 'returned'

  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <StatusBadge status={r.status} />
        <span dir="ltr" className="tabular-nums">
          #{r.id}
        </span>
        <span aria-hidden>·</span>
        <span>{fmtDate(r.createdAt)}</span>
        {!r.steps && <span>· {depts[deptOfRequest(r)].name}</span>}
      </div>

      {r.steps && (
        <section>
          <h3 className="mb-2 font-bold">موافقات الإدارات</h3>
          <ul className="grid grid-cols-2 gap-2">
            {r.steps.map((s) => (
              <li key={s.dept} className={cx('rounded-card p-3 text-sm', s.status === 'done' ? tones.ok : s.status === 'blocked' ? tones.bad : 'bg-ink/5')}>
                <b className="block">{depts[s.dept].name}</b>
                <span className="text-xs">{s.status === 'done' ? 'تمت الموافقة' : s.status === 'blocked' ? 'تحتاج إجراءً منك' : 'قيد المراجعة'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {lastStaffNote && (
        <div className={cx('rounded-3xl p-4 text-sm leading-relaxed', r.status === 'approved' ? tones.ok : tones.bad)}>
          <div className="mb-1 flex items-center gap-2 font-bold">
            <UserRound size={16} aria-hidden /> ملاحظة الموظف
          </div>
          <p className="text-ink">{lastStaffNote.note}</p>
        </div>
      )}

      {r.status === 'returned' && r.steps && (
        <Btn
          className="w-full"
          onClick={() => {
            run((api) => api.reopenSteps(r.id))
            toast('أُعيد الطلب إلى الإدارة للمراجعة')
          }}
        >
          <RotateCcw size={18} aria-hidden /> أنجزت المطلوب، أعد المراجعة
        </Btn>
      )}
      {r.status === 'returned' && !r.steps && (
        <Btn className="w-full" onClick={() => navigate(`/new?edit=${r.id}`)}>
          <RotateCcw size={18} aria-hidden /> تعديل وإعادة الإرسال
        </Btn>
      )}
      {r.status === 'awaiting_payment' && (
        <Btn className="w-full">
          <CreditCard size={18} aria-hidden /> دفع الاشتراك
        </Btn>
      )}

      <section>
        <h3 className="mb-3 font-bold">مراحل الطلب</h3>
        <ol>
          {r.events.map((e, i) => {
            const last = i === r.events.length - 1
            return (
              <li key={i} className="flex gap-3">
                <div className="flex flex-col items-center" aria-hidden>
                  <span className={cx('grid size-6 shrink-0 place-items-center rounded-full', last ? stripe[statusMeta[r.status].tone] : 'bg-ksu')}>
                    <CheckCircle2 size={14} className="text-white" />
                  </span>
                  {(!last || pending) && <span className="my-1 w-0.5 flex-1 bg-ink/10" />}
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
          {pending && (
            <li className="flex gap-3 text-sm text-muted">
              <span className="size-6 shrink-0 rounded-full border-2 border-dashed border-ink/25" aria-hidden />
              <span>
                بانتظار القرار{service?.eta && <> · المدة المتوقعة: {service.eta}</>}
              </span>
            </li>
          )}
        </ol>
      </section>

      {r.answers && Object.keys(r.answers).length > 0 && (
        <section>
          <h3 className="mb-2 font-bold">بيانات الطلب</h3>
          <Card className="px-4">
            <dl className="divide-y divide-ink/5">
              {Object.entries(r.answers).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-3 text-sm">
                  <dt className="text-muted">{service?.fields.find((f) => f.key === k)?.label ?? k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-ink/8 pt-3">
        <Receipt r={r} />
        <Btn tone="ghost" onClick={() => window.print()}>
          <Printer size={18} aria-hidden /> طباعة إيصال
        </Btn>
        {isOpen(r.status) && (
          <ConfirmBtn
            confirm="تأكيد سحب الطلب"
            onConfirm={() => {
              run((api) => api.withdraw(r.id))
              toast('سُحب الطلب')
            }}
          >
            سحب الطلب
          </ConfirmBtn>
        )}
      </div>

      {r.status === 'approved' && (
        <Card className="flex flex-col items-center gap-2 p-5 text-center">
          <div className="font-bold">{r.rating ? 'شكراً لتقييمك' : 'كيف كانت تجربتك مع هذه الخدمة؟'}</div>
          <Stars
            label="تقييم الخدمة"
            value={r.rating}
            onChange={(n) => {
              rateRequest(r.id, n)
              if (n >= 4 && document.activeElement) celebrate(document.activeElement)
              toast('تم حفظ تقييمك')
            }}
          />
        </Card>
      )}
    </div>
  )
}
