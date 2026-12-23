import { Link } from 'react-router-dom'
import { cx, PageTitle, Pop } from '../components/ui'
import { depts } from '../data/departments'
import { documents } from '../data/operations'
import type { StudentDocument } from '../data/types'
import { daysUntil } from '../lib/access'
import { fmtDate, inDays, isOpen } from '../lib/format'
import { useStore } from '../lib/store'

/** يبدأ التنبيه قبل الانتهاء بشهرين */
const SOON = 60
export const expiringSoon = (d: StudentDocument) => daysUntil(d.expires) <= SOON

export default function Documents() {
  const { requests } = useStore()
  const list = [...documents].sort((a, b) => a.expires.localeCompare(b.expires))
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle section="documents" title="وثائقي" subtitle="ننبهك قبل انتهاء أي وثيقة بشهرين" />
      <ul className="space-y-3">
        {list.map((d, i) => {
          const days = daysUntil(d.expires)
          const soon = expiringSoon(d)
          const renewing = requests.find((r) => r.serviceId === d.serviceId && isOpen(r.status))
          return (
            <Pop key={d.id} i={i} className={cx('rounded-card p-5', soon ? 'bg-warn-50' : 'bg-card shadow-soft')}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h2 className="text-lg font-bold">{d.name}</h2>
                <span className={cx('text-sm font-bold', days < 0 ? 'text-bad-ink' : soon ? 'text-warn-ink' : 'text-ok-ink')}>{days < 0 ? 'منتهية' : `تنتهي ${inDays(days)}`}</span>
              </div>
              <p className="mt-1 text-sm text-muted">
                <span dir="ltr">{d.numberMasked}</span> · {fmtDate(d.expires)} · {depts[d.dept].name}
              </p>
              <p className="mt-3 text-sm leading-relaxed">{d.hint}</p>
              {soon && d.serviceId && (
                <Link
                  to={renewing ? `/requests?open=${renewing.id}` : `/new?service=${d.serviceId}`}
                  className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-ksu px-5 text-sm font-semibold text-white transition hover:bg-ksu-600 active:scale-95"
                >
                  {renewing ? 'متابعة طلب التجديد' : 'جدّد الآن'}
                </Link>
              )}
            </Pop>
          )
        })}
      </ul>
    </div>
  )
}
