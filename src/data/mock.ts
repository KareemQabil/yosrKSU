/**
 * ⚠️ بيانات وهمية بالكامل لأغراض العرض فقط.
 * لا تضع بيانات طلاب حقيقية (أرقام إقامة، معدلات، آيبان...) في هذا الملف
 * لأن الريبو والنسخة المنشورة على Vercel قد تكون عامة.
 */
import type { AppNotification, CareTicket, PersonalInfo, Student, StudentRequest } from './types'

export const student: Student = {
  id: '445000123',
  name: 'عبدالله محمد الأمين',
  email: '445000123@student.ksu.edu.sa',
  iqamaMasked: '2•••••••41',
  college: 'برنامج السنة الأولى المشتركة',
  major: 'سنة مشتركة – مسار علمي',
  status: 'منتظم',
  academic: [
    { label: 'المرحلة الدراسية', value: 'بكالوريوس' },
    { label: 'نوع الدراسة', value: 'انتظام كلي' },
    { label: 'المستوى الدراسي', value: 'الثاني' },
    { label: 'المعدل التراكمي', value: '3.62 / 5' },
    { label: 'الساعات المسجلة (الحالي)', value: '14' },
    { label: 'المقررات المسجلة (الحالي)', value: '6' },
    { label: 'الساعات المتبقية من الخطة', value: '118' },
    { label: 'مدة الدراسة الفعلية', value: '3 فصول' },
    { label: 'فصول الاعتذار', value: '0' },
    { label: 'فصول التأجيل', value: '0' },
    { label: 'الإنذارات الحالية', value: '0' },
    { label: 'فصل الالتحاق', value: 'الأول 1446/1447' },
    { label: 'تاريخ الالتحاق', value: '2025-08-24' },
  ],
  graduation: [
    { label: 'عام وفصل التخرج', value: '—' },
    { label: 'تاريخ قرار التخرج', value: '—' },
  ],
  scholarship: [
    { label: 'الداعم', value: 'خارجية' },
    { label: 'جهة المنحة', value: '—' },
    { label: 'فئة المكافأة', value: 'فئة المنح الخارجية' },
  ],
  housing: [
    { label: 'المبنى', value: 'مبنى 12' },
    { label: 'رمز الغرفة', value: '108' },
  ],
  sponsor: [],
  family: [],
}

const d = (s: string) => new Date(s).toISOString()

export const requests: StudentRequest[] = [
  {
    id: 140231,
    serviceId: 51,
    serviceName: 'تأشيرة الخروج والعودة',
    status: 'in_review',
    createdAt: d('2026-12-12T10:14:00'),
    events: [
      { at: d('2026-12-12T10:14:00'), title: 'تم إرسال الطلب', by: 'student' },
      { at: d('2026-12-13T09:02:00'), title: 'قيد الدراسة لدى قسم الجوازات', by: 'staff' },
    ],
    answers: { destination: 'مصر', leave: '2026-12-25', return: '2027-01-10' },
  },
  {
    id: 139870,
    serviceId: 200,
    serviceName: 'مبادرة إطعام للطلبة المنتظمين – ديسمبر',
    status: 'approved',
    createdAt: d('2026-11-26T22:01:00'),
    updatedAt: d('2026-11-26T22:03:00'),
    events: [
      { at: d('2026-11-26T22:01:00'), title: 'تم إرسال الطلب', by: 'student' },
      { at: d('2026-11-26T22:02:00'), title: 'تم قبول الطلب – بانتظار دفع الاشتراك', by: 'system' },
      { at: d('2026-11-26T22:03:00'), title: 'تم دفع الاشتراك بنجاح · الطلب معتمد', by: 'system' },
    ],
  },
  {
    id: 138402,
    serviceId: 220,
    serviceName: 'أداء العمرة',
    status: 'approved',
    createdAt: d('2026-10-23T12:00:00'),
    updatedAt: d('2026-10-29T08:30:00'),
    rating: 5,
    events: [
      { at: d('2026-10-23T12:00:00'), title: 'تم إرسال الطلب', by: 'student' },
      { at: d('2026-10-29T08:30:00'), title: 'تم اعتماد الطلب', by: 'staff', note: 'موعد التجمع 5:00 فجراً أمام بوابة الإسكان رقم 5.' },
    ],
  },
  {
    id: 137115,
    serviceId: 32,
    serviceName: 'دعم الحالات الخاصة',
    status: 'returned',
    createdAt: d('2026-10-20T11:40:00'),
    updatedAt: d('2026-10-20T13:05:00'),
    events: [
      { at: d('2026-10-20T11:40:00'), title: 'تم إرسال الطلب', by: 'student' },
      {
        at: d('2026-10-20T13:05:00'),
        title: 'أُعيد الطلب للتعديل',
        by: 'staff',
        note: 'الرقم الجامعي المكتوب على الإيصال غير مطابق لرقمك. فضلاً أرفق الإيصال الصحيح ثم أعد الإرسال.',
      },
    ],
  },
  {
    id: 131980,
    serviceId: 79,
    serviceName: 'تجديد إقامة',
    status: 'approved',
    createdAt: d('2026-07-15T09:00:00'),
    updatedAt: d('2026-07-16T09:08:00'),
    events: [
      { at: d('2026-07-15T09:00:00'), title: 'تم إرسال الطلب', by: 'student' },
      { at: d('2026-07-16T09:08:00'), title: 'تم اعتماد الطلب', by: 'staff' },
    ],
  },
  {
    id: 129004,
    serviceId: 51,
    serviceName: 'تأشيرة الخروج والعودة',
    status: 'rejected',
    createdAt: d('2026-02-24T08:10:00'),
    updatedAt: d('2026-02-25T11:49:00'),
    events: [
      { at: d('2026-02-24T08:10:00'), title: 'تم إرسال الطلب', by: 'student' },
      {
        at: d('2026-02-25T11:49:00'),
        title: 'تم الاعتذار عن الطلب',
        by: 'staff',
        note: 'أنت خارج المملكة حالياً — يلزم تقديم طلب "تمديد تأشيرة لمن هم خارج المملكة" بدلاً من خروج وعودة.',
      },
    ],
  },
  {
    id: 127550,
    serviceId: 210,
    serviceName: 'تذكرة الطيران السنوية',
    status: 'approved',
    createdAt: d('2026-02-18T23:00:00'),
    updatedAt: d('2026-03-05T13:46:00'),
    events: [
      { at: d('2026-02-18T23:00:00'), title: 'تم إرسال الطلب', by: 'student' },
      { at: d('2026-02-28T23:56:00'), title: 'تم اعتماد الطلب', by: 'staff', note: 'نأمل مراجعة مكتب وكيل السفر المعتمد لإكمال إجراءات إصدار التذكرة.' },
      { at: d('2026-03-05T13:46:00'), title: 'تم قبول الطلب من وكيل السفر', by: 'system' },
    ],
  },
]

