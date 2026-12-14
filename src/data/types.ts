/**
 * Data contracts for the prototype.
 * These are the shapes the UI expects from the API. When integrating with the
 * real Yosr backend, the IT team only needs to return JSON in these shapes
 * (see docs/INTEGRATION.md) and swap the mock adapter in src/api/.
 */

export type RequestStatus =
  | 'submitted' // تم الإرسال
  | 'in_review' // قيد الدراسة
  | 'awaiting_payment' // بانتظار دفع الاشتراك
  | 'approved' // تم اعتماد الطلب
  | 'rejected' // تم رفض الطلب
  | 'returned' // الطلب مسترجع (يحتاج تعديل)

export interface Student {
  id: string // الرقم الجامعي
  name: string
  email: string
  iqamaMasked: string
  photoUrl?: string
  college: string
  major: string
  status: string // منتظم
  academic: { label: string; value: string }[]
  graduation: { label: string; value: string }[]
  scholarship: { label: string; value: string }[]
  housing: { label: string; value: string }[]
  sponsor: { label: string; value: string }[]
  family: { name: string; relation: string; gender: string }[]
}

export type ServiceCategory = 'visa' | 'support' | 'activities'

export interface FormField {
  key: string
  label: string
  type: 'text' | 'date' | 'textarea' | 'select' | 'file'
  required?: boolean
  options?: string[]
  hint?: string
}

export interface Service {
  id: number
  name: string
  category: ServiceCategory
  /** شروط/وصف الخدمة – تظهر قبل التقديم */
  terms?: string
  /** هل يتطلب دفع اشتراك بعد القبول */
  paid?: boolean
  /** متاح الآن أم محجوب مع السبب */
  blockedReason?: string
  fields: FormField[]
  eta?: string
}

export interface RequestEvent {
  at: string // ISO
  title: string
  by?: 'student' | 'staff' | 'system'
  note?: string
}

export interface StudentRequest {
  id: number
  serviceId: number
  serviceName: string
  status: RequestStatus
  createdAt: string
  updatedAt?: string
  events: RequestEvent[]
  rating?: number
  answers?: Record<string, string>
}

export interface AppNotification {
  id: number
  kind: 'general' | 'care'
  text: string
  at: string
  read: boolean
  link?: string
}

export interface ChatMessage {
  id: number
  from: 'student' | 'staff' | 'bot'
  text: string
  at: string
}

export interface CareTicket {
  id: number
  subject: string
  category: string
  status: 'active' | 'waiting' | 'closed'
  createdAt: string
  messages: ChatMessage[]
  rating?: number
}

export interface PersonalInfo {
  nameAr: string
  personalEmail: string
  phone: string
  country: string
  bankName: string
  ibanMasked: string
  passportMasked: string
  passportIssued: string
  housingType: string
  address: string
  home: { label: string; value: string }[]
}
