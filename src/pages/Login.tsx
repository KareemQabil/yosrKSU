import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { DemoStrip } from '../components/AppShell'
import { Btn, Logo, ThemeToggle } from '../components/ui'
import { Yosr } from '../components/Yosr'
import { useStore, type Role } from '../lib/store'

export default function Login() {
  const { login } = useStore()
  const navigate = useNavigate()
  useEffect(() => {
    document.title = 'تسجيل الدخول · يُسر (نموذج)'
  }, [])
  const enter = (role: Role) => {
    login(role)
    if (role === 'admin') navigate('/admin', { replace: true })
  }
  return (
    <div className="flex min-h-dvh flex-col bg-sky">
      <DemoStrip />
      <main className="pb-safe mx-auto flex w-full max-w-sm flex-1 flex-col px-6 pt-6">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle className="-me-3" />
        </div>
        <div className="my-auto py-16">
          <Yosr className="mb-8 size-28" />
          <h1 className="text-3xl leading-snug font-bold">خدماتك ومجتمعك الجامعي في مكان واحد</h1>
          <p className="mt-4 leading-relaxed text-ink/80">منصة الطلبة الدوليين: الطلبات والتأشيرات، الأخبار والأنشطة، ومنتدى يجمعك بزملائك.</p>
          <div className="mt-10 space-y-3">
            <Btn onClick={() => enter('student')} className="w-full">
              دخول كطالب
            </Btn>
            <Btn tone="ghost" onClick={() => enter('admin')} className="w-full">
              دخول كمشرف
            </Btn>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-ink/80">دخول تجريبي بلا كلمة مرور. في النسخة الفعلية يتم الدخول وتحديد الصلاحية عبر حساب الجامعة الموحد (SSO).</p>
      </main>
    </div>
  )
}
