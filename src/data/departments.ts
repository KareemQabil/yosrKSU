import type { DeptId, Operations, Perm } from './types'

export const depts: Record<DeptId, { name: string; about: string }> = {
  super: { name: 'المدير العام', about: 'يرى كل الإدارات ويضبط صلاحياتها' },
  visa: { name: 'الجوازات والإقامة', about: 'الإقامة، التأشيرات، استقدام الأسرة' },
  housing: { name: 'الإسكان', about: 'التسكين، الصيانة، نقل الغرف' },
  finance: { name: 'المكافآت والمالية', about: 'المكافأة الشهرية، البدلات، الحساب البنكي' },
  academic: { name: 'الشؤون الأكاديمية', about: 'الإفادات، دعم اللغة، التقوية، التخرج' },
  health: { name: 'الصحة والإرشاد', about: 'الملف الطبي والإرشاد النفسي والاجتماعي' },
  activities: { name: 'الأنشطة والتواصل', about: 'الاستقبال، الفعاليات، الأخبار، المنتدى' },
  support: { name: 'العناية والدعم', about: 'المساعدات، الإعاشة، الاستفسارات العامة' },
}

export type OfficeId = Exclude<DeptId, 'super'>
export const offices = (Object.keys(depts) as DeptId[]).filter((d): d is OfficeId => d !== 'super')

export const perms: Record<Perm, string> = {
  requests: 'الطلبات',
  care: 'المحادثات',
  appointments: 'المواعيد',
  students: 'سجل الطلاب',
  reports: 'التقارير',
  content: 'المحتوى',
  alerts: 'التنبيهات',
  forum: 'المنتدى',
  ideas: 'الأفكار',
  polls: 'الاستطلاعات',
}

const service: Perm[] = ['requests', 'care', 'appointments', 'reports']
export const defaultAccess: Operations['access'] = {
  visa: [...service, 'students', 'alerts'],
  housing: [...service, 'alerts'],
  finance: service,
  academic: [...service, 'students'],
  health: service,
  activities: [...service, 'content', 'alerts', 'forum', 'ideas', 'polls'],
  support: [...service, 'students', 'forum'],
}

/** موضوع المحادثة يحدد الإدارة التي تستلمها */
export const careTopics: Record<string, OfficeId> = {
  'المكافآت': 'finance',
  'التأشيرات والإقامة': 'visa',
  'السكن الجامعي': 'housing',
  'الدراسة واللغة': 'academic',
  'الصحة والإرشاد': 'health',
  'الأنشطة': 'activities',
  'مشكلة تقنية': 'support',
  'أخرى': 'support',
}
