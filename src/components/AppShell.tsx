import { AnimatePresence, motion } from 'motion/react'
import { Bell, CalendarDays, FileText, House, LogOut, Menu, MessagesSquare, Newspaper, Search, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useDialog } from '../lib/a11y'
import { inAudience } from '../lib/access'
import { toneCls } from '../lib/sections'
import { useStore } from '../lib/store'
import { SearchSheet } from './SearchSheet'
import { cx, Logo, ThemeSwitch, ThemeToggle } from './ui'

const main = [
  { to: '/', label: 'الرئيسية' },
  { to: '/requests', label: 'طلباتي' },
  { to: '/news', label: 'الأخبار' },
  { to: '/activities', label: 'الأنشطة' },
  { to: '/community', label: 'المنتدى' },
  { to: '/ideas', label: 'الأفكار' },
]
const mine = [
  { to: '/journey', label: 'رحلتي' },
  { to: '/calendar', label: 'التقويم' },
  { to: '/documents', label: 'وثائقي' },
  { to: '/stipend', label: 'مكافآتي' },
  { to: '/appointments', label: 'مواعيدي' },
  { to: '/guide', label: 'الدليل' },
]
const account = [
  { to: '/care', label: 'العناية بالمستفيدين' },
  { to: '/info', label: 'بيانات الطالب' },
  { to: '/certificates', label: 'شهاداتي' },
  { to: '/notes', label: 'الملاحظات' },
  { to: '/personal', label: 'شخصي' },
]
const tabs = [
  { to: '/', label: 'الرئيسية', icon: House, tone: toneCls.sky },
  { to: '/requests', label: 'طلباتي', icon: FileText, tone: toneCls.sky },
  { to: '/news', label: 'الأخبار', icon: Newspaper, tone: toneCls.sky },
  { to: '/activities', label: 'الأنشطة', icon: CalendarDays, tone: toneCls.sky },
  { to: '/community', label: 'المنتدى', icon: MessagesSquare, tone: toneCls.sky },
]

const titles: Record<string, string> = {
  ...Object.fromEntries([...main, ...mine, ...account].map((n) => [n.to, n.label])),
  '/new': 'طلب جديد',
  '/notifications': 'الإشعارات',
}

export function DemoStrip() {
  return (
    <aside aria-label="تنبيه" className="pt-safe px-4 pb-1 text-center text-xs text-muted">
      نموذج غير رسمي · جميع البيانات وهمية
    </aside>
  )
}

/** تنبيهات الإدارة المهمة: تبقى ظاهرة حتى يغلقها الطالب أو تنهيها الإدارة */
function AlertBar() {
  const { alerts, student, personal, run } = useStore()
  const shown = alerts.filter((a) => a.active && !a.dismissed && inAudience(a.audience, student, personal))
  if (!shown.length) return null
  return (
    <section aria-label="تنبيهات مهمة" className="mb-8 space-y-2">
      {shown.map((a) => (
        <div key={a.id} className={cx('flex items-center gap-3 rounded-xl py-1.5 ps-4 pe-1.5 text-sm', a.level === 'urgent' ? 'bg-bad-50' : 'bg-ksu-50')}>
          <p className="flex-1 py-1.5 leading-relaxed">
            <b className={a.level === 'urgent' ? 'text-bad-ink' : 'text-ksu-ink'}>{a.level === 'urgent' ? 'مهم' : 'تنبيه'}</b> · {a.text}
          </p>
          <button onClick={() => run((api) => api.dismissAlert(a.id))} aria-label="إخفاء التنبيه" className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:text-ink">
            <X size={18} aria-hidden />
          </button>
        </div>
      ))}
    </section>
  )
}

/** يغلق القائمة ويرفع الصفحة ويحدّث العنوان والتركيز عند التنقل */
export function useRouteFocus(titleFor: (path: string) => string, onChange?: () => void) {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    onChange?.()
    document.title = `${titleFor(pathname)} · يُسر (نموذج)`
    if (first.current) {
      first.current = false
      return
    }
    window.scrollTo({ top: 0 })
    const t = window.setTimeout(() => document.getElementById('page-title')?.focus({ preventScroll: true }), 80)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])
  return pathname
}

export function SkipLink() {
  return (
    <a href="#main" className="sr-only z-[70] rounded-xl bg-accent px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:right-3">
      تخطَّ إلى المحتوى
    </a>
  )
}

