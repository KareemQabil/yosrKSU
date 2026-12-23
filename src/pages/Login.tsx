import { ChevronLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DemoStrip } from '../components/AppShell'
import { Btn, List, Logo, Sheet, ThemeToggle } from '../components/ui'
import { Yosr } from '../components/Yosr'
import { depts } from '../data/departments'
import type { DeptId } from '../data/types'
import { useStore } from '../lib/store'

export default function Login() {
  const { login } = useStore()
  const navigate = useNavigate()
  useEffect(() => {
    document.title = 'تسجيل الدخول · يُسر (نموذج)'
  }, [])
  const [picking, setPicking] = useState(false)
  return (
    <div className="flex min-h-dvh flex-col bg-sky">
      <DemoStrip />
      <main className="pb-safe mx-auto flex w-full max-w-sm flex-1 flex-col px-6 pt-6">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle className="-me-3" />
        </div>
        <div className="my-auto py-16">
          <Yosr className="-ms-1 mb-6 h-40" />
          <h1 className="text-3xl leading-snug font-bold">خدماتك ومجتمعك الجامعي في مكان واحد</h1>
          <p className="mt-4 leading-relaxed text-ink/80">منصة الطلبة الدوليين: الطلبات والتأشيرات، الأخبار والأنشطة، ومنتدى يجمعك بزملائك.</p>
          <div className="mt-10 space-y-3">
            <Btn onClick={() => login('student')} className="w-full">
              دخول كطالب
            </Btn>
            <Btn tone="ghost" onClick={() => setPicking(true)} className="w-full">
              دخول كموظف
            </Btn>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-ink/80">دخول تجريبي بلا كلمة مرور. في النسخة الفعلية يتم الدخول وتحديد الصلاحية عبر حساب الجامعة الموحد (SSO).</p>
      </main>
      <Sheet open={picking} onClose={() => setPicking(false)} title="من أي إدارة؟">
        <div className="pb-6">
          <List>
            {(Object.keys(depts) as DeptId[]).map((d) => (
              <li key={d}>
                <button
                  onClick={() => {
                    login('admin', d)
                    navigate('/admin', { replace: true })
                  }}
                  className="flex min-h-16 w-full items-center gap-3 py-2.5 text-start hover:bg-ink/[0.02]"
                >
                  <span className="flex-1">
                    <span className="block font-bold">{depts[d].name}</span>
                    <span className="text-sm text-muted">{depts[d].about}</span>
                  </span>
                  <ChevronLeft size={18} className="text-muted" aria-hidden />
                </button>
              </li>
            ))}
          </List>
        </div>
      </Sheet>
    </div>
  )
}
