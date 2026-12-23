import type { DeptId, Operations, Perm, StaffMember } from './types'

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

/** أسماء وهمية. الأول في كل إدارة هو الموظف الحالي في العرض */
export const staff: StaffMember[] = (
  [
    ['visa', 'سعد الحربي', 'منى العتيبي', 'فهد الدوسري'],
    ['housing', 'ماجد القحطاني', 'سارة الشهري'],
    ['finance', 'نواف المطيري', 'هند الغامدي'],
    ['academic', 'ريم الزهراني', 'خالد السبيعي'],
    ['health', 'لمى العنزي', 'بدر الشمري'],
    ['activities', 'عبدالعزيز التميمي', 'نورة العمري'],
    ['support', 'أمل البقمي', 'تركي الرشيد'],
  ] as [OfficeId, ...string[]][]
).flatMap(([dept, ...names]) => names.map((name, i) => ({ id: `${dept}-${i + 1}`, name, dept })))
export const staffName = (id?: string) => staff.find((s) => s.id === id)?.name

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
