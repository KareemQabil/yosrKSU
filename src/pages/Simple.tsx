import { Award, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState, PageTitle } from '../components/ui'

export function Notes() {
  return (
    <div>
      <PageTitle title="الملاحظات والمخالفات" />
      <EmptyState icon={<ShieldCheck size={30} />} title="سجلك نظيف ✨" text="لا توجد أي ملاحظات أو مخالفات على حسابك." />
    </div>
  )
}

export function Certificates() {
  return (
    <div>
      <PageTitle title="شهاداتي" />
      <EmptyState
        icon={<Award size={30} />}
        title="لا توجد شهادات بعد"
        text="شهادات الدورات والأنشطة التي تحضرها ستظهر هنا ويمكنك تحميلها مباشرة."
        action={
          <Link to="/new" className="rounded-full bg-ksu px-5 py-2.5 font-bold text-white">
            تصفح الأنشطة المتاحة
          </Link>
        }
      />
    </div>
  )
}
