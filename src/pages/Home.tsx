import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, ChevronLeft, Clock, Plus, Star, TriangleAlert } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Card, cx, SectionTitle } from '../components/ui'
import { services } from '../data/services'
import { isOpen } from '../lib/format'
import { useStore } from '../lib/store'

type Panel = 'available' | 'approved' | 'rejected'

const panels: { id: Panel; title: string; fill: string }[] = [
  { id: 'available', title: 'الخدمات المتاحة', fill: 'bg-ksu' },
  { id: 'approved', title: 'الخدمات الحاصل عليها', fill: 'bg-ok' },
  { id: 'rejected', title: 'الطلبات المرفوضة', fill: 'bg-bad' },
]

function Update({ to, icon, iconClass, title, text, tone }: { to: string; icon: ReactNode; iconClass: string; title: string; text: string; tone?: 'bad' }) {
  return (
    <Link
      to={to}
      className={cx(
        'flex min-h-18 items-center gap-3 rounded-3xl p-4 text-sm transition active:scale-[0.99]',
        tone === 'bad' ? 'border border-bad-ink/25 bg-bad-50' : 'bg-card shadow-soft',
      )}
    >
      <span className={cx('grid size-10 shrink-0 place-items-center rounded-full', iconClass)} aria-hidden>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <b className={cx('block', tone === 'bad' && 'text-bad-ink')}>{title}</b>
        <span className="block text-muted">{text}</span>
      </span>
      <ChevronLeft size={18} className={tone === 'bad' ? 'text-bad-ink' : 'text-muted'} aria-hidden />
    </Link>
  )
}

