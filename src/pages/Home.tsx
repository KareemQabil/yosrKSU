import { motion } from 'motion/react'
import { ArrowLeft, ChevronLeft, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PollCard } from '../components/PollCard'
import { cx, SectionTitle } from '../components/ui'
import { Yosr } from '../components/Yosr'
import { services } from '../data/services'
import { isOpen, nReplies, nVotes, plural } from '../lib/format'
import { sections, toneCls, type SectionId } from '../lib/sections'
import { useStore } from '../lib/store'
import { ActivityRow, upcoming } from './Activities'
import { lastActivity } from './Community'
import { byNewest } from './News'

/** مربع قسم: لونه ثابت، ومحتواه آخر ما حدث في القسم */
function Tile({ section, to, label, title, meta, i, className }: { section: SectionId; to: string; label: string; title: string; meta: string; i: number; className?: string }) {
  const { tone, icon: Icon } = sections[section]
  const t = toneCls[tone]
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', bounce: 0.4, duration: 0.7, delay: 0.08 + i * 0.07 }}
      whileHover="hover"
      whileTap={{ scale: 0.96 }}
    >
      <Link to={to} className={cx('relative flex h-full min-h-44 flex-col overflow-hidden rounded-card p-5', t.tint)}>
        <span className={cx('flex items-center justify-between text-sm font-bold', t.ink)}>
          {label}
          <motion.span aria-hidden variants={{ hover: { rotate: -14, scale: 1.25 } }} transition={{ type: 'spring', stiffness: 400, damping: 9 }}>
            <Icon size={24} />
          </motion.span>
        </span>
        <span className="mt-auto line-clamp-3 pt-6 leading-relaxed font-bold">{title}</span>
        <span className="mt-1 text-xs text-ink/75">{meta}</span>
      </Link>
    </motion.div>
  )
}

function Todo({ to, title, text, urgent }: { to: string; title: string; text: string; urgent?: boolean }) {
  return (
    <li>
      <Link to={to} className={cx('flex min-h-18 items-center gap-3 rounded-card p-4 transition hover:-translate-x-1 active:scale-[0.98]', urgent ? 'bg-bad-50' : 'bg-card shadow-soft')}>
        <span className="min-w-0 flex-1">
          <span className={cx('block font-semibold', urgent && 'text-bad-ink')}>{title}</span>
          <span className="block truncate text-sm text-muted">{text}</span>
        </span>
        <ChevronLeft size={18} className="shrink-0 text-muted" aria-hidden />
      </Link>
    </li>
  )
}

const More = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="group flex min-h-11 items-center gap-1 text-sm font-semibold text-ksu-ink">
    {children} <ArrowLeft size={16} className="transition group-hover:-translate-x-1" aria-hidden />
  </Link>
)

function greeting() {
  const h = new Date().getHours()
  return h >= 4 && h < 12 ? 'صباح الخير' : 'مساء الخير'
}

export default function Home() {
  const { student, requests, posts, topics, ideas, polls } = useStore()
  if (!student) return null

  const following = requests.filter((r) => isOpen(r.status) && r.status !== 'returned')
  const needsFix = requests.find((r) => r.status === 'returned')
  const toRate = requests.find((r) => r.status === 'approved' && !r.rating)
  const news = posts.filter((p) => p.published && p.type !== 'activity').sort(byNewest)[0]
  const events = upcoming(posts)
  const talk = topics.filter((t) => !t.hidden).sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)))[0]
  const idea = [...ideas].sort((a, b) => b.votes - a.votes)[0]
  const poll = polls.find((p) => p.active)
  const count = (s: string) => requests.filter((r) => r.status === s).length
  const todo = Number(!!needsFix) + following.length

  return (
    <div className="space-y-10">
      <section className="grid gap-3 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.35, duration: 0.6 }}
          className="relative overflow-hidden on-blue rounded-card bg-[linear-gradient(135deg,#0a7cb3,#075f8b)] p-6 sm:p-8 lg:col-span-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 id="page-title" tabIndex={-1} className="text-3xl leading-snug font-bold outline-none">
                {greeting()}، {student.name.split(' ')[0]}
              </h1>
              <p className="mt-1">{plural(todo, ['كل طلباتك منتهية، يومك خفيف.', 'عندك طلب واحد قيد المتابعة.', 'عندك طلبان قيد المتابعة.', 'طلبات قيد المتابعة.', 'طلبًا قيد المتابعة.'])}</p>
            </div>
            <Yosr onBlue className="size-20 shrink-0 sm:size-24" />
          </div>
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <Link to="/new" className="group flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white px-8 text-lg font-bold text-[#0a6a99] transition hover:-translate-y-0.5 active:scale-95">
              <Plus size={22} strokeWidth={3} className="transition-transform duration-300 group-hover:rotate-90" aria-hidden /> طلب جديد
            </Link>
            <div className="grid grid-cols-3 gap-6 sm:flex sm:gap-10">
              {[
                { to: '/new', label: 'خدمات متاحة', n: services.filter((s) => !s.blockedReason).length },
                { to: '/requests?tab=approved', label: 'طلبات معتمدة', n: count('approved') },
                { to: '/requests?tab=rejected', label: 'طلبات مرفوضة', n: count('rejected') },
              ].map((s) => (
                <Link key={s.label} to={s.to} className="flex flex-col">
                  <span className="text-2xl font-bold tabular-nums">{s.n}</span>
                  <span className="text-xs">{s.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      <section aria-label="آخر المستجدات" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {news && <Tile i={0} section="news" to={`/news/${news.id}`} label="آخر الأخبار" title={news.title} meta="اقرأ الخبر" className="col-span-2" />}
        {talk && <Tile i={1} section="community" to={`/community/${talk.id}`} label="المنتدى" title={talk.title} meta={nReplies(talk.replies.filter((r) => !r.hidden).length)} />}
        {idea && <Tile i={2} section="ideas" to="/ideas" label="الأفكار" title={idea.title} meta={nVotes(idea.votes)} />}
      </section>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-8">
        <section className="min-w-0">
          <SectionTitle action={<More to="/activities">كل الأنشطة</More>}>لا يفوتك</SectionTitle>
          <ul className="space-y-3">
            {events.slice(0, 2).map((p, i) => (
              <ActivityRow key={p.id} p={p} i={i} />
            ))}
          </ul>
          {events.length === 0 && <p className="text-sm text-muted">لا توجد أنشطة قادمة حاليًا.</p>}
        </section>

        <div className="min-w-0 space-y-10">
          {(needsFix || following.length > 0 || toRate) && (
            <section>
              <SectionTitle>يحتاج متابعتك</SectionTitle>
              <ul className="space-y-3">
                {needsFix && <Todo urgent to={`/requests?open=${needsFix.id}`} title="طلب يحتاج تعديل" text={needsFix.serviceName} />}
                {following.length > 0 && <Todo to="/requests" title={`طلبات قيد المتابعة: ${following.length}`} text={`آخرها: ${following[0].serviceName}`} />}
                {toRate && <Todo to={`/requests?open=${toRate.id}`} title="قيّم خدمة حصلت عليها" text={toRate.serviceName} />}
              </ul>
            </section>
          )}
        </div>
        {poll && (
          <div className="lg:col-span-2">
            <PollCard poll={poll} />
          </div>
        )}
      </div>
    </div>
  )
}
