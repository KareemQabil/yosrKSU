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
  | 'withdrawn' // سحبه الطالب قبل القرار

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

export type ServiceCategory = 'arrival' | 'visa' | 'housing' | 'finance' | 'academic' | 'health' | 'support' | 'activities' | 'departure'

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
  /** الإدارة المسؤولة إن اختلفت عن إدارة التصنيف */
  dept?: DeptId
  /** المهلة المستهدفة بالأيام قبل اعتبار الطلب متأخراً */
  sla?: number
  /** أوقفتها الإدارة مؤقتًا */
  paused?: boolean
  /** إدارات يجب أن توافق كلها قبل اعتماد الطلب */
  workflow?: DeptId[]
  /** محتوى الطلب تراه الإدارة المختصة فقط، ولا يراه حتى المدير العام */
  confidential?: boolean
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
  /** إدارة حُوّل إليها الطلب بدل إدارة الخدمة */
  dept?: DeptId
  steps?: RequestStep[]
  /** للموظفين فقط: لا يعيدها السيرفر للطالب */
  internalNotes?: InternalNote[]
  /** الموظف المسؤول داخل كل إدارة */
  assignees?: Partial<Record<DeptId, string>>
  /** غير موجود = الطالب الحالي */
  student?: StudentRef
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
  dept?: DeptId
  student?: StudentRef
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

// ── المحتوى والمجتمع ────────────────────────────────────────────────

export type PostType = 'news' | 'announcement' | 'activity'

export interface Post {
  id: number
  type: PostType
  title: string
  body: string
  at: string
  published: boolean
  pinned?: boolean
  /** رابط خارجي https فقط */
  link?: string
  // للأنشطة فقط
  startsAt?: string
  place?: string
  capacity?: number
  joined?: number
  joinedByMe?: boolean
}

/** تنبيه مهم يظهر أعلى التطبيق للجميع */
export interface Alert {
  id: number
  text: string
  level: 'info' | 'urgent'
  at: string
  active: boolean
  dismissed?: boolean
  /** كلية أو بلد، وغير موجود = الجميع */
  audience?: string
}

export interface Reply {
  id: number
  author: string
  text: string
  at: string
  mine?: boolean
  staff?: boolean
  hidden?: boolean
  reported?: boolean
}

export interface Topic {
  id: number
  category: string
  title: string
  body: string
  author: string
  at: string
  mine?: boolean
  likes: number
  liked?: boolean
  pinned?: boolean
  locked?: boolean
  hidden?: boolean
  reported?: boolean
  /** كلية أو بلد: يظهر السؤال أولًا لمن ينتمي إليه */
  audience?: string
  /** الرد الذي حلّ المشكلة، يحدده صاحب الموضوع */
  answerId?: number
  replies: Reply[]
}

/** لقاء صغير ينظمه طالب، ولا ينعقد حتى يكتمل الحد الأدنى */
export interface Meetup {
  id: number
  title: string
  startsAt: string
  place: string
  note?: string
  host: string
  min: number
  capacity: number
  going: string[]
  mine?: boolean
  joinedByMe?: boolean
  cancelled?: boolean
  reported?: boolean
}

export interface WeeklyAnswer {
  id: number
  author: string
  from?: string
  text: string
  helpful: number
  mine?: boolean
  marked?: boolean
  hidden?: boolean
}
export interface WeeklyQuestion {
  id: number
  text: string
  active: boolean
  answers: WeeklyAnswer[]
}

/** إجابة طالب اعتمدتها الإدارة ضمن الدليل باسم صاحبها */
export interface GuideTip {
  id: number
  topicId: number
  q: string
  a: string
  author: string
}

export type IdeaStatus = 'new' | 'reviewing' | 'done' | 'declined'

export interface Idea {
  id: number
  title: string
  body: string
  author: string
  at: string
  mine?: boolean
  votes: number
  voted?: boolean
  status: IdeaStatus
  response?: string
}

export interface Poll {
  id: number
  question: string
  options: { label: string; votes: number }[]
  myVote?: number
  active: boolean
}

export interface Community extends Operations {
  posts: Post[]
  alerts: Alert[]
  topics: Topic[]
  ideas: Idea[]
  polls: Poll[]
  meetups: Meetup[]
  weekly: WeeklyQuestion[]
  tips: GuideTip[]
}

// ── الإدارات والصلاحيات ─────────────────────────────────────────────

export type DeptId = 'super' | 'visa' | 'housing' | 'finance' | 'academic' | 'health' | 'activities' | 'support'

export type Perm = 'requests' | 'care' | 'appointments' | 'students' | 'reports' | 'content' | 'alerts' | 'forum' | 'ideas' | 'polls'

/** ملخص الطالب كما تراه الإدارات (الحد الأدنى من البيانات) */
export interface StudentRef {
  id: string
  name: string
  country: string
  college: string
}

export interface StudentRecord extends StudentRef {
  /** تراه إدارة الجوازات والمدير العام فقط */
  iqamaExpires: string
}

export interface StaffMember {
  id: string
  name: string
  dept: DeptId
}

export interface ReplyTemplate {
  id: number
  dept: DeptId
  title: string
  /** {الاسم} يُستبدل باسم الطالب الأول */
  text: string
}

/** ما تضبطه الإدارة في خدماتها دون تعديل الكود */
export interface ServiceSetting {
  /** سبب الإيقاف المؤقت كما يراه الطالب */
  paused?: string
  sla?: number
}

/** خطوة إدارة واحدة في طلب يمر على عدة إدارات (مثل إخلاء الطرف) */
export interface RequestStep {
  dept: DeptId
  status: 'pending' | 'done' | 'blocked'
  at?: string
  note?: string
}

export interface InternalNote {
  at: string
  dept: DeptId
  text: string
}

export interface Appointment {
  id: number
  dept: DeptId
  at: string
  topic: string
  status: 'booked' | 'attended' | 'cancelled'
  /** غير موجود = الطالب الحالي */
  student?: StudentRef
}

export interface AuditEntry {
  id: number
  at: string
  dept: DeptId
  text: string
}

export interface StudentDocument {
  id: string
  name: string
  numberMasked: string
  expires: string
  dept: DeptId
  /** الخدمة التي تجدد الوثيقة */
  serviceId?: number
  hint: string
}

export interface Payment {
  id: number
  label: string
  amount: number
  at: string
  status: 'paid' | 'scheduled' | 'held'
  note?: string
}

export type Lang = 'ar' | 'en'
export type Bilingual = Record<Lang, string>

export interface JourneyTask {
  id: string
  dept: DeptId
  text: Bilingual
  serviceId?: number
}
export interface JourneyStage {
  id: string
  title: Bilingual
  tasks: JourneyTask[]
}
export interface GuideEntry {
  id: string
  dept: DeptId
  q: Bilingual
  a: Bilingual
  serviceId?: number
}

/** كل ما تتشاركه الإدارات في المنصة */
export interface Operations {
  /** طلبات ومحادثات بقية الطلاب، للموظفين فقط */
  queue: StudentRequest[]
  careQueue: CareTicket[]
  appointments: Appointment[]
  journeyDone: string[]
  access: Record<Exclude<DeptId, 'super'>, Perm[]>
  audit: AuditEntry[]
  templates: ReplyTemplate[]
  serviceSettings: Record<number, ServiceSetting>
}
