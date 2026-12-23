import { careTopics, depts } from '../data/departments'
import { deptOfService, serviceById, slaOf } from '../data/services'
import type { CareTicket, DeptId, Perm, StudentRequest } from '../data/types'
import { useStore } from './store'

export const deptOfRequest = (r: StudentRequest): DeptId => r.dept ?? deptOfService(r.serviceId)
export const deptOfTicket = (t: CareTicket): DeptId => t.dept ?? careTopics[t.category] ?? 'support'
export const isConfidential = (r: StudentRequest) => !!serviceById(r.serviceId)?.confidential

/** بانتظار الإدارة: لا يشمل ما ينتظر الطالب (دفع أو تعديل) */
export const awaitingStaff = (r: StudentRequest) => r.status === 'submitted' || r.status === 'in_review'
export const needsReply = (t: CareTicket) => t.status !== 'closed' && t.messages.findLast((m) => m.from !== 'bot')?.from === 'student'

const DAY = 86_400_000
export const daysSince = (iso: string) => (Date.now() - new Date(iso).getTime()) / DAY
export const daysUntil = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / DAY)
/** أيام التأخير عن المهلة، أو 0 */
export const overdueBy = (r: StudentRequest) => (awaitingStaff(r) ? Math.max(0, Math.floor(daysSince(r.createdAt) - slaOf(r.serviceId))) : 0)

/** هل الطلب ينتظر هذه الإدارة؟ في الطلب المشترك ينتهي دورها بعد قرارها، ولا يوقفها تعليق إدارة أخرى */
export const pendingFor = (r: StudentRequest, dept: DeptId) => {
  if (dept === 'super') return awaitingStaff(r)
  if (r.steps) return r.status !== 'approved' && r.status !== 'rejected' && r.steps.some((s) => s.dept === dept && s.status === 'pending')
  return awaitingStaff(r) && deptOfRequest(r) === dept
}

/**
 * ما يحق للإدارة الحالية رؤيته وفعله.
 * هذا للعرض وترتيب الواجهة فقط؛ الحماية الفعلية يجب أن تكون في السيرفر.
 */
export function useAccess() {
  const { dept, access, student, requests, queue, tickets, careQueue, appointments } = useStore()
  const isSuper = dept === 'super'
  const can = (p: Perm) => isSuper || access[dept].includes(p)
  const involved = (r: StudentRequest) => isSuper || deptOfRequest(r) === dept || !!r.steps?.some((s) => s.dept === dept)
  /** الطلب السري: التفاصيل واسم الطالب للإدارة المختصة فقط، ولا يراها المدير العام */
  const canRead = (r: StudentRequest) => !isConfidential(r) || deptOfRequest(r) === dept
  return {
    dept,
    isSuper,
    name: depts[dept].name,
    can,
    canRead,
    nameOf: (x: { student?: { name: string } }) => x.student?.name ?? student?.name ?? '',
    myTurn: (r: StudentRequest) => pendingFor(r, dept),
    requests: [...requests, ...queue].filter(involved),
    // محادثات الصحة والإرشاد لا تظهر إلا لإدارتها
    tickets: [...tickets, ...careQueue].filter((t) => deptOfTicket(t) === dept || (isSuper && deptOfTicket(t) !== 'health')),
    appointments: appointments.filter((a) => isSuper || a.dept === dept),
  }
}

/** أرقام أداء إدارة واحدة */
export function deptStats(all: StudentRequest[], dept: DeptId) {
  const open = all.filter((r) => pendingFor(r, dept))
  const closed = all.filter((r) => deptOfRequest(r) === dept && (r.status === 'approved' || r.status === 'rejected') && r.updatedAt)
  const rated = closed.filter((r) => r.rating)
  const avg = (list: StudentRequest[], fn: (r: StudentRequest) => number) => (list.length ? list.reduce((n, r) => n + fn(r), 0) / list.length : null)
  return {
    open: open.length,
    overdue: open.filter(overdueBy).length,
    closed: closed.length,
    days: avg(closed, (r) => (new Date(r.updatedAt!).getTime() - new Date(r.createdAt).getTime()) / DAY),
    rating: avg(rated, (r) => r.rating!),
  }
}
