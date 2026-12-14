import { Award, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState, PageTitle } from '../components/ui'

export function Notes() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="الملاحظات والمخالفات" />
      <EmptyState icon={<ShieldCheck size={30} />} title="سجلك نظيف ✨" text="لا توجد أي ملاحظات أو مخالفات على حسابك." />
    </div>
  )
}

export function Certificates() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="شهاداتي" />
      <EmptyState
        icon={<Award size={30} />}
        title="لا توجد شهادات بعد"
        text="شهادات الدورات والأنشطة التي تحضرها ستظهر هنا ويمكنك تحميلها مباشرة."
        action={
          <Link to="/new" className="inline-flex min-h-11 items-center rounded-full bg-ksu px-6 font-bold text-white hover:bg-ksu-600">
            تصفح الأنشطة المتاحة
          </Link>
        }
      />
    </div>
  )
}
