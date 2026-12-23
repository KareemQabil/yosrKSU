import { createPortal } from 'react-dom'
import { depts } from '../data/departments'
import { serviceById } from '../data/services'
import type { StudentRequest } from '../data/types'
import { deptOfRequest } from '../lib/access'
import { fmtDate, fmtTime, statusMeta } from '../lib/format'
import { useStore } from '../lib/store'

/** يظهر في الطباعة فقط (أو الحفظ كـ PDF)، انظر .print-only في index.css */
export function Receipt({ r }: { r: StudentRequest }) {
  const { student } = useStore()
  const service = serviceById(r.serviceId)
  const rows = [
    ['رقم الطلب', String(r.id)],
    ['الخدمة', r.serviceName],
    ['الطالب', `${student?.name ?? ''} (${student?.id ?? ''})`],
    ['تاريخ التقديم', `${fmtDate(r.createdAt)}، ${fmtTime(r.createdAt)}`],
    ['الحالة', statusMeta[r.status].label],
    ['الإدارة', r.steps ? r.steps.map((s) => depts[s.dept].name).join('، ') : depts[deptOfRequest(r)].name],
    ...Object.entries(r.answers ?? {}).map(([k, v]) => [service?.fields.find((f) => f.key === k)?.label ?? k, v]),
  ]
  return createPortal(
    <div className="print-only" dir="rtl">
      <h1>إيصال طلب</h1>
      <p>منصة يُسر · نموذج غير رسمي، والبيانات وهمية</p>
      <table>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>طُبع في {fmtDate(new Date().toISOString())}</p>
    </div>,
    document.body,
  )
}
