import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { guide } from '../data/operations'
import { liveServices } from '../data/services'
import { statusMeta } from '../lib/format'
import { useStore } from '../lib/store'
import { matches } from '../lib/text'
import { EmptyState, inputCls, Sheet } from './ui'

interface Hit {
  to: string
  title: string
  meta?: string
  /** كلمات إضافية يبحث بها الطالب ولا تظهر */
  also?: string
}

const pages: Hit[] = [
  { to: '/requests', title: 'طلباتي', also: 'متابعة حالة الطلب' },
  { to: '/calendar', title: 'التقويم', also: 'مواعيد تواريخ' },
  { to: '/documents', title: 'وثائقي', also: 'إقامة جواز بطاقة تجديد انتهاء iqama passport' },
  { to: '/stipend', title: 'مكافآتي', also: 'راتب فلوس صرف stipend' },
  { to: '/appointments', title: 'مواعيدي', also: 'حجز موعد' },
  { to: '/journey', title: 'رحلتي', also: 'خطوات البداية journey' },
  { to: '/guide', title: 'الدليل', also: 'أسئلة متكررة guide help' },
  { to: '/care', title: 'العناية بالمستفيدين', also: 'تواصل شكوى مساعدة support' },
  { to: '/community', title: 'المنتدى' },
  { to: '/community?tab=meetups', title: 'اللقاءات', also: 'مذاكرة كرة' },
  { to: '/ideas', title: 'الأفكار', also: 'اقتراح' },
  { to: '/activities', title: 'الأنشطة', also: 'فعاليات رحلات' },
  { to: '/certificates', title: 'شهاداتي' },
  { to: '/info', title: 'بيانات الطالب', also: 'معدل قبول أسرة' },
  { to: '/personal', title: 'شخصي', also: 'إعدادات المظهر الحركة داكن آيبان' },
]

/** بحث واحد في الخدمات والصفحات والدليل والطلبات والأخبار والمنتدى */
export function SearchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="بحث في يُسر">
      <Results onPick={onClose} />
    </Sheet>
  )
}

function Results({ onPick }: { onPick: () => void }) {
  const { posts, topics, requests } = useStore()
  const [q, setQ] = useState('')
  const all: { label: string; hits: Hit[] }[] = [
    { label: 'خدمات', hits: liveServices().map((s) => ({ to: `/new?service=${s.id}`, title: s.name, meta: s.paused ? 'متوقفة مؤقتًا' : s.blockedReason ? 'غير متاحة لحسابك' : s.eta })) },
    { label: 'صفحات', hits: pages },
    { label: 'طلباتي', hits: requests.map((r) => ({ to: `/requests?tab=all&open=${r.id}`, title: r.serviceName, meta: `#${r.id} · ${statusMeta[r.status].label}`, also: String(r.id) })) },
    { label: 'إجابات', hits: guide.map((g) => ({ to: `/guide?open=${g.id}`, title: g.q.ar, also: `${g.a.ar} ${g.q.en} ${g.a.en}` })) },
    { label: 'أخبار وأنشطة', hits: posts.filter((p) => p.published).map((p) => ({ to: `/${p.type === 'activity' ? 'activities' : 'news'}/${p.id}`, title: p.title, also: p.body })) },
    { label: 'المنتدى', hits: topics.filter((t) => !t.hidden).map((t) => ({ to: `/community/${t.id}`, title: t.title, also: t.body })) },
  ]
  const s = q.trim()
  const groups = all.map((g) => ({ ...g, hits: s ? g.hits.filter((h) => matches(`${h.title} ${h.also ?? ''}`, s)).slice(0, 5) : g.label === 'صفحات' ? g.hits.slice(0, 6) : [] })).filter((g) => g.hits.length)
  const total = groups.reduce((n, g) => n + g.hits.length, 0)
  return (
    <div className="min-h-[50dvh] pb-4">
      <input data-autofocus type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} aria-label="ابحث" placeholder="تأشيرة، مكافأة، صيانة" className={inputCls} />
      <p className="sr-only" role="status">
        {s ? `عدد النتائج: ${total}` : ''}
      </p>
      {groups.map((g) => (
        <section key={g.label} className="mt-5">
          <h3 className="mb-1 text-xs font-bold text-muted">{s ? g.label : 'الأكثر استخدامًا'}</h3>
          <ul>
            {g.hits.map((h) => (
              <li key={h.to}>
                <Link to={h.to} onClick={onPick} className="flex min-h-12 items-center gap-3 rounded-xl px-2 py-2 hover:bg-ink/5">
                  <span className="min-w-0 flex-1 leading-relaxed font-semibold">{h.title}</span>
                  {h.meta && <span className="shrink-0 text-xs text-muted">{h.meta}</span>}
                  <ChevronLeft size={16} className="shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {s && !total && (
        <EmptyState
          pose="think"
          title="لم نجد ما تبحث عنه"
          action={
            <Link to="/care" onClick={onPick} className="inline-flex min-h-11 items-center rounded-xl bg-ksu px-6 font-semibold text-white hover:bg-ksu-600">
              اسأل الإدارة
            </Link>
          }
        />
      )}
    </div>
  )
}
