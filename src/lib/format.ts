import type { RequestStatus } from '../data/types'

const dateFmt = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })
const shortFmt = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' })
const timeFmt = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { hour: 'numeric', minute: '2-digit' })

export const fmtDate = (iso: string) => dateFmt.format(new Date(iso))
export const fmtShort = (iso: string) => shortFmt.format(new Date(iso))
export const fmtTime = (iso: string) => timeFmt.format(new Date(iso))

export function relative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.round(diff / 60000)
  if (m < 1) return 'الآن'
  if (m < 60) return `قبل ${m} د`
  const h = Math.round(m / 60)
  if (h < 24) return `قبل ${h} س`
  const days = Math.round(h / 24)
  if (days === 1) return 'أمس'
  if (days < 7) return `قبل ${days} أيام`
  return fmtShort(iso)
}

export const statusMeta: Record<RequestStatus, { label: string; tone: 'ksu' | 'ok' | 'bad' | 'warn' | 'muted' }> = {
  submitted: { label: 'تم الإرسال', tone: 'ksu' },
  in_review: { label: 'قيد الدراسة', tone: 'warn' },
  awaiting_payment: { label: 'بانتظار الدفع', tone: 'warn' },
  approved: { label: 'معتمد', tone: 'ok' },
  rejected: { label: 'مرفوض', tone: 'bad' },
  returned: { label: 'يحتاج تعديل', tone: 'bad' },
}

export const isOpen = (s: RequestStatus) => s === 'submitted' || s === 'in_review' || s === 'awaiting_payment' || s === 'returned'
