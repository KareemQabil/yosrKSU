import { Building2, GraduationCap, Users } from 'lucide-react'
import { useState } from 'react'
import { Avatar, Card, EmptyState, InfoRow, PageTitle, Segmented } from '../components/ui'
import { useStore } from '../lib/store'

type Tab = 'academic' | 'graduation' | 'scholarship' | 'housing' | 'sponsor' | 'family'

export default function StudentInfo() {
  const { student } = useStore()
  const [tab, setTab] = useState<Tab>('academic')
  if (!student) return null

  const rows = tab === 'family' ? [] : student[tab]

  return (
    <div>
      <PageTitle title="بيانات الطالب" />

      <Card className="mb-5 flex items-center gap-4 p-4">
        <Avatar name={student.name} size="lg" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-lg font-bold text-ksu">{student.name}</div>
          <div className="text-sm text-muted">{student.college}</div>
          <div className="flex flex-wrap gap-2 pt-1 text-xs">
            <span className="rounded-full bg-ksu-50 px-2.5 py-1 font-semibold text-ksu-700" dir="ltr">
              {student.id}
            </span>
            <span className="rounded-full bg-black/5 px-2.5 py-1 font-semibold">إقامة {student.iqamaMasked}</span>
            <span className="rounded-full bg-ok-50 px-2.5 py-1 font-semibold text-ok-600">{student.status}</span>
          </div>
        </div>
      </Card>

      <Segmented<Tab>
        value={tab}
        onChange={setTab}
        items={[
          { value: 'academic', label: 'الأكاديمية' },
          { value: 'graduation', label: 'التخرج' },
          { value: 'scholarship', label: 'المنحة' },
          { value: 'housing', label: 'السكن' },
          { value: 'sponsor', label: 'المعرّف' },
          { value: 'family', label: 'العائلة' },
        ]}
      />

      <div className="mt-5">
        {rows.length > 0 ? (
          <Card className="grid gap-3 p-4 sm:p-6 lg:grid-cols-2 lg:gap-4 lg:p-10">
            {rows.map((r) => (
              <InfoRow key={r.label} {...r} />
            ))}
          </Card>
        ) : tab === 'family' ? (
          <EmptyState
            icon={<Users size={28} />}
            title="لا توجد بيانات عائلة"
            text="هذه الخدمة خاصة بالطلبة الذين لديهم أسرهم في المملكة ويسكنون معهم خارج السكن الجامعي."
          />
        ) : tab === 'sponsor' ? (
          <EmptyState icon={<Building2 size={28} />} title="لا يوجد معرّف مسجل" text="بيانات المعرّف (القريب) للطالب داخل المملكة — اختيارية." />
        ) : (
          <EmptyState icon={<GraduationCap size={28} />} title="لا توجد بيانات" />
        )}
      </div>
    </div>
  )
}
