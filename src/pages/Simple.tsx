import { Award, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState, PageTitle } from '../components/ui'

export function Notes() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="الملاحظات والمخالفات" />
      <EmptyState icon={<ShieldCheck size={30} />} title="لا توجد ملاحظات" text="سجلك خالٍ من الملاحظات والمخالفات." />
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
          <Link to="/activities" className="inline-flex min-h-11 items-center rounded-xl bg-ksu px-6 font-semibold text-white hover:bg-ksu-600">
            تصفح الأنشطة المتاحة
          </Link>
        }
      />
    </div>
  )
}
