import { motion } from 'motion/react'
import { BedDouble, BookOpen, Check, ChevronLeft, ChevronRight, CircleAlert, GraduationCap, HeartPulse, Info, Languages, Lock, Paperclip, Plane, PlaneLanding, Search, Utensils, Wallet } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Btn, Card, ChoiceChips, cx, PageTitle, Sheet } from '../components/ui'
import { categories, deptOfService, serviceById, liveServices } from '../data/services'
import type { FormField, Service, ServiceCategory, StudentRequest } from '../data/types'
import { isOpen } from '../lib/format'
import { Lottie } from '../components/Lottie'
import { Yosr } from '../components/Yosr'
import { depts } from '../data/departments'
import { celebrate } from '../lib/celebrate'
import { clearDraft, draftIds, readDraft, saveDraft } from '../lib/drafts'
import { useStore } from '../lib/store'
import { matches } from '../lib/text'

const catIcon: Record<ServiceCategory, ReactNode> = {
  arrival: <PlaneLanding size={20} />,
  visa: <Plane size={20} />,
  housing: <BedDouble size={20} />,
  finance: <Wallet size={20} />,
  academic: <Languages size={20} />,
  health: <HeartPulse size={20} />,
  departure: <GraduationCap size={20} />,
  support: <Utensils size={20} />,
  activities: <BookOpen size={20} />,
}

/** يبدأ من جديد إذا تغيّرت الخدمة المطلوبة في الرابط (من البحث مثلًا) */
export default function NewRequest() {
  return <Wizard key={useLocation().search} />
}

