import { AnimatePresence, motion } from 'motion/react'
import { Bell, ChevronRight, Menu, MessageSquareText, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import { cx, Logo } from './ui'

export const nav = [
  { to: '/', label: 'الرئيسية' },
  { to: '/info', label: 'بيانات الطالب' },
  { to: '/requests', label: 'طلباتي' },
  { to: '/notes', label: 'الملاحظات' },
  { to: '/certificates', label: 'شهاداتي' },
  { to: '/care', label: 'العناية بالمستفيدين' },
  { to: '/personal', label: 'شخصي' },
]

function IconBtn({ to, label, count, tone, children }: { to: string; label: string; count: number; tone: 'ksu' | 'bad'; children: ReactNode }) {
  return (
    <Link to={to} aria-label={`${label}${count ? ` (${count} جديد)` : ''}`} className="relative grid size-11 place-items-center rounded-full transition hover:bg-black/5">
      <span className={tone === 'ksu' ? 'text-accent' : 'text-bad'}>{children}</span>
      {count > 0 && (
        <span className="absolute top-1 left-1 grid min-w-5 place-items-center rounded-full bg-bad px-1 text-[11px] font-bold text-white ring-2 ring-surface">
          {count}
        </span>
      )}
    </Link>
  )
}

export function DemoStrip() {
  return (
    <div className="bg-[#fff6dc] px-4 py-1.5 text-center text-[11px] font-medium text-[#7a5600]">
      نموذج تصميم مبدئي غير رسمي · جميع البيانات وهمية
    </div>
  )
}

export default function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { unread, logout } = useStore()
  const loc = useLocation()
  const navigate = useNavigate()
  const isHome = loc.pathname === '/'

  useEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0 })
  }, [loc.pathname])

  return (
    <div className="min-h-dvh">
      <DemoStrip />
      <header className="sticky top-0 z-40 px-3 pt-3 lg:px-6">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 rounded-full bg-surface/90 px-3 shadow-soft backdrop-blur-md">
          <button onClick={() => setOpen(true)} aria-label="القائمة" className="grid size-11 place-items-center rounded-full text-ink hover:bg-black/5 lg:hidden">
            <Menu size={26} strokeWidth={2.2} />
          </button>
          <Link to="/" className="me-auto lg:me-0" aria-label="الرئيسية">
            <Logo compact />
          </Link>

          <nav className="mx-auto hidden items-center gap-1 rounded-full bg-black/5 p-1 lg:flex">
            {nav.slice(0, 5).map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  cx('rounded-full px-4 py-2 text-sm font-semibold transition', isActive ? 'bg-accent text-white' : 'text-ink/80 hover:text-ink')
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <IconBtn to="/care" label="العناية بالمستفيدين" count={unread.care} tone="ksu">
            <MessageSquareText size={25} className="fill-current stroke-white" strokeWidth={1.6} />
          </IconBtn>
          <IconBtn to="/notifications" label="الإشعارات" count={unread.general} tone="bad">
            <Bell size={25} className="fill-current" strokeWidth={1.6} />
          </IconBtn>
          <Link to="/personal" className="hidden rounded-full bg-accent px-4 py-2 text-sm font-bold text-white lg:block">
            شخصي
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl px-4 pt-5 pb-16 lg:max-w-6xl lg:px-6">
        {!isHome && (
          <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))} className="mb-3 -ms-1 inline-flex items-center gap-1 text-sm font-semibold text-ksu lg:hidden">
            <ChevronRight size={18} /> رجوع
          </button>
        )}
        <motion.div key={loc.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {children}
        </motion.div>
      </main>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal aria-label="القائمة">
            <motion.div className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="absolute inset-y-0 right-0 flex w-[78%] max-w-[300px] flex-col items-center bg-canvas px-5 pt-8 pb-safe shadow-2xl"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', bounce: 0.1, duration: 0.4 }}
            >
              <button onClick={() => setOpen(false)} aria-label="إغلاق القائمة" className="grid size-16 place-items-center rounded-full bg-surface shadow-soft">
                <X size={26} />
              </button>
              <nav className="mt-8 flex w-full flex-col gap-3">
                {nav.map((n, i) => (
                  <motion.div key={n.to} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                    <NavLink
                      to={n.to}
                      end={n.to === '/'}
                      className={({ isActive }) =>
                        cx(
                          'block rounded-full py-3 text-center text-lg font-bold transition active:scale-[0.98]',
                          isActive ? 'bg-accent text-white shadow-lift' : 'bg-ksu text-white',
                        )
                      }
                    >
                      {n.label}
                    </NavLink>
                  </motion.div>
                ))}
                <button onClick={logout} className="mt-2 rounded-full py-3 text-center font-bold text-bad hover:bg-bad-50">
                  تسجيل الخروج
                </button>
              </nav>
              <div className="mt-auto pt-6">
                <Logo compact />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
