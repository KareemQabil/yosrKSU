import { Link } from 'react-router-dom'
import { cx, PageTitle } from '../components/ui'
import { payments } from '../data/operations'
import { daysUntil } from '../lib/access'
import { fmtDate, inDays } from '../lib/format'

const status = {
  paid: { label: 'صُرفت', cls: 'text-ok-ink' },
  scheduled: { label: 'مجدولة', cls: 'text-ksu-ink' },
  held: { label: 'موقوفة', cls: 'text-bad-ink' },
}
export const nextPayment = payments.find((p) => p.status === 'scheduled')

export default function Stipend() {
  const held = payments.filter((p) => p.status === 'held')
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle section="stipend" title="مكافآتي" subtitle="ما صُرف لك، وما هو قادم، وسبب أي تأخير" />
      {nextPayment && (
        <section className="on-blue rounded-card bg-[linear-gradient(135deg,#0a7cb3,#075f8b)] p-6 sm:p-8">
          <h2 className="text-sm">الدفعة القادمة</h2>
          <p className="mt-1 text-4xl font-bold tabular-nums">
            {nextPayment.amount.toLocaleString('en')} <span className="text-lg">ريال</span>
          </p>
          <p className="mt-2 text-sm">
            {inDays(daysUntil(nextPayment.at))} · {fmtDate(nextPayment.at)}
          </p>
        </section>
      )}
      {held.map((p) => (
        <section key={p.id} className="mt-3 flex flex-wrap items-center gap-4 rounded-card bg-bad-50 p-5">
          <div className="min-w-0 flex-1">
            <h2 className="font-bold text-bad-ink">
              {p.label} ({p.amount} ريال): موقوفة
            </h2>
            <p className="mt-1 text-sm">{p.note}</p>
          </div>
          <Link to="/new?service=322" className="inline-flex min-h-11 items-center rounded-xl bg-ksu px-5 text-sm font-semibold text-white hover:bg-ksu-600">
            تحديث الحساب
          </Link>
        </section>
      ))}
      <h2 className="mt-10 mb-2 text-lg font-bold text-ksu-ink">السجل</h2>
      <ul className="divide-y divide-ink/8 border-y border-ink/8">
        {payments.map((p) => (
          <li key={p.id} className="flex min-h-16 items-center gap-4 py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{p.label}</span>
              <span className="text-xs text-muted">{fmtDate(p.at)}</span>
            </span>
            <span className="text-end">
              <span className="block font-bold tabular-nums">{p.amount.toLocaleString('en')} ريال</span>
              <span className={cx('text-xs font-semibold', status[p.status].cls)}>{status[p.status].label}</span>
            </span>
          </li>
        ))}
      </ul>
      <Link to="/new?service=321" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-ksu-ink underline-offset-4 hover:underline">
        المبلغ ناقص أو متأخر؟ اطلب مراجعة
      </Link>
    </div>
  )
}