function Wizard() {
  const [params, setParams] = useSearchParams()
  const { requests, serviceSettings, createRequest, resubmit } = useStore()
  // ?edit=رقم: تعديل طلب أُعيد للطالب مع بقاء رقمه
  const editing = requests.find((r) => r.id === Number(params.get('edit')) && r.status === 'returned' && !r.steps)
  const preset = editing ? undefined : serviceById(Number(params.get('service')))
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<ServiceCategory | 'all'>('all')
  const [termsFor, setTermsFor] = useState<Service | null>(null)
  const [blocked, setBlocked] = useState<Service | null>(null)
  const [active, setActive] = useState<Service | null>((editing && serviceById(editing.serviceId)) ?? null)
  const [drafts, setDrafts] = useState(draftIds)
  const [done, setDone] = useState<StudentRequest | null>(null)

  const choose = (s: Service) => {
    if (s.blockedReason) return setBlocked(s)
    if (s.terms && !readDraft(s.id)) return setTermsFor(s)
    setActive(s)
  }

  useEffect(() => {
    if (preset) choose(preset)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // move focus to the new step's heading
  useEffect(() => {
    document.getElementById('page-title')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [active, done])

  const filtered = useMemo(() => liveServices().filter((s) => (cat === 'all' || s.category === cat) && (!q.trim() || matches(`${s.name} ${categories[s.category].title}`, q))), [cat, q, serviceSettings])

  if (done)
    return (
      <Success
        r={done}
        onAnother={() => {
          setDone(null)
          setActive(null)
          setParams({})
        }}
      />
    )

  if (active)
    return (
      <RequestForm
        service={active}
        editing={editing}
        duplicate={requests.find((r) => r.serviceId === active.id && isOpen(r.status) && r.status !== 'returned')}
        onBack={() => {
          setActive(null)
          setDrafts(draftIds())
        }}
        onSubmit={async (answers) => {
          const r = editing ? await resubmit(editing.id, answers) : await createRequest(active.id, active.name, answers)
          clearDraft(active.id)
          setDrafts(draftIds())
          setDone(r)
        }}
      />
    )

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="طلب جديد" subtitle="اختر الخدمة التي تحتاجها" />

      <div className="flex h-12 items-center gap-2 rounded-xl bg-card px-5 shadow-soft focus-within:ring-2 focus-within:ring-accent-ink">
        <Search size={20} className="shrink-0 text-muted" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="ابحث عن خدمة"
          placeholder="ابحث عن خدمة… مثال: تأشيرة"
          className="h-full min-w-0 flex-1 bg-transparent outline-none"
        />
      </div>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1" role="group" aria-label="تصنيف الخدمات">
        {(['all', ...(Object.keys(categories) as ServiceCategory[])] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            aria-pressed={cat === c}
            className={cx('min-h-11 shrink-0 rounded-xl px-4 text-sm font-semibold transition', cat === c ? 'bg-ksu text-white' : 'text-muted hover:text-ink')}
          >
            {c === 'all' ? 'الكل' : categories[c].title}
          </button>
        ))}
      </div>

      {drafts.length > 0 && !q && (
        <ul className="mt-4 space-y-2" aria-label="طلبات لم تكتمل">
          {drafts.map(serviceById).map(
            (s) =>
              s && (
                <li key={s.id}>
                  <button onClick={() => choose(s)} className="flex min-h-14 w-full items-center gap-3 rounded-card bg-warn-50 px-5 py-3 text-start">
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-warn-ink">بدأته ولم ترسله</span>
                      <span className="font-semibold">{s.name}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold text-ksu-ink">أكمل</span>
                  </button>
                </li>
              ),
          )}
        </ul>
      )}

      <div className="mt-6 space-y-7">
        {(Object.keys(categories) as ServiceCategory[]).map((c) => {
          const items = filtered.filter((s) => s.category === c)
          if (!items.length) return null
          return (
            <section key={c} aria-labelledby={`cat-${c}`}>
              <div className="mb-3 flex items-center gap-2 px-1">
                <span className="text-muted" aria-hidden>
                  {catIcon[c]}
                </span>
                <h2 id={`cat-${c}`} className="font-bold">
                  {categories[c].title}
                </h2>
              </div>
              <Card as="ul" className="divide-y divide-ink/5 overflow-hidden">
                {items.map((s) => (
                  <li key={s.id}>
                    <button
                      onClick={() => choose(s)}
                      className="flex min-h-16 w-full items-center gap-3 px-5 py-3.5 text-start transition hover:bg-ksu-50/60 focus-visible:rounded-none focus-visible:outline-offset-[-3px] active:bg-ksu-50"
                    >
                      <span className="min-w-0 flex-1">
                        <span className={cx('block font-semibold', s.blockedReason && 'text-muted')}>{s.name}</span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {s.paused ? 'متوقفة مؤقتًا' : s.blockedReason ? 'غير متاحة لحسابك' : s.eta ? `المدة المتوقعة: ${s.eta}` : 'متاحة'}
                          {s.paid && ' · باشتراك'}
                        </span>
                      </span>
                      {s.blockedReason ? <Lock size={18} className="text-muted" aria-label="مقفلة" /> : <ChevronLeft size={18} className="text-muted" aria-hidden />}
                    </button>
                  </li>
                ))}
              </Card>
            </section>
          )
        })}
        {filtered.length === 0 && (
          <p className="py-10 text-center text-muted" role="status">
            لا توجد خدمة بهذا الاسم
          </p>
        )}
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
            <div className="flex gap-3 rounded-3xl bg-ink/5 p-4">
              <Lock className="shrink-0 text-muted" aria-hidden />
              <div>
                <div className="font-bold">{blocked.name}</div>
                <p className="mt-1 text-sm leading-relaxed text-ink/80">{blocked.blockedReason}</p>
              </div>
            </div>
            <Link to="/care" className="flex min-h-11 items-center justify-center text-sm font-bold text-ksu-ink underline-offset-4 hover:underline">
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
  const [tried, setTried] = useState(false)
  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-2 text-sm font-bold text-ksu-ink">
        <Info size={18} aria-hidden /> شروط ووصف الخدمة
      </div>
      <div className="rounded-3xl bg-card p-5 text-[15px] leading-loose whitespace-pre-line shadow-soft">{service.terms}</div>
      <label
        className={cx(
          'flex min-h-13 items-center gap-3 rounded-full px-4 text-sm font-semibold focus-within:ring-2 focus-within:ring-accent-ink',
          tried && !ok ? 'bg-bad-50 text-bad-ink' : 'bg-ksu-50',
        )}
      >
        <input type="checkbox" className="peer sr-only" checked={ok} onChange={(e) => setOk(e.target.checked)} />
        <span className={cx('grid size-6 shrink-0 place-items-center rounded-md border-2 transition', ok ? 'border-ksu bg-ksu text-white' : 'border-ksu/50 bg-card')} aria-hidden>
          {ok && <Check size={16} strokeWidth={3} />}
        </span>
        <span className="text-ink">قرأت الشروط وأوافق عليها</span>
      </label>
      {tried && !ok && (
        <p className="px-2 text-sm text-bad-ink" role="alert">
          يلزم الموافقة على الشروط للمتابعة
        </p>
      )}
      <Btn className="w-full" onClick={() => (ok ? onAccept() : setTried(true))}>
        متابعة للتقديم
      </Btn>
    </div>
  )
}

function Field({ f, value, error, onChange }: { f: FormField; value?: string; error?: string; onChange: (v: string) => void }) {
  const id = useId()
  const errId = `${id}-err`
  const hintId = `${id}-hint`
  const describedBy = [error && errId, f.hint && hintId].filter(Boolean).join(' ') || undefined
  const input = cx(
    'min-h-13 w-full rounded-2xl border bg-card px-4 outline-none transition focus:border-ksu focus:ring-2 focus:ring-ksu/25',
    error ? 'border-bad-ink/70' : 'border-ink/15',
  )
  const common = { id, 'aria-required': f.required || undefined, 'aria-invalid': !!error || undefined, 'aria-describedby': describedBy }

  return (
    <div data-field={f.key}>
      <label className="mb-2 block text-sm font-bold" htmlFor={f.type === 'select' ? undefined : id} id={`${id}-label`}>
        {f.label} {f.required ? <span className="text-bad-ink">*</span> : <span className="text-xs font-medium text-muted">(اختياري)</span>}
      </label>
      {f.type === 'textarea' ? (
        <textarea {...common} rows={3} className={cx(input, 'py-3')} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      ) : f.type === 'select' ? (
        <ChoiceChips options={f.options!} value={value} onChange={onChange} labelledBy={`${id}-label`} invalid={!!error} describedBy={describedBy} />
      ) : f.type === 'file' ? (
        <label
          className={cx(
            'flex min-h-13 items-center gap-3 rounded-2xl border-2 border-dashed px-4 text-sm focus-within:ring-4 focus-within:ring-ksu/20',
            error ? 'border-bad-ink/70 bg-bad-50' : 'border-ksu/40 bg-ksu-50/60 text-ksu-ink',
          )}
        >
          <Paperclip size={18} aria-hidden />
          <span className={cx('flex-1 truncate', value && 'font-semibold text-ink')}>{value || 'اختر ملفاً (PDF أو صورة، حتى 5MB)'}</span>
          <input {...common} type="file" accept="image/*,.pdf" className="sr-only" onChange={(e) => onChange(e.target.files?.[0]?.name ?? '')} />
        </label>
      ) : (
        <input {...common} type={f.type} className={input} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      )}
      {f.hint && (
        <p id={hintId} className="mt-1.5 text-xs text-muted">
          {f.hint}
        </p>
      )}
      {error && (
        <p id={errId} className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-bad-ink">
          <CircleAlert size={14} aria-hidden /> {error}
        </p>
      )}
    </div>
  )
}

function RequestForm({ service, editing, duplicate, onBack, onSubmit }: { service: Service; editing?: StudentRequest; duplicate?: StudentRequest; onBack: () => void; onSubmit: (a: Record<string, string>) => Promise<void> }) {
  const [draft] = useState(() => (editing ? null : readDraft(service.id)))
  const [answers, setAnswers] = useState<Record<string, string>>(editing?.answers ?? draft ?? {})
  const [restored, setRestored] = useState(!!draft)
  const [busy, setBusy] = useState(false)
  const [tried, setTried] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const missing = service.fields.filter((f) => f.required && !answers[f.key])
  const set = (k: string, v: string) => setAnswers((a) => ({ ...a, [k]: v }))
  useEffect(() => {
    if (!editing && !busy) saveDraft(service, answers)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers])
  const reason = editing?.events.findLast((e) => e.note)?.note

  if (busy)
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center text-center">
        <Lottie name="send" className="h-52 w-72" />
        <p role="status" className="mt-4 font-bold">
          {service.workflow ? `نرسل طلبك إلى ${service.workflow.length} إدارات` : `نرسل طلبك إلى ${depts[deptOfService(service.id)].name}`}
        </p>
      </div>
    )

  return (
    <div className="mx-auto max-w-2xl">
      <button onClick={onBack} className="mb-3 inline-flex min-h-11 items-center gap-1 rounded-full pe-3 text-sm font-semibold text-ksu-ink">
        <ChevronRight size={18} aria-hidden /> {editing ? 'كل الخدمات' : 'تغيير الخدمة'}
      </button>
      <PageTitle back={false} title={service.name} subtitle={editing ? `تعديل الطلب ${editing.id}` : service.eta ? `المدة المتوقعة للرد: ${service.eta}` : undefined} />
      {reason && (
        <p className="mb-5 rounded-3xl bg-bad-50 p-4 text-sm leading-relaxed">
          <b className="text-bad-ink">المطلوب منك:</b> {reason}
        </p>
      )}
      {restored && (
        <div className="mb-5 flex items-center gap-3 rounded-3xl bg-ksu-50 py-1 ps-4 pe-2 text-sm" role="status">
          <span className="flex-1">رجعنا لك ما كتبته آخر مرة.</span>
          <button
            type="button"
            onClick={() => {
              clearDraft(service.id)
              setAnswers({})
              setRestored(false)
            }}
            className="min-h-11 rounded-xl px-3 font-semibold text-ksu-ink hover:bg-ink/5"
          >
            ابدأ من جديد
          </button>
        </div>
      )}

      {duplicate && (
        <div className="mb-5 flex gap-3 rounded-3xl border border-warn/40 bg-warn-50 p-4 text-sm leading-relaxed" role="note">
          <Info className="mt-0.5 shrink-0 text-warn-ink" size={20} aria-hidden />
          <div>
            لديك طلب مماثل{' '}
            <b dir="ltr" className="tabular-nums">
              #{duplicate.id}
            </b>{' '}
            قيد المتابعة. نأمل عدم تكرار الطلب إن كان لنفس الغرض.{' '}
            <Link to={`/requests?open=${duplicate.id}`} className="font-bold text-ksu-ink underline underline-offset-4">
              تابع طلبك السابق
            </Link>
          </div>
        </div>
      )}

      <form
        ref={formRef}
        noValidate
        className="space-y-5"
        onSubmit={async (e) => {
          e.preventDefault()
          setTried(true)
          if (missing.length) {
            // focus the first invalid field
            const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${missing[0].key}"] input, [data-field="${missing[0].key}"] textarea, [data-field="${missing[0].key}"] [role=radio]`)
            el?.focus()
            return
          }
          setBusy(true)
          await onSubmit(answers)
        }}
      >
        <Card className="space-y-6 p-5 sm:p-6">
          {service.fields.map((f) => (
            <Field key={f.key} f={f} value={answers[f.key]} onChange={(v) => set(f.key, v)} error={tried && f.required && !answers[f.key] ? 'هذا الحقل مطلوب' : undefined} />
          ))}
        </Card>

        {tried && missing.length > 0 && (
          <p className="text-center text-sm font-semibold text-bad-ink" role="alert">
            أكمل الحقول المطلوبة ({missing.length})
          </p>
        )}
        <Btn type="submit" className="w-full">
          {editing ? 'إعادة الإرسال' : 'إرسال الطلب'}
        </Btn>
      </form>
    </div>
  )
}

