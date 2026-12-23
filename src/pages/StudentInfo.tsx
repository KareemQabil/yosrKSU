import { Building2, GraduationCap, Users } from 'lucide-react'
import { useState } from 'react'
import { Avatar, EmptyState, InfoRow, PageTitle, Segmented } from '../components/ui'
import { useStore } from '../lib/store'

type Tab = 'academic' | 'graduation' | 'scholarship' | 'housing' | 'sponsor' | 'family'

const tabs: { value: Tab; label: string }[] = [
  { value: 'academic', label: 'الأكاديمية' },
  { value: 'graduation', label: 'التخرج' },
  { value: 'scholarship', label: 'المنحة' },
  { value: 'housing', label: 'السكن' },
  { value: 'sponsor', label: 'المعرّف' },
  { value: 'family', label: 'العائلة' },
]

export default function StudentInfo() {
  const { student } = useStore()
  const [tab, setTab] = useState<Tab>('academic')
  if (!student) return null

  const rows = tab === 'family' ? [] : student[tab]

  return (
    <div>
      <PageTitle title="بيانات الطالب" />

      <div className="mb-8 flex items-center gap-4">
        <Avatar name={student.name} size="lg" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-lg font-bold">{student.name}</div>
          <div className="text-sm text-muted">{student.college}</div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted" aria-label="معلومات سريعة">
            <li>
              الرقم الجامعي <span dir="ltr" className="tabular-nums">{student.id}</span>
            </li>
            <li>
              إقامة <span dir="ltr">{student.iqamaMasked}</span>
            </li>
            <li className="font-semibold text-ok-ink">{student.status}</li>
          </ul>
        </div>
      </div>

      <Segmented<Tab> label="أقسام بيانات الطالب" value={tab} onChange={setTab} items={tabs} />

      <div className="mt-5" role="tabpanel" aria-label={tabs.find((t) => t.value === tab)?.label}>
        {rows.length > 0 ? (
          <dl className="grid lg:grid-cols-2 lg:gap-x-12">
            {rows.map((r) => (
              <InfoRow key={r.label} {...r} />
            ))}
          </dl>
        ) : tab === 'family' ? (
          <EmptyState icon={<Users size={28} />} title="لا توجد بيانات عائلة" text="هذه الخدمة خاصة بالطلبة الذين لديهم أسرهم في المملكة ويسكنون معهم خارج السكن الجامعي." />
        ) : tab === 'sponsor' ? (
          <EmptyState icon={<Building2 size={28} />} title="لا يوجد معرّف مسجل" text="بيانات المعرّف (القريب) للطالب داخل المملكة — اختيارية." />
        ) : (
          <EmptyState icon={<GraduationCap size={28} />} title="لا توجد بيانات" />
        )}
      </div>
    </div>
  )
}
