import { AnimatePresence, motion } from 'motion/react'
import { Bell, LogOut, Menu, MessageSquareText, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useDialog } from '../lib/a11y'
import { useStore } from '../lib/store'
import { cx, Logo, ThemeSwitch, ThemeToggle } from './ui'

export const nav = [
  { to: '/', label: 'الرئيسية' },
  { to: '/info', label: 'بيانات الطالب' },
  { to: '/requests', label: 'طلباتي' },
  { to: '/notes', label: 'الملاحظات' },
  { to: '/certificates', label: 'شهاداتي' },
  { to: '/care', label: 'العناية بالمستفيدين' },
  { to: '/personal', label: 'شخصي' },
]

const titles: Record<string, string> = {
  '/': 'الرئيسية',
  '/info': 'بيانات الطالب',
  '/requests': 'طلباتي',
  '/new': 'طلب جديد',
  '/notifications': 'الإشعارات',
  '/care': 'العناية بالمستفيدين',
  '/personal': 'شخصي',
  '/notes': 'الملاحظات',
  '/certificates': 'شهاداتي',
}

function IconBtn({ to, label, count, tone, children }: { to: string; label: string; count: number; tone: 'accent' | 'bad'; children: ReactNode }) {
  return (
    <Link
      to={to}
      aria-label={`${label}${count ? `، ${count} جديد` : ''}`}
      className="relative grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-ink/5"
    >
      <span className={tone === 'accent' ? 'text-accent-ink' : 'text-bad-ink'}>{children}</span>
      {count > 0 && (
        <span aria-hidden className="absolute top-0.5 left-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-bad px-1 text-[11px] font-bold text-white tabular-nums ring-2 ring-surface">
          {count}
        </span>
      )}
    </Link>
  )
}

export function DemoStrip() {
  return (
    <aside aria-label="تنبيه" className="pt-safe bg-warn-50 px-4 pb-1.5 text-center text-xs font-medium text-warn-ink">
      نموذج تصميم مبدئي غير رسمي · جميع البيانات وهمية
    </aside>
  )
}

export default function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { unread, logout } = useStore()
  const loc = useLocation()
  const drawerRef = useDialog(open, () => setOpen(false))
  const first = useRef(true)

  // On route change: close drawer, scroll top, update title, move focus to the page heading
  useEffect(() => {
    setOpen(false)
    const base = '/' + (loc.pathname.split('/')[1] ?? '')
    document.title = `${titles[base] ?? 'يُسر'} · يُسر (نموذج)`
    if (first.current) {
      first.current = false
      return
    }
    window.scrollTo({ top: 0 })
    const t = window.setTimeout(() => document.getElementById('page-title')?.focus({ preventScroll: true }), 80)
    return () => window.clearTimeout(t)
  }, [loc.pathname])

  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only z-[70] rounded-full bg-accent px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:right-3">
        تخطَّ إلى المحتوى
      </a>
      <DemoStrip />
      <header className="sticky top-0 z-40 px-3 pt-3 lg:px-6">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 rounded-full bg-surface/90 px-2.5 shadow-soft backdrop-blur-md">
          <button onClick={() => setOpen(true)} aria-label="فتح القائمة" aria-expanded={open} className="grid size-11 shrink-0 place-items-center rounded-full text-ink hover:bg-ink/5 lg:hidden">
            <Menu size={26} strokeWidth={2.2} aria-hidden />
          </button>
          <Link to="/" className="me-auto rounded-full px-1 lg:me-0" aria-label="نظام يُسر – الرئيسية">
            <Logo compact />
          </Link>

          <nav aria-label="القائمة الرئيسية" className="mx-auto hidden items-center gap-1 rounded-full bg-ink/5 p-1 lg:flex">
            {nav.slice(0, 5).map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  cx('flex min-h-10 items-center rounded-full px-4 text-sm font-semibold transition', isActive ? 'bg-accent text-white' : 'text-ink/80 hover:text-ink')
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <IconBtn to="/care" label="العناية بالمستفيدين" count={unread.care} tone="accent">
            <MessageSquareText size={24} className="fill-current stroke-surface" strokeWidth={1.6} aria-hidden />
          </IconBtn>
          <IconBtn to="/notifications" label="الإشعارات" count={unread.general} tone="bad">
            <Bell size={24} className="fill-current" strokeWidth={1.6} aria-hidden />
          </IconBtn>
          <ThemeToggle className="hidden lg:grid" />
          <NavLink
            to="/personal"
            className={({ isActive }) => cx('ms-1 hidden min-h-10 items-center rounded-full px-4 text-sm font-bold lg:flex', isActive ? 'bg-accent text-white' : 'bg-ksu text-white')}
          >
            شخصي
          </NavLink>
        </div>
      </header>

      <main id="main" className="pb-safe mx-auto w-full max-w-xl px-4 pt-6 lg:max-w-6xl lg:px-6 lg:pt-8">
        <motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="pb-14">
          {children}
        </motion.div>
      </main>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} aria-hidden />
            <motion.aside
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="القائمة"
              tabIndex={-1}
              className="outline-none pt-safe pb-safe absolute inset-y-0 right-0 flex w-[80%] max-w-[310px] flex-col overflow-y-auto bg-canvas px-5 shadow-2xl"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', bounce: 0.1, duration: 0.4 }}
            >
              <div className="flex justify-center pt-5">
                <button onClick={() => setOpen(false)} aria-label="إغلاق القائمة" className="grid size-16 place-items-center rounded-full bg-surface shadow-soft">
                  <X size={26} aria-hidden />
                </button>
              </div>
              <nav aria-label="القائمة الرئيسية" className="mt-7">
                <ul className="flex flex-col gap-3">
                  {nav.map((n, i) => (
                    <motion.li key={n.to} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.035 * i }}>
                      <NavLink
                        to={n.to}
                        end={n.to === '/'}
                        className={({ isActive }) =>
                          cx(
                            'flex min-h-13 items-center justify-center rounded-full text-lg font-bold text-white transition active:scale-[0.98]',
                            isActive ? 'bg-accent shadow-lift' : 'bg-ksu',
                          )
                        }
                      >
                        {n.label}
                      </NavLink>
                    </motion.li>
                  ))}
                </ul>
              </nav>
              <div className="mt-6">
                <p className="mb-2 px-2 text-xs font-bold text-muted" id="theme-label">
                  المظهر
                </p>
                <ThemeSwitch />
              </div>
              <button onClick={logout} className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full font-bold text-bad-ink hover:bg-bad-50">
                <LogOut size={18} aria-hidden /> تسجيل الخروج
              </button>
              <div className="mt-auto flex justify-center pt-6 pb-2">
                <Logo compact />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
