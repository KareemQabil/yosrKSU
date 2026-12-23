import { Globe, Landmark, LogOut, Mail, MapPin, Phone, RotateCcw, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar, Card, PageTitle, MotionSwitch, SectionTitle, ThemeSwitch } from '../components/ui'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'

function Row({ icon, label, value, ltr }: { icon: ReactNode; label: string; value: string; ltr?: boolean }) {
  return (
    <div className="relative flex min-h-16 flex-col justify-center py-3 ps-16 pe-4">
      <dt className="text-xs text-muted">
        <span className="absolute top-1/2 right-4 grid size-9 -translate-y-1/2 place-items-center text-muted" aria-hidden>
          {icon}
        </span>
        {label}
      </dt>
      <dd className="truncate font-semibold tabular-nums">
        {ltr ? (
          <bdi dir="ltr" className="block text-right">
            {value}
          </bdi>
        ) : (
          value
        )}
      </dd>
    </div>
  )
}

export default function Personal() {
  const { personal: p, student, logout, resetDemo } = useStore()
  const toast = useToast()
  if (!p || !student) return null
  return (
    <div className="mx-auto max-w-2xl space-y-7">
      <PageTitle title="شخصي" />
      <div className="-mt-2 flex items-center gap-4">
        <Avatar name={student.name} size="lg" />
        <div>
          <div className="text-xl font-bold">{p.nameAr}</div>
          <div className="text-sm text-muted" dir="ltr">
            {student.email}
          </div>
        </div>
      </div>

      <section>
        <SectionTitle>المظهر</SectionTitle>
        <ThemeSwitch />
      </section>

      <section>
        <SectionTitle>الحركة</SectionTitle>
        <MotionSwitch />
      </section>

      <section>
        <SectionTitle>المعلومات الشخصية</SectionTitle>
        <Card>
          <dl className="divide-y divide-ink/5">
            <Row icon={<Mail size={17} />} label="البريد الشخصي" value={p.personalEmail} ltr />
            <Row icon={<Phone size={17} />} label="الجوال" value={p.phone} ltr />
            <Row icon={<Globe size={17} />} label="الدولة" value={p.country} />
            <Row icon={<UserRound size={17} />} label="رقم الجواز · تاريخ الإصدار" value={`${p.passportMasked} · ${p.passportIssued}`} />
            <Row icon={<MapPin size={17} />} label={p.housingType} value={p.address} />
          </dl>
        </Card>
      </section>

      <section>
        <SectionTitle>المعلومات البنكية</SectionTitle>
        <Card>
          <dl>
            <Row icon={<Landmark size={17} />} label={p.bankName} value={p.ibanMasked} ltr />
          </dl>
        </Card>
        <p className="mt-2 px-2 text-xs text-muted">الأرقام الحساسة تظهر مخفية، ويتطلب تعديلها تأكيداً إضافياً.</p>
      </section>

      <section>
        <SectionTitle>بيانات الطالب في بلده</SectionTitle>
        <Card>
          <dl className="divide-y divide-ink/5">
            {p.home.map((h) => (
              <Row key={h.label} icon={<MapPin size={17} />} label={h.label} value={h.value} ltr={h.value.startsWith('+')} />
            ))}
          </dl>
        </Card>
      </section>

      <div className="flex flex-col gap-2">
        <button onClick={logout} className="flex min-h-13 items-center justify-center gap-2 rounded-pill font-semibold text-bad-ink shadow-soft hover:bg-bad-50">
          <LogOut size={18} aria-hidden /> تسجيل الخروج
        </button>
        <button
          onClick={() => {
            resetDemo()
            toast('تمت إعادة ضبط بيانات العرض')
          }}
          className="flex min-h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold text-muted hover:text-ink"
        >
          <RotateCcw size={15} aria-hidden /> إعادة ضبط بيانات العرض التجريبي
        </button>
      </div>
    </div>
  )
}
