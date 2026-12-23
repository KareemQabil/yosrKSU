import { Bell, ChevronLeft, Eye, FileText, Headset, LayoutDashboard, Lightbulb, LogOut, MessagesSquare, Newspaper, Vote } from 'lucide-react'
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { DemoStrip, SkipLink, useRouteFocus } from '../components/AppShell'
import { cx, Logo, PageTitle, ThemeToggle } from '../components/ui'
import type { CareTicket, StudentRequest, Topic } from '../data/types'
import { toneAt } from '../lib/sections'
import { useStore } from '../lib/store'
import { Alerts, Polls, Posts } from './Content'
import { CareInbox, Forum, IdeasAdmin, RequestsAdmin } from './Students'

const nav = [
  { to: '/admin', label: 'نظرة عامة', icon: LayoutDashboard },
  { to: '/admin/posts', label: 'المحتوى', icon: Newspaper },
  { to: '/admin/alerts', label: 'التنبيهات', icon: Bell },
  { to: '/admin/requests', label: 'الطلبات', icon: FileText },
  { to: '/admin/care', label: 'العناية', icon: Headset },
  { to: '/admin/forum', label: 'المنتدى', icon: MessagesSquare },
  { to: '/admin/ideas', label: 'الأفكار', icon: Lightbulb },
  { to: '/admin/polls', label: 'الاستطلاعات', icon: Vote },
]

export const needsDecision = (r: StudentRequest) => r.status === 'submitted' || r.status === 'in_review'
export const needsReply = (t: CareTicket) => t.status !== 'closed' && t.messages.findLast((m) => m.from !== 'bot')?.from === 'student'
export const isReported = (t: Topic) => !!t.reported || t.replies.some((r) => r.reported)

function usePending(): Record<string, number> {
  const { requests, tickets, topics, ideas } = useStore()
  return {
    '/admin/requests': requests.filter(needsDecision).length,
    '/admin/care': tickets.filter(needsReply).length,
    '/admin/forum': topics.filter(isReported).length,
    '/admin/ideas': ideas.filter((i) => i.status === 'new').length,
  }
}

export default function Admin() {
  const { login, logout } = useStore()
  const navigate = useNavigate()
  const pending = usePending()
  useRouteFocus((p) => `${nav.find((n) => n.to === p)?.label ?? 'لوحة التحكم'} · لوحة التحكم`)

  return (
    <div className="min-h-dvh">
      <SkipLink />
      <DemoStrip />
      <header className="on-blue sticky top-0 z-40 bg-ksu-600">
        <div className="mx-auto flex h-15 max-w-6xl items-center gap-1 px-4 lg:px-6">
          <Link to="/admin" className="flex items-center gap-3 rounded-lg" aria-label="لوحة تحكم يُسر">
            <Logo onBlue />
            <span className="hidden text-sm text-muted sm:block">لوحة التحكم</span>
          </Link>
          <button
            onClick={() => {
              login('student')
              navigate('/')
            }}
            className="ms-auto flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold hover:bg-ink/10"
          >
            <Eye size={18} aria-hidden /> عرض كطالب
          </button>
          <ThemeToggle />
          <button onClick={logout} aria-label="تسجيل الخروج" className="grid size-11 place-items-center rounded-full hover:bg-ink/10">
            <LogOut size={20} aria-hidden />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[13rem_1fr] lg:gap-10 lg:px-6">
        <nav aria-label="أقسام لوحة التحكم" className="no-scrollbar min-w-0 overflow-x-auto border-b border-ink/8 lg:overflow-visible lg:border-0 lg:pt-8">
          <ul className="flex gap-1 px-4 py-2 lg:sticky lg:top-24 lg:flex-col lg:px-0">
            {nav.map(({ to, label, icon: Icon }) => (
              <li key={to} className="shrink-0">
                <NavLink
                  to={to}
                  end={to === '/admin'}
                  className={({ isActive }) => cx('flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm whitespace-nowrap transition', isActive ? 'bg-sky font-bold' : 'font-medium text-muted hover:text-ink')}
                >
                  <Icon size={18} aria-hidden /> {label}
                  {pending[to] > 0 && (
                    <span className="ms-auto grid h-5 min-w-5 place-items-center rounded-full bg-bad px-1 text-xs font-bold text-white tabular-nums">
                      {pending[to]}
                      <span className="sr-only"> بانتظار إجراء</span>
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <main id="main" className="min-w-0 px-4 pt-8 pb-20 lg:px-0">
          <Routes>
            <Route path="/admin" element={<Overview />} />
            <Route path="/admin/posts" element={<Posts />} />
            <Route path="/admin/alerts" element={<Alerts />} />
            <Route path="/admin/requests" element={<RequestsAdmin />} />
            <Route path="/admin/care" element={<CareInbox />} />
            <Route path="/admin/forum" element={<Forum />} />
            <Route path="/admin/ideas" element={<IdeasAdmin />} />
            <Route path="/admin/polls" element={<Polls />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function Overview() {
  const { posts, alerts, polls } = useStore()
  const pending = usePending()
  const queue = [
    { to: '/admin/requests', label: 'طلبات تنتظر قرارًا' },
    { to: '/admin/care', label: 'محادثات تنتظر ردًا' },
    { to: '/admin/forum', label: 'بلاغات في المنتدى' },
    { to: '/admin/ideas', label: 'أفكار لم تُراجع' },
  ]
  const live = [
    { to: '/admin/posts', label: 'منشورات ظاهرة للطلاب', n: posts.filter((p) => p.published).length },
    { to: '/admin/posts', label: 'مسودات', n: posts.filter((p) => !p.published).length },
    { to: '/admin/alerts', label: 'تنبيهات نشطة', n: alerts.filter((a) => a.active).length },
    { to: '/admin/polls', label: 'أصوات الاستطلاع الحالي', n: polls.find((p) => p.active)?.options.reduce((n, o) => n + o.votes, 0) ?? 0 },
  ]
  return (
    <>
      <PageTitle back={false} title="نظرة عامة" subtitle="ابدأ بما ينتظر ردك" />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {queue.map((q, i) => (
          <li key={q.to}>
            <Link to={q.to} className={cx('flex h-full flex-col rounded-card p-5 transition hover:-translate-y-1 active:scale-[0.97]', toneAt(i).tint)}>
              <span className={cx('text-4xl font-bold tabular-nums', toneAt(i).ink)}>{pending[q.to]}</span>
              <span className="mt-2 text-sm font-semibold">{q.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 mb-2 text-lg font-bold">ما يراه الطلاب الآن</h2>
      <ul className="divide-y divide-ink/8">
        {live.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="flex min-h-14 items-center gap-3 text-sm">
              <span className="flex-1">{l.label}</span>
              <b className="tabular-nums">{l.n}</b>
              <ChevronLeft size={16} className="text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