export const notifications: AppNotification[] = [
  { id: 9, kind: 'general', text: 'طلبك رقم 140231 (خروج وعودة) قيد الدراسة الآن', at: d('2026-12-13T09:02:00'), read: false, link: '/requests?open=140231' },
  { id: 8, kind: 'care', text: 'رد جديد على محادثتك رقم 5310', at: d('2026-12-12T14:20:00'), read: false, link: '/care/5310' },
  { id: 7, kind: 'general', text: 'مبادرة إطعام يناير متاحة الآن للتسجيل', at: d('2026-12-10T08:00:00'), read: false, link: '/new?service=200' },
  { id: 6, kind: 'general', text: 'تم دفع مبلغ الاشتراك للطلب 139870 بنجاح', at: d('2026-11-26T22:03:00'), read: true, link: '/requests?open=139870' },
  { id: 5, kind: 'general', text: 'تم قبول الطلب 139870 — الرجاء دفع اشتراك الخدمة', at: d('2026-11-26T22:02:00'), read: true },
  { id: 4, kind: 'general', text: 'تم اعتماد طلبك رقم 138402 (أداء العمرة)', at: d('2026-10-29T08:30:00'), read: true, link: '/requests?open=138402' },
  { id: 3, kind: 'general', text: 'أُعيد طلبك 137115 للتعديل — اطّلع على ملاحظة الموظف', at: d('2026-10-20T13:05:00'), read: true, link: '/requests?open=137115' },
  { id: 2, kind: 'care', text: 'تم إغلاق المحادثة رقم 5172', at: d('2026-09-14T10:00:00'), read: true, link: '/care/5172' },
]

export const tickets: CareTicket[] = [
  {
    id: 5310,
    subject: 'استفسار عن موعد صرف المكافأة',
    category: 'المكافآت',
    status: 'active',
    createdAt: d('2026-12-12T13:55:00'),
    messages: [
      { id: 1, from: 'bot', text: 'أهلاً بك في العناية بالمستفيدين 👋 اختر موضوع استفسارك أو اكتب رسالتك.', at: d('2026-12-12T13:55:00') },
      { id: 2, from: 'student', text: 'السلام عليكم، متى موعد صرف مكافأة شهر ديسمبر؟', at: d('2026-12-12T13:56:00') },
      { id: 3, from: 'bot', text: 'تم تحويل محادثتك إلى موظف، سيتم الرد عليك قريباً.', at: d('2026-12-12T13:56:30') },
      { id: 4, from: 'staff', text: 'وعليكم السلام، تُصرف المكافأة عادة في الأسبوع الأخير من الشهر. سيصلك إشعار فور الإيداع.', at: d('2026-12-12T14:20:00') },
    ],
  },
  {
    id: 5172,
    subject: 'مشكلة في رفع مرفق طلب الدعم',
    category: 'مشكلة تقنية',
    status: 'closed',
    createdAt: d('2026-09-13T12:30:00'),
    rating: undefined,
    messages: [
      { id: 1, from: 'student', text: 'لا أستطيع رفع ملف PDF في طلب الدعم.', at: d('2026-09-13T12:30:00') },
      { id: 2, from: 'staff', text: 'تم حل المشكلة، الحد الأقصى لحجم الملف 5MB. جرّب الآن.', at: d('2026-09-14T09:40:00') },
    ],
  },
]

export const personal: PersonalInfo = {
  nameAr: 'عبدالله محمد الأمين',
  personalEmail: 'abdullah.example@mail.com',
  phone: '05•••••321',
  country: 'مصر',
  bankName: 'بنك تجريبي',
  ibanMasked: 'SA•• •••• •••• •••• •••• 1234',
  passportMasked: 'A••••••89',
  passportIssued: '2023-05-10',
  housingType: 'السكن الجامعي',
  address: 'المدينة الجامعية – الرياض',
  home: [
    { label: 'المدينة', value: 'القاهرة' },
    { label: 'الحي', value: 'مدينة نصر' },
    { label: 'الشارع', value: 'شارع تجريبي' },
    { label: 'جوال في بلد الطالب', value: '+20 •••• ••• 456' },
    { label: 'جوال أحد الأقارب', value: '+20 •••• ••• 789' },
  ],
}
