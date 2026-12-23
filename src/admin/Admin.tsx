import { BarChart3, Bell, CalendarClock, ChevronLeft, Eye, FileText, Headset, History, KeyRound, LayoutDashboard, Lightbulb, LogOut, MessagesSquare, Newspaper, SlidersHorizontal, Users, Vote, type LucideIcon } from 'lucide-react'
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { DemoStrip, SkipLink, useRouteFocus } from '../components/AppShell'
import { cx, Logo, PageTitle, ThemeToggle } from '../components/ui'
import type { ReactNode } from 'react'
import { depts, offices } from '../data/departments'
import type { DeptId, Perm } from '../data/types'
import { deptStats, needsReply, overdueBy, useAccess } from '../lib/access'
import { toneAt } from '../lib/sections'
import { useStore } from '../lib/store'
import { Alerts, Polls, Posts } from './Content'
import { Access, AppointmentsAdmin, Audit, Reports, StudentsAdmin } from './Manage'
import { RequestsAdmin } from './Requests'
import { ServicesAdmin } from './Services'
import { CareInbox, Forum, IdeasAdmin, isReported } from './Students'

/** need: الصلاحية المطلوبة، أو 'super' لما يخص المدير العام وحده */
const pages: { to: string; label: string; icon: LucideIcon; need?: Perm | 'super'; el: ReactNode }[] = [
  { to: '/admin', label: 'نظرة عامة', icon: LayoutDashboard, el: <Overview /> },
  { to: '/admin/requests', label: 'الطلبات', icon: FileText, need: 'requests', el: <RequestsAdmin /> },
  { to: '/admin/care', label: 'المحادثات', icon: Headset, need: 'care', el: <CareInbox /> },
  { to: '/admin/appointments', label: 'المواعيد', icon: CalendarClock, need: 'appointments', el: <AppointmentsAdmin /> },
  { to: '/admin/students', label: 'سجل الطلاب', icon: Users, need: 'students', el: <StudentsAdmin /> },
  { to: '/admin/services', label: 'الخدمات والردود', icon: SlidersHorizontal, need: 'requests', el: <ServicesAdmin /> },
  { to: '/admin/reports', label: 'التقارير', icon: BarChart3, need: 'reports', el: <Reports /> },
  { to: '/admin/posts', label: 'المحتوى', icon: Newspaper, need: 'content', el: <Posts /> },
  { to: '/admin/alerts', label: 'التنبيهات', icon: Bell, need: 'alerts', el: <Alerts /> },
  { to: '/admin/forum', label: 'المنتدى', icon: MessagesSquare, need: 'forum', el: <Forum /> },
  { to: '/admin/ideas', label: 'الأفكار', icon: Lightbulb, need: 'ideas', el: <IdeasAdmin /> },
  { to: '/admin/polls', label: 'الأسئلة والاستطلاعات', icon: Vote, need: 'polls', el: <Polls /> },
  { to: '/admin/access', label: 'الصلاحيات', icon: KeyRound, need: 'super', el: <Access /> },
  { to: '/admin/audit', label: 'سجل الإجراءات', icon: History, need: 'super', el: <Audit /> },
]

function usePages() {
  const { can, isSuper } = useAccess()
  return pages.filter((p) => !p.need || (p.need === 'super' ? isSuper : can(p.need)))
}

function usePending(): Record<string, number> {
  const { topics, meetups, ideas } = useStore()
  const { requests, tickets, appointments, myTurn } = useAccess()
  return {
    '/admin/requests': requests.filter(myTurn).length,
    '/admin/care': tickets.filter(needsReply).length,
    '/admin/appointments': appointments.filter((a) => a.status === 'booked').length,
    '/admin/forum': topics.filter(isReported).length + meetups.filter((m) => m.reported && !m.cancelled).length,
    '/admin/ideas': ideas.filter((i) => i.status === 'new').length,
  }
}

