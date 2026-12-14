import { motion } from 'motion/react'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { DemoStrip } from '../components/AppShell'
import { Btn, Logo } from '../components/ui'
import { useStore } from '../lib/store'

export default function Login() {
  const { login } = useStore()
  return (
    <div className="flex min-h-dvh flex-col bg-[linear-gradient(180deg,#ffffff_0%,#e4f1f8_45%,#5a9ec4_100%)]">
      <DemoStrip />
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col px-6 pt-16 pb-safe">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
          <div className="scale-125">
            <Logo />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-16 text-center">
          <h1 className="text-3xl font-bold text-ink">أهلاً بك 👋</h1>
          <p className="mt-3 leading-relaxed text-ink/70">كل خدماتك كطالب دولي في مكان واحد: التأشيرات، الإعاشة، الأنشطة، والتواصل مع الإدارة.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-auto space-y-4 pt-12">
          <Btn onClick={login} className="h-15 w-full text-xl">
            دخول تجريبي
            <ArrowLeft size={22} />
          </Btn>
          <div className="flex items-start gap-2 rounded-3xl bg-white/70 p-4 text-sm text-ink/75 backdrop-blur">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-ksu" />
            <p>
              هذا نموذج للعرض فقط ولا يطلب أي بيانات دخول. في النسخة الفعلية يتم الدخول عبر <b>حساب الجامعة الموحد (SSO)</b> المعتمد من عمادة تقنية المعلومات.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
