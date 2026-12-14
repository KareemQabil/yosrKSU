import { motion } from 'motion/react'
import { BookOpen, Check, ChevronLeft, Info, Lock, Paperclip, Plane, Search, Utensils } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Btn, Card, cx, PageTitle, Sheet } from '../components/ui'
import { categories, serviceById, services } from '../data/services'
import type { Service, ServiceCategory, StudentRequest } from '../data/types'
import { isOpen } from '../lib/format'
import { useStore } from '../lib/store'

const catIcon: Record<ServiceCategory, ReactNode> = {
  visa: <Plane size={20} />,
  support: <Utensils size={20} />,
  activities: <BookOpen size={20} />,
}

export default function NewRequest() {
  const [params, setParams] = useSearchParams()
  const preset = serviceById(Number(params.get('service')))
  const { requests, createRequest } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<ServiceCategory | 'all'>('all')
  const [termsFor, setTermsFor] = useState<Service | null>(null)
  const [blocked, setBlocked] = useState<Service | null>(null)
  const [active, setActive] = useState<Service | null>(null)
  const [done, setDone] = useState<StudentRequest | null>(null)

  const choose = (s: Service) => {
    if (s.blockedReason) return setBlocked(s)
    if (s.terms) return setTermsFor(s)
    setActive(s)
  }

  useEffect(() => {
    if (preset) choose(preset)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(
    () => services.filter((s) => (cat === 'all' || s.category === cat) && (!q.trim() || s.name.includes(q.trim()))),
    [cat, q],
  )

  if (done) return <Success r={done} onAnother={() => { setDone(null); setActive(null); setParams({}) }} />

  if (active)
    return (
      <RequestForm
        service={active}
        duplicate={requests.find((r) => r.serviceId === active.id && isOpen(r.status) && r.status !== 'returned')}
        onBack={() => setActive(null)}
        onSubmit={async (answers) => setDone(await createRequest(active.id, active.name, answers))}
      />
    )

  return (
    <div>
      <PageTitle title="طلب جديد" subtitle="اختر الخدمة التي تحتاجها" />

      <label className="flex h-13 items-center gap-2 rounded-full bg-white px-5 shadow-soft">
        <Search size={20} className="text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن خدمة… مثال: تأشيرة" className="h-full flex-1 bg-transparent outline-none placeholder:text-muted/70" />
      </label>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
        {(['all', 'visa', 'support', 'activities'] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={cx('shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition', cat === c ? 'bg-ksu text-white' : 'bg-white text-ink/70 shadow-soft')}
          >
            {c === 'all' ? 'الكل' : categories[c].title}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-6">
        {(Object.keys(categories) as ServiceCategory[]).map((c) => {
          const items = filtered.filter((s) => s.category === c)
          if (!items.length) return null
          return (
            <section key={c}>
              <div className="mb-2 flex items-center gap-2 px-1">
                <span className="grid size-8 place-items-center rounded-full bg-ksu-50 text-ksu">{catIcon[c]}</span>
                <h2 className="font-bold">{categories[c].title}</h2>
              </div>
              <Card className="divide-y divide-black/5 overflow-hidden">
                {items.map((s) => (
                  <button key={s.id} onClick={() => choose(s)} className="flex w-full items-center gap-3 px-5 py-4 text-start transition hover:bg-ksu-50/50 active:bg-ksu-50">
                    <div className="min-w-0 flex-1">
                      <div className={cx('font-semibold', s.blockedReason && 'text-ink/45')}>{s.name}</div>
                      <div className="mt-0.5 text-xs text-muted">
                        {s.blockedReason ? 'غير متاحة لحسابك' : s.eta ? `المدة المتوقعة: ${s.eta}` : 'متاحة'}
                        {s.paid && ' · باشتراك'}
                      </div>
                    </div>
                    {s.blockedReason ? <Lock size={18} className="text-muted" /> : <ChevronLeft size={18} className="text-muted" />}
                  </button>
                ))}
              </Card>
            </section>
          )
        })}
        {filtered.length === 0 && <p className="py-10 text-center text-muted">لا توجد خدمة بهذا الاسم</p>}
      </div>

      <Sheet open={!!termsFor} onClose={() => setTermsFor(null)} title={termsFor?.name}>
        {termsFor && (
          <TermsBody
            service={termsFor}
            onAccept={() => {
              setActive(termsFor)
              setTermsFor(null)
            }}
          />
        )}
      </Sheet>

      <Sheet open={!!blocked} onClose={() => setBlocked(null)} title="الخدمة غير متاحة">
        {blocked && (
          <div className="space-y-4 pb-4">
            <div className="flex gap-3 rounded-3xl bg-black/5 p-4">
              <Lock className="shrink-0 text-muted" />
              <div>
                <div className="font-bold">{blocked.name}</div>
                <p className="mt-1 text-sm leading-relaxed text-ink/75">{blocked.blockedReason}</p>
              </div>
            </div>
            <Link to="/care" className="block text-center text-sm font-bold text-ksu">
              تعتقد أن هذا خطأ؟ تواصل مع العناية بالمستفيدين
            </Link>
          </div>
        )}
      </Sheet>
    </div>
  )
}

function TermsBody({ service, onAccept }: { service: Service; onAccept: () => void }) {
  const [ok, setOk] = useState(false)
  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-2 text-sm font-bold text-ksu">
        <Info size={18} /> شروط ووصف الخدمة
      </div>
      <div className="rounded-3xl bg-white p-4 text-[15px] leading-loose whitespace-pre-line shadow-soft">{service.terms}</div>
      <label className="flex cursor-pointer items-center gap-3 rounded-full bg-ksu-50 px-4 py-3 text-sm font-semibold">
        <span className={cx('grid size-6 shrink-0 place-items-center rounded-md border-2 transition', ok ? 'border-ksu bg-ksu text-white' : 'border-ksu/40 bg-white')}>
          {ok && <Check size={16} strokeWidth={3} />}
        </span>
        <input type="checkbox" className="sr-only" checked={ok} onChange={(e) => setOk(e.target.checked)} />
        قرأت الشروط وأوافق عليها
      </label>
      <Btn className="w-full" disabled={!ok} onClick={onAccept}>
        متابعة للتقديم
      </Btn>
    </div>
  )
}

function RequestForm({
  service,
  duplicate,
  onBack,
  onSubmit,
}: {
  service: Service
  duplicate?: StudentRequest
  onBack: () => void
  onSubmit: (a: Record<string, string>) => Promise<void>
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const missing = service.fields.filter((f) => f.required && !answers[f.key])
  const set = (k: string, v: string) => setAnswers((a) => ({ ...a, [k]: v }))
  const input = 'h-13 w-full rounded-2xl border-2 border-ksu/25 bg-white px-4 outline-none transition focus:border-ksu'

  return (
    <div>
      <button onClick={onBack} className="mb-2 text-sm font-semibold text-ksu">
        ← تغيير الخدمة
      </button>
      <PageTitle title={service.name} subtitle={service.eta ? `المدة المتوقعة للرد: ${service.eta}` : undefined} />

      {duplicate && (
        <div className="mb-4 flex gap-3 rounded-3xl border border-warn/30 bg-warn-50 p-4 text-sm">
          <Info className="shrink-0 text-[#9a6b00]" size={20} />
          <div>
            لديك طلب مماثل <b dir="ltr">#{duplicate.id}</b> قيد المتابعة. نأمل عدم تكرار الطلب إن كان لنفس الغرض.{' '}
            <Link to={`/requests?open=${duplicate.id}`} className="font-bold text-ksu underline">
              تابع طلبك السابق
            </Link>
          </div>
        </div>
      )}

      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault()
          if (missing.length) return
          setBusy(true)
          await onSubmit(answers)
        }}
      >
        <Card className="space-y-5 p-5">
          {service.fields.map((f) => (
            <div key={f.key}>
              <label className="mb-2 block text-sm font-bold" htmlFor={f.key}>
                {f.label} {f.required && <span className="text-bad">*</span>}
              </label>
              {f.type === 'textarea' ? (
                <textarea id={f.key} rows={3} className={cx(input, 'h-auto py-3')} value={answers[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
              ) : f.type === 'select' ? (
                <div className="flex flex-wrap gap-2">
                  {f.options!.map((o) => (
                    <button
                      type="button"
                      key={o}
                      onClick={() => set(f.key, o)}
                      className={cx('rounded-full border-2 px-4 py-2 text-sm font-semibold transition', answers[f.key] === o ? 'border-ksu bg-ksu text-white' : 'border-ksu/25 bg-white')}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              ) : f.type === 'file' ? (
                <label className="flex h-13 cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-ksu/35 bg-ksu-50/50 px-4 text-sm text-ksu-700">
                  <Paperclip size={18} />
                  <span className="flex-1 truncate">{answers[f.key] || 'اختر ملفاً (PDF أو صورة، حتى 5MB)'}</span>
                  <input type="file" accept="image/*,.pdf" className="sr-only" onChange={(e) => set(f.key, e.target.files?.[0]?.name ?? '')} />
                </label>
              ) : (
                <input id={f.key} type={f.type} className={input} value={answers[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
              )}
              {f.hint && <p className="mt-1.5 text-xs text-muted">{f.hint}</p>}
            </div>
          ))}
        </Card>

        <Btn tone="ok" type="submit" disabled={busy || missing.length > 0} className="h-15 w-full text-lg">
          {busy ? 'جارٍ الإرسال…' : 'إرسال الطلب'}
        </Btn>
        {missing.length > 0 && <p className="text-center text-xs text-muted">أكمل الحقول المطلوبة ({missing.length})</p>}
      </form>
    </div>
  )
}

function Success({ r, onAnother }: { r: StudentRequest; onAnother: () => void }) {
  return (
    <div className="flex flex-col items-center pt-10 text-center">
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.5 }}
        className="grid size-28 place-items-center rounded-full bg-ok text-white shadow-[0_20px_40px_-14px_rgb(0_191_79/0.7)]"
      >
        <Check size={60} strokeWidth={3} />
      </motion.div>
      <h1 className="mt-8 text-2xl font-bold">تم إرسال طلبك بنجاح</h1>
      <p className="mt-2 text-muted">{r.serviceName}</p>
      <div className="mt-4 rounded-full bg-white px-5 py-2 font-bold shadow-soft" dir="ltr">
        #{r.id}
      </div>
      <p className="mt-4 max-w-xs text-sm text-muted">سيصلك إشعار عند تحديث حالة الطلب.</p>
      <div className="mt-10 flex w-full max-w-sm flex-col gap-3">
        <Link to={`/requests?open=${r.id}`} className="flex h-13 items-center justify-center rounded-pill bg-ksu font-bold text-white shadow-lift">
          متابعة الطلب
        </Link>
        <button onClick={onAnother} className="h-13 rounded-pill bg-black/5 font-bold">
          تقديم طلب آخر
        </button>
      </div>
    </div>
  )
}