export default function Admin() {
  const { login, logout } = useStore()
  const navigate = useNavigate()
  const { dept } = useAccess()
  const nav = usePages()
  const pending = usePending()
  useRouteFocus((p) => `${pages.find((n) => n.to === p)?.label ?? 'لوحة التحكم'} · لوحة التحكم`)

  return (
    <div className="min-h-dvh">
      <SkipLink />
      <DemoStrip />
      <header className="on-blue sticky top-0 z-40 bg-ksu-600">
        <div className="mx-auto flex h-15 max-w-6xl items-center gap-1 px-4 lg:px-6">
          <Link to="/admin" className="flex shrink-0 items-center gap-3 rounded-lg" aria-label="لوحة تحكم يُسر">
            <Logo onBlue />
            <span className="hidden text-sm text-muted sm:block">لوحة التحكم</span>
          </Link>
          <select
            aria-label="الإدارة الحالية"
            value={dept}
            onChange={(e) => {
              login('admin', e.target.value as DeptId)
              navigate('/admin')
            }}
            className="ms-auto min-h-11 min-w-0 rounded-xl bg-[#075f8b] px-3 text-sm font-semibold text-white [&>option]:bg-white [&>option]:text-black"
          >
            {(Object.keys(depts) as DeptId[]).map((d) => (
              <option key={d} value={d}>
                {depts[d].name}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              login('student')
              navigate('/')
            }}
            aria-label="عرض كطالب"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-semibold hover:bg-ink/10"
          >
            <Eye size={18} aria-hidden /> <span className="hidden md:inline">عرض كطالب</span>
          </button>
          <ThemeToggle className="shrink-0" />
          <button onClick={logout} aria-label="تسجيل الخروج" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-ink/10">
            <LogOut size={20} aria-hidden />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[13rem_1fr] lg:gap-10 lg:px-6">
        <nav aria-label="أقسام لوحة التحكم" className="no-scrollbar relative min-w-0 overflow-x-auto border-b border-ink/8 lg:overflow-visible lg:border-0 lg:pt-8">
          <ul className="flex gap-1 px-4 py-2 lg:sticky lg:top-24 lg:flex-col lg:px-0">
            {nav.map(({ to, label, icon: Icon }) => (
              <li key={to} className="shrink-0">
                <NavLink
                  to={to}
                  end={to === '/admin'}
                  className={({ isActive }) => cx('flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm whitespace-nowrap transition', isActive ? 'bg-sky font-bold' : 'font-medium text-muted hover:text-ink')}
                >
                  <Icon size={18} aria-hidden /> {label}
                  {pending[to] > 0 && to !== '/admin/appointments' && (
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
            {nav.map((p) => (
              <Route key={p.to} path={p.to} element={p.el} />
            ))}
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function Overview() {
  const { posts, alerts, polls } = useStore()
  const { dept, isSuper, name, can, requests, myTurn } = useAccess()
  const allowed = usePages()
  const pending = usePending()
  const late = requests.filter((r) => myTurn(r) && overdueBy(r) > 0).length
  const queue = [
    { to: '/admin/requests', label: isSuper ? 'طلبات مفتوحة' : 'طلبات تنتظر قرارك' },
    { to: '/admin/care', label: 'محادثات تنتظر ردًا' },
    { to: '/admin/appointments', label: 'مواعيد قادمة' },
    { to: '/admin/forum', label: 'بلاغات في المنتدى' },
    { to: '/admin/ideas', label: 'أفكار لم تُراجع' },
  ].filter((q) => allowed.some((p) => p.to === q.to))
  const live = [
    { to: '/admin/posts', label: 'منشورات ظاهرة للطلاب', n: posts.filter((p) => p.published).length },
    { to: '/admin/posts', label: 'مسودات', n: posts.filter((p) => !p.published).length },
    { to: '/admin/alerts', label: 'تنبيهات نشطة', n: alerts.filter((a) => a.active).length },
    { to: '/admin/polls', label: 'أصوات الاستطلاع الحالي', n: polls.find((p) => p.active)?.options.reduce((n, o) => n + o.votes, 0) ?? 0 },
  ]
  return (
    <>
      <PageTitle back={false} title={name} subtitle={depts[dept].about} />
      {late > 0 && can('requests') && (
        <Link to="/admin/requests?tab=late" className="mb-3 flex min-h-14 items-center gap-3 rounded-card bg-bad-50 px-5 font-bold text-bad-ink transition active:scale-[0.99]">
          <span className="flex-1">طلبات تجاوزت مدتها المستهدفة: {late}</span>
          <ChevronLeft size={18} aria-hidden />
        </Link>
      )}
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {queue.map((q, i) => (
          <li key={q.to}>
            <Link to={q.to} className={cx('flex h-full flex-col rounded-card p-5 transition hover:-translate-y-1 active:scale-[0.97]', toneAt(i).tint)}>
              <span className={cx('text-4xl font-bold tabular-nums', toneAt(i).ink)}>{pending[q.to]}</span>
              <span className="mt-2 text-sm font-semibold">{q.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      {isSuper && (
        <>
          <h2 className="mt-10 mb-2 text-lg font-bold">الإدارات الآن</h2>
          <ul className="divide-y divide-ink/8 border-y border-ink/8">
            {offices.map((d) => {
              const s = deptStats(requests, d)
              return (
                <li key={d}>
                  <Link to={`/admin/requests?dept=${d}`} className="flex min-h-14 items-center gap-3 text-sm hover:bg-ink/[0.02]">
                    <span className="flex-1 font-semibold">{depts[d].name}</span>
                    {s.overdue > 0 && <span className="font-bold text-bad-ink">متأخرة: {s.overdue}</span>}
                    <span className="text-muted tabular-nums">مفتوحة: {s.open}</span>
                    <ChevronLeft size={16} className="text-muted" aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}
      {can('content') && (
        <>
          <h2 className="mt-10 mb-2 text-lg font-bold">ما يراه الطلاب الآن</h2>
          <ul className="divide-y divide-ink/8 border-y border-ink/8">
            {live
              .filter((l) => allowed.some((p) => p.to === l.to))
              .map((l) => (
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
      )}
    </>
  )
}
