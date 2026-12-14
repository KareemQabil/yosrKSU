import { Building2, GraduationCap, Users } from 'lucide-react'
import { useState } from 'react'
import { Avatar, Card, EmptyState, InfoRow, PageTitle, Segmented } from '../components/ui'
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

      <Card className="mb-6 flex items-center gap-4 p-5">
        <Avatar name={student.name} size="lg" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-lg font-bold text-ksu-ink">{student.name}</div>
          <div className="text-sm text-muted">{student.college}</div>
          <ul className="flex flex-wrap gap-2 pt-1 text-xs" aria-label="معلومات سريعة">
            <li className="rounded-full bg-ksu-50 px-2.5 py-1 font-semibold text-ksu-ink">
              الرقم الجامعي <span dir="ltr" className="tabular-nums">{student.id}</span>
            </li>
            <li className="rounded-full bg-ink/5 px-2.5 py-1 font-semibold">
              إقامة <span dir="ltr">{student.iqamaMasked}</span>
            </li>
            <li className="rounded-full bg-ok-50 px-2.5 py-1 font-semibold text-ok-ink">{student.status}</li>
          </ul>
        </div>
      </Card>

      <Segmented<Tab> label="أقسام بيانات الطالب" value={tab} onChange={setTab} items={tabs} />

      <div className="mt-5" role="tabpanel" aria-label={tabs.find((t) => t.value === tab)?.label}>
        {rows.length > 0 ? (
          <Card className="p-4 sm:p-6 lg:p-10">
            <dl className="grid gap-3 lg:grid-cols-2 lg:gap-4">
              {rows.map((r) => (
                <InfoRow key={r.label} {...r} />
              ))}
            </dl>
          </Card>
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
