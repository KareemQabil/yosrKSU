import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, ChevronLeft, Clock, Plus, Star, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Card, cx } from '../components/ui'
import { services } from '../data/services'
import { isOpen } from '../lib/format'
import { useStore } from '../lib/store'

type Panel = 'available' | 'approved' | 'rejected'

const panels: { id: Panel; title: string; color: string; chip: string }[] = [
  { id: 'available', title: 'الخدمات المتاحة', color: 'bg-ksu', chip: 'bg-ksu' },
  { id: 'approved', title: 'الخدمات الحاصل عليها', color: 'bg-ok', chip: 'bg-ok' },
  { id: 'rejected', title: 'الطلبات المرفوضة', color: 'bg-bad', chip: 'bg-bad' },
]

export default function Home() {
  const { student, requests } = useStore()
  const [open, setOpen] = useState<Panel | null>(null)
  if (!student) return null

  const open_ = requests.filter((r) => isOpen(r.status))
  const needsFix = requests.find((r) => r.status === 'returned')
  const toRate = requests.find((r) => r.status === 'approved' && !r.rating)

  const chips: Record<Panel, { key: string; label: string; to: string }[]> = {
    available: services
      .filter((s) => !s.blockedReason)
      .slice(0, 5)
      .map((s) => ({ key: String(s.id), label: s.name, to: `/new?service=${s.id}` })),
    approved: requests
      .filter((r) => r.status === 'approved')
      .slice(0, 5)
      .map((r) => ({ key: String(r.id), label: r.serviceName, to: `/requests?open=${r.id}` })),
    rejected: requests
      .filter((r) => r.status === 'rejected')
      .slice(0, 5)
      .map((r) => ({ key: String(r.id), label: r.serviceName, to: `/requests?open=${r.id}` })),
  }
  const more: Record<Panel, string> = { available: '/new', approved: '/requests?tab=approved', rejected: '/requests?tab=rejected' }

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1fr_1.2fr] lg:items-start lg:gap-x-8 lg:gap-y-4">
      <div className="lg:col-start-1 lg:row-start-1">
        {/* بطاقة الطالب */}
        <Link to="/info" className="block">
          <Card className="flex items-center gap-4 rounded-full py-3 ps-3 pe-6 transition active:scale-[0.99]">
            <Avatar name={student.name} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xl font-bold text-ksu">{student.name}</div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                <span dir="ltr">{student.id}</span>
                <span>·</span>
                <span className="font-semibold text-ok-600">{student.status}</span>
              </div>
            </div>
            <ChevronLeft className="text-muted" />
          </Card>
        </Link>
      </div>

      {/* تنبيهات ذكية بدل النوافذ المنبثقة */}
      <div className="order-last space-y-3 lg:order-none lg:col-start-1 lg:row-start-2">
        {(needsFix || open_.length > 0 || toRate) && <h2 className="px-2 text-sm font-bold text-muted">تحديثات تهمّك</h2>}
        {needsFix && (
          <Link to={`/requests?open=${needsFix.id}`} className="flex items-center gap-3 rounded-3xl border border-bad/20 bg-bad-50 p-4 text-sm">
            <TriangleAlert className="shrink-0 text-bad" size={22} />
            <div className="flex-1">
              <b className="text-bad">طلب يحتاج تعديل</b>
              <div className="text-ink/70">{needsFix.serviceName} · اضغط لرؤية ملاحظة الموظف</div>
            </div>
            <ChevronLeft size={18} className="text-bad" />
          </Link>
        )}
        {open_.filter((r) => r.status !== 'returned').length > 0 && (
          <Link to="/requests" className="flex items-center gap-3 rounded-3xl bg-white p-4 text-sm shadow-soft">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-warn-50 text-[#9a6b00]">
              <Clock size={20} />
            </span>
            <div className="flex-1">
              <b>{open_.filter((r) => r.status !== 'returned').length} طلب قيد المتابعة</b>
              <div className="text-muted">آخرها: {open_[0].serviceName}</div>
            </div>
            <ChevronLeft size={18} className="text-muted" />
          </Link>
        )}
        {toRate && (
          <Link to={`/requests?open=${toRate.id}`} className="flex items-center gap-3 rounded-3xl bg-white p-4 text-sm shadow-soft">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#fff4d6] text-[#d89b00]">
              <Star size={20} className="fill-current" />
            </span>
            <div className="flex-1">
              <b>قيّم خدمة {toRate.serviceName}</b>
              <div className="text-muted">رأيك يساعدنا نحسّن الخدمة · 5 ثوانٍ فقط</div>
            </div>
            <ChevronLeft size={18} className="text-muted" />
          </Link>
        )}
      </div>

      <div className="space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {panels.map((p) => {
          const isOpenPanel = open === p.id
          const list = chips[p.id]
          return (
            <motion.div layout key={p.id} className={cx('overflow-hidden rounded-pill', isOpenPanel ? 'bg-white shadow-soft' : '')} transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}>
              <motion.button
                layout="position"
                onClick={() => setOpen(isOpenPanel ? null : p.id)}
                aria-expanded={isOpenPanel}
                className={cx(p.color, 'flex h-20 w-full items-center justify-center gap-2 rounded-pill text-xl font-bold text-white transition active:scale-[0.99]', isOpenPanel && 'rounded-b-none')}
              >
                {p.title}
                <span className="rounded-full bg-white/20 px-2 text-sm">{p.id === 'available' ? services.filter((s) => !s.blockedReason).length : list.length}</span>
                <ChevronDown size={20} className={cx('transition-transform', isOpenPanel && 'rotate-180')} />
              </motion.button>
              <AnimatePresence initial={false}>
                {isOpenPanel && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28 }}>
                    <div className="flex flex-col items-center gap-2.5 px-5 py-5">
                      {list.length === 0 && <p className="py-2 text-sm text-muted">لا توجد عناصر 🎉</p>}
                      {list.map((c) => (
                        <Link key={c.key} to={c.to} className={cx(p.chip, 'max-w-full truncate rounded-full px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 active:scale-95')}>
                          {c.label}
                        </Link>
                      ))}
                      <Link to={more[p.id]} className="mt-1 rounded-full bg-black/5 px-5 py-2 text-sm font-bold text-ink">
                        المزيد
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}

        <Link
          to="/new"
          className="!mt-8 flex h-24 items-center justify-center gap-4 rounded-pill bg-ok text-3xl font-bold text-white shadow-[0_14px_34px_-12px_rgb(0_191_79/0.6)] transition active:scale-[0.98]"
        >
          <span className="grid size-13 place-items-center rounded-full bg-white text-ok">
            <Plus size={34} strokeWidth={3.2} />
          </span>
          طلب جديد
        </Link>
      </div>
    </div>
  )
}