export default function Home() {
  const { student, requests } = useStore()
  const [open, setOpen] = useState<Panel | null>(null)
  const uid = useId()
  if (!student) return null

  const following = requests.filter((r) => isOpen(r.status) && r.status !== 'returned')
  const needsFix = requests.find((r) => r.status === 'returned')
  const toRate = requests.find((r) => r.status === 'approved' && !r.rating)
  const available = services.filter((s) => !s.blockedReason)

  const chips: Record<Panel, { key: string; label: string; to: string }[]> = {
    available: available.slice(0, 5).map((s) => ({ key: String(s.id), label: s.name, to: `/new?service=${s.id}` })),
    approved: requests
      .filter((r) => r.status === 'approved')
      .slice(0, 5)
      .map((r) => ({ key: String(r.id), label: r.serviceName, to: `/requests?open=${r.id}` })),
    rejected: requests
      .filter((r) => r.status === 'rejected')
      .slice(0, 5)
      .map((r) => ({ key: String(r.id), label: r.serviceName, to: `/requests?open=${r.id}` })),
  }
  const counts: Record<Panel, number> = {
    available: available.length,
    approved: requests.filter((r) => r.status === 'approved').length,
    rejected: requests.filter((r) => r.status === 'rejected').length,
  }
  const more: Record<Panel, string> = { available: '/new', approved: '/requests?tab=approved', rejected: '/requests?tab=rejected' }
  const hasUpdates = needsFix || following.length > 0 || toRate

  return (
    <div className="flex flex-col gap-7 lg:grid lg:grid-cols-[1fr_1.2fr] lg:items-start lg:gap-x-10 lg:gap-y-6">
      <h1 id="page-title" tabIndex={-1} className="sr-only">
        الرئيسية
      </h1>

      {/* بطاقة الطالب */}
      <Link to="/info" className="block rounded-full lg:col-start-1 lg:row-start-1" aria-label={`${student.name} – عرض بيانات الطالب`}>
        <Card className="flex items-center gap-4 rounded-full py-3 ps-3 pe-5 transition active:scale-[0.99]">
          <Avatar name={student.name} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-xl font-bold text-ksu-ink">{student.name}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
              <span dir="ltr" className="tabular-nums">
                {student.id}
              </span>
              <span aria-hidden>·</span>
              <span className="font-semibold text-ok-ink">{student.status}</span>
            </div>
          </div>
          <ChevronLeft className="shrink-0 text-muted" aria-hidden />
        </Card>
      </Link>

      {/* الكبسولات الرئيسية */}
      <div className="space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {panels.map((p) => {
          const expanded = open === p.id
          const list = chips[p.id]
          const regionId = `${uid}-${p.id}`
          return (
            <motion.div
              layout
              key={p.id}
              className={cx('overflow-hidden rounded-pill', expanded && 'bg-card shadow-soft')}
              transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
            >
              <motion.button
                layout="position"
                onClick={() => setOpen(expanded ? null : p.id)}
                aria-expanded={expanded}
                aria-controls={regionId}
                className={cx(p.fill, 'flex h-20 w-full items-center justify-center gap-2.5 rounded-pill text-xl font-bold text-white transition active:scale-[0.99]', expanded && 'rounded-b-none')}
              >
                {p.title}
                <span className="rounded-full bg-white/20 px-2 text-sm tabular-nums">
                  {counts[p.id]}
                </span>
                <ChevronDown size={20} aria-hidden className={cx('transition-transform', expanded && 'rotate-180')} />
              </motion.button>
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div id={regionId} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28 }}>
                    <ul className="flex flex-col items-center gap-2.5 px-5 pt-5 pb-6">
                      {list.length === 0 && <li className="py-2 text-sm text-muted">لا توجد عناصر 🎉</li>}
                      {list.map((c) => (
                        <li key={c.key} className="max-w-full">
                          <Link to={c.to} className={cx(p.fill, 'flex min-h-11 max-w-full items-center truncate rounded-full px-5 text-sm font-semibold text-white transition hover:brightness-110 active:scale-95')}>
                            {c.label}
                          </Link>
                        </li>
                      ))}
                      <li className="mt-1">
                        <Link to={more[p.id]} className="flex min-h-11 items-center rounded-full bg-ink/5 px-6 text-sm font-bold hover:bg-ink/10">
                          المزيد
                        </Link>
                      </li>
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}

        <Link
          to="/new"
          className="!mt-7 flex h-24 items-center justify-center gap-4 rounded-pill bg-ok text-3xl font-bold text-white shadow-ok transition hover:bg-ok-600 active:scale-[0.98]"
        >
          <span className="grid size-13 place-items-center rounded-full bg-white text-ok" aria-hidden>
            <Plus size={34} strokeWidth={3.2} />
          </span>
          طلب جديد
        </Link>
      </div>

      {/* تحديثات ذكية بدل النوافذ المنبثقة */}
      {hasUpdates && (
        <section aria-labelledby={`${uid}-updates`} className="lg:col-start-1 lg:row-start-2">
          <SectionTitle>
            <span id={`${uid}-updates`}>تحديثات تهمّك</span>
          </SectionTitle>
          <div className="space-y-3">
            {needsFix && (
              <Update
                to={`/requests?open=${needsFix.id}`}
                tone="bad"
                icon={<TriangleAlert size={20} />}
                iconClass="bg-card text-bad-ink"
                title="طلب يحتاج تعديل"
                text={`${needsFix.serviceName} · اطّلع على ملاحظة الموظف`}
              />
            )}
            {following.length > 0 && (
              <Update
                to="/requests"
                icon={<Clock size={20} />}
                iconClass="bg-warn-50 text-warn-ink"
                title={`${following.length} طلب قيد المتابعة`}
                text={`آخرها: ${following[0].serviceName}`}
              />
            )}
            {toRate && (
              <Update
                to={`/requests?open=${toRate.id}`}
                icon={<Star size={20} className="fill-current" />}
                iconClass="bg-warn-50 text-warn-ink"
                title={`قيّم خدمة ${toRate.serviceName}`}
                text="رأيك يساعدنا نحسّن الخدمة · 5 ثوانٍ فقط"
              />
            )}
          </div>
        </section>
      )}
    </div>
  )
}