export default function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const { unread, logout } = useStore()
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.code !== 'KeyK') return
      e.preventDefault()
      setOpen(false)
      setSearching(true)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
  const drawerRef = useDialog(open, () => setOpen(false))
  const pathname = useRouteFocus(
    (p) => titles['/' + (p.split('/')[1] ?? '')] ?? 'يُسر',
    () => setOpen(false),
  )
  const newCount = unread.general + unread.care

  return (
    <div className="min-h-dvh">
      <SkipLink />
      <DemoStrip />
      <header className="on-blue sticky top-0 z-40 bg-ksu-600">
        <div className="mx-auto flex h-15 max-w-5xl items-center gap-1 px-4 lg:px-6">
          <Link to="/" className="rounded-lg" aria-label="يُسر، الرئيسية">
            <Logo onBlue />
          </Link>
          <nav aria-label="القائمة الرئيسية" className="ms-8 hidden gap-1 lg:flex">
            {main.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => cx('relative flex min-h-11 items-center rounded-xl px-3.5 text-sm transition', isActive ? 'font-bold text-ink' : 'font-medium text-ink')}>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="nav-bubble" className="absolute inset-0 rounded-xl bg-white/18" transition={{ type: 'spring', bounce: 0.35, duration: 0.5 }} />}
                    <span className="relative">{n.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <button onClick={() => setSearching(true)} aria-label="بحث" aria-keyshortcuts="Control+K" className="ms-auto grid size-11 place-items-center rounded-full hover:bg-ink/10">
            <Search size={21} strokeWidth={1.8} aria-hidden />
          </button>
          <Link to="/notifications" aria-label={`الإشعارات${newCount ? `، ${newCount} غير مقروءة` : ''}`} className="relative grid size-11 place-items-center rounded-full hover:bg-ink/10">
            {/* يهتز عند وصول إشعار جديد */}
            <motion.span key={newCount} className="origin-top" animate={newCount ? { rotate: [0, 16, -13, 9, -5, 0] } : undefined} transition={{ duration: 0.7, delay: 0.3 }}>
              <Bell size={21} strokeWidth={1.8} aria-hidden />
            </motion.span>
            {newCount > 0 && (
              <span aria-hidden className="absolute top-1.5 left-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-bad px-1 text-[11px] font-bold text-white tabular-nums">
                {newCount}
              </span>
            )}
          </Link>
          <ThemeToggle className="hidden lg:grid" />
          <button onClick={() => setOpen(true)} aria-label="فتح القائمة" aria-expanded={open} className="-me-2.5 grid size-11 place-items-center rounded-full hover:bg-ink/10">
            <Menu size={22} strokeWidth={1.8} aria-hidden />
          </button>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-xl px-4 pt-8 pb-32 lg:max-w-5xl lg:px-6 lg:pt-10 lg:pb-16">
        <AlertBar />
        <motion.div key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}>
          {children}
        </motion.div>
      </main>

      <nav aria-label="التنقل السريع" className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/8 bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="mx-auto flex max-w-xl">
          {tabs.map(({ to, label, icon: Icon, tone }) => (
            <li key={to} className="flex-1">
              <NavLink to={to} end={to === '/'} className={({ isActive }) => cx('flex h-16 flex-col items-center justify-center gap-1 text-xs', isActive ? 'font-bold text-ink' : 'font-medium text-muted')}>
                {({ isActive }) => (
                  <>
                    <span className="relative grid h-8 w-14 place-items-center">
                      {isActive && <motion.span layoutId="tab-bubble" className={cx('absolute inset-0 rounded-full', tone.tint)} transition={{ type: 'spring', bounce: 0.45, duration: 0.6 }} />}
                      <motion.span className={cx('relative', isActive && tone.ink)} animate={isActive ? { y: [0, -7, 0], rotate: [0, -10, 0] } : { y: 0, rotate: 0 }} transition={{ duration: 0.4 }}>
                        <Icon size={21} strokeWidth={2} aria-hidden />
                      </motion.span>
                    </span>
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <SearchSheet open={searching} onClose={() => setSearching(false)} />

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50">
            <motion.div className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} aria-hidden />
            <motion.aside
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="القائمة"
              tabIndex={-1}
              className="pt-safe pb-safe absolute inset-y-0 left-0 flex w-[82%] max-w-80 flex-col overflow-y-auto bg-surface px-6 outline-none"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <button onClick={() => setOpen(false)} aria-label="إغلاق القائمة" className="-me-3 ms-auto grid size-11 shrink-0 place-items-center rounded-full hover:bg-ink/10">
                <X size={22} aria-hidden />
              </button>
              {[
                { label: 'الأقسام', items: main, cls: 'lg:hidden' },
                { label: 'خدماتي', items: mine, cls: '' },
                { label: 'حسابي', items: account, cls: '' },
              ].map((g) => (
                <nav key={g.label} aria-label={g.label} className={cx('mb-6', g.cls)}>
                  <p className="mb-1 text-xs text-muted">{g.label}</p>
                  <ul>
                    {g.items.map((n) => (
                      <li key={n.to}>
                        <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => cx('flex min-h-11 items-center', isActive ? 'font-bold text-ksu-ink' : 'font-medium')}>
                          {n.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
              <div className="mt-auto">
                <ThemeSwitch />
                <button onClick={logout} className="mt-2 flex min-h-12 items-center gap-2 text-sm font-semibold text-bad-ink">
                  <LogOut size={18} aria-hidden /> تسجيل الخروج
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