function Success({ r, onAnother }: { r: StudentRequest; onAnother: () => void }) {
  const faceRef = useRef<HTMLDivElement>(null)
  return (
    <div className="flex flex-col items-center pt-8 text-center">
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.5 }}
        onAnimationComplete={() => faceRef.current && celebrate(faceRef.current, 40)}
        ref={faceRef}
      >
        <Yosr pose="celebrate" className="h-52" />
      </motion.div>
      <h1 id="page-title" tabIndex={-1} className="mt-8 text-2xl font-bold outline-none">
        تم إرسال طلبك بنجاح
      </h1>
      <p className="mt-2 text-muted">{r.serviceName}</p>
      <div className="mt-4 font-bold tabular-nums" dir="ltr">
        #{r.id}
      </div>
      <p className="mt-4 max-w-xs text-sm text-muted">سيصلك إشعار عند تحديث حالة الطلب.</p>
      <div className="mt-10 flex w-full max-w-sm flex-col gap-3">
        <Link to={`/requests?open=${r.id}`} className="flex min-h-13 items-center justify-center rounded-pill bg-ksu font-bold text-white shadow-lift">
          متابعة الطلب
        </Link>
        <button onClick={onAnother} className="min-h-13 rounded-pill bg-ink/5 font-bold hover:bg-ink/10">
          تقديم طلب آخر
        </button>
      </div>
    </div>
  )
}
