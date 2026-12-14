import { Globe, Landmark, LogOut, Mail, MapPin, Phone, RotateCcw, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar, Card, PageTitle } from '../components/ui'
import { useStore } from '../lib/store'

function Row({ icon, label, value, ltr }: { icon: ReactNode; label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ksu-50 text-ksu">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-xs text-muted">{label}</div>
        <div className="truncate font-semibold" dir={ltr ? 'ltr' : undefined} style={ltr ? { textAlign: 'right' } : undefined}>
          {value}
        </div>
      </div>
    </div>
  )
}

export default function Personal() {
  const { personal: p, student, logout, resetDemo } = useStore()
  if (!p || !student) return null
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageTitle title="شخصي" />
      <Card className="flex flex-col items-center gap-3 p-6 text-center">
        <Avatar name={student.name} size="lg" />
        <div>
          <div className="text-xl font-bold">{p.nameAr}</div>
          <div className="text-sm text-muted" dir="ltr">
            {student.email}
          </div>
        </div>
      </Card>

      <section>
        <h2 className="mb-2 px-2 font-bold">المعلومات الشخصية</h2>
        <Card className="divide-y divide-black/5">
          <Row icon={<Mail size={17} />} label="البريد الشخصي" value={p.personalEmail} ltr />
          <Row icon={<Phone size={17} />} label="الجوال" value={p.phone} ltr />
          <Row icon={<Globe size={17} />} label="الدولة" value={p.country} />
          <Row icon={<UserRound size={17} />} label="رقم الجواز · تاريخ الإصدار" value={`${p.passportMasked} · ${p.passportIssued}`} />
          <Row icon={<MapPin size={17} />} label={p.housingType} value={p.address} />
        </Card>
      </section>

      <section>
        <h2 className="mb-2 px-2 font-bold">المعلومات البنكية</h2>
        <Card className="divide-y divide-black/5">
          <Row icon={<Landmark size={17} />} label={p.bankName} value={p.ibanMasked} ltr />
        </Card>
        <p className="mt-2 px-2 text-xs text-muted">الأرقام الحساسة تظهر مخفية، ويتطلب تعديلها تأكيداً إضافياً.</p>
      </section>

      <section>
        <h2 className="mb-2 px-2 font-bold">بيانات الطالب في بلده</h2>
        <Card className="divide-y divide-black/5">
          {p.home.map((h) => (
            <Row key={h.label} icon={<MapPin size={17} />} label={h.label} value={h.value} />
          ))}
        </Card>
      </section>

      <div className="flex flex-col gap-2 pt-2">
        <button onClick={logout} className="flex h-13 items-center justify-center gap-2 rounded-pill bg-bad-50 font-bold text-bad">
          <LogOut size={18} /> تسجيل الخروج
        </button>
        <button onClick={resetDemo} className="flex h-11 items-center justify-center gap-2 text-sm font-semibold text-muted">
          <RotateCcw size={15} /> إعادة ضبط بيانات العرض التجريبي
        </button>
      </div>
    </div>
  )
}
