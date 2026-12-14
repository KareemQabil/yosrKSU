import { motion } from 'motion/react'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { useEffect } from 'react'
import { DemoStrip } from '../components/AppShell'
import { Btn, Logo, ThemeToggle } from '../components/ui'
import { useStore } from '../lib/store'

export default function Login() {
  const { login } = useStore()
  useEffect(() => {
    document.title = 'تسجيل الدخول · يُسر (نموذج)'
  }, [])
  return (
    <div className="flex min-h-dvh flex-col bg-[linear-gradient(180deg,#ffffff_0%,#e4f1f8_45%,#6aa8cb_100%)] dark:bg-[linear-gradient(180deg,#0b1116_0%,#0f2230_55%,#0b3a55_100%)]">
      <DemoStrip />
      <main className="pb-safe relative mx-auto flex w-full max-w-sm flex-1 flex-col px-6 pt-14">
        <ThemeToggle className="absolute top-3 left-3" />
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
          <div className="scale-125">
            <Logo />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-16 text-center">
          <h1 className="text-3xl font-bold">أهلاً بك 👋</h1>
          <p className="mt-3 leading-relaxed text-ink/75">كل خدماتك كطالب دولي في مكان واحد: التأشيرات، الإعاشة، الأنشطة، والتواصل مع الإدارة.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-auto space-y-4 pt-12 pb-4">
          <Btn onClick={login} className="min-h-15 w-full text-xl">
            دخول تجريبي
            <ArrowLeft size={22} aria-hidden />
          </Btn>
          <div className="flex items-start gap-2.5 rounded-3xl bg-card/80 p-4 text-sm leading-relaxed text-ink/80 backdrop-blur">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-ksu-ink" aria-hidden />
            <p>
              هذا نموذج للعرض فقط ولا يطلب أي بيانات دخول. في النسخة الفعلية يتم الدخول عبر <b>حساب الجامعة الموحد (SSO)</b> المعتمد من عمادة تقنية المعلومات.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
