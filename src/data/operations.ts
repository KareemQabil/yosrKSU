/** ⚠️ بيانات وهمية بالكامل: أسماء وأرقام ومبالغ للعرض فقط. */
import { at } from './community'
import { defaultAccess } from './departments'
import { personal, student as me } from './mock'
import type { GuideEntry, JourneyStage, Operations, Payment, StudentDocument, StudentRecord, StudentRef, StudentRequest } from './types'

export const students: StudentRecord[] = [
  { id: '445000201', name: 'إبراهيم سيسيه', country: 'السنغال', college: 'الهندسة', iqamaExpires: at(12) },
  { id: '445000202', name: 'فارس دياللو', country: 'غينيا', college: 'العلوم', iqamaExpires: at(210) },
  { id: '444000118', name: 'أحمد رحماني', country: 'أفغانستان', college: 'الآداب', iqamaExpires: at(38) },
  { id: '443000077', name: 'محمد يلماز', country: 'تركيا', college: 'علوم الحاسب', iqamaExpires: at(300) },
  { id: '442000054', name: 'سيف الإسلام خان', country: 'بنغلاديش', college: 'إدارة الأعمال', iqamaExpires: at(55) },
  { id: '446000310', name: 'عمر حسنوف', country: 'أوزبكستان', college: 'السنة المشتركة', iqamaExpires: at(-3) },
  { id: '446000322', name: 'يوسف ويجايا', country: 'إندونيسيا', college: 'السنة المشتركة', iqamaExpires: at(340) },
]
const who = (i: number): StudentRef => {
  const { id, name, country, college } = students[i]
  return { id, name, country, college }
}

const req = (id: number, serviceId: number, serviceName: string, days: number, s: number, more: Partial<StudentRequest> = {}): StudentRequest => ({
  id, serviceId, serviceName, status: 'submitted', createdAt: at(-days), student: who(s),
  events: [{ at: at(-days), title: 'تم إرسال الطلب', by: 'student' }],
  ...more,
})
const closed = (days: number, took: number, rating?: number): Partial<StudentRequest> => ({
  status: 'approved', updatedAt: at(-days + took), rating,
  events: [
    { at: at(-days), title: 'تم إرسال الطلب', by: 'student' },
    { at: at(-days + took), title: 'تم اعتماد الطلب', by: 'staff' },
  ],
})

export const operations: Operations = {
  queue: [
    req(150001, 79, 'تجديد إقامة', 5, 0, { assignees: { visa: 'visa-1' }, answers: { notes: 'سفري بعد أسبوعين' }, internalNotes: [{ at: at(-2), dept: 'visa', text: 'الإقامة تنتهي خلال أيام، أولوية.' }] }),
    req(150002, 51, 'تأشيرة الخروج والعودة', 1, 3, { answers: { destination: 'تركيا', leave: '2027-01-08', return: '2027-01-22' } }),
    req(150003, 311, 'صيانة غرفة', 6, 1, { assignees: { housing: 'housing-2' }, answers: { type: 'تكييف', details: 'المكيف لا يعمل منذ يومين.' } }),
    req(150004, 311, 'صيانة غرفة', 1, 6, { answers: { type: 'إنترنت', details: 'لا توجد شبكة في الدور الثالث.' } }),
    req(150005, 321, 'مراجعة مكافأة متأخرة أو ناقصة', 2, 2, { answers: { month: 'نوفمبر' } }),
    req(150006, 333, 'إفادة طالب أو خطاب تعريف', 0, 4, { answers: { to: 'السفارة', lang: 'الإنجليزية' } }),
    req(150007, 342, 'جلسة إرشاد نفسي أو اجتماعي', 1, 5, { answers: { way: 'حضوري', details: 'أشعر بضغط مع بداية الدراسة.' } }),
    req(150008, 361, 'إخلاء طرف', 4, 4, {
      status: 'in_review', answers: { reason: 'تخرج', date: '2027-01-20' },
      steps: [
        { dept: 'housing', status: 'done', at: at(-2) },
        { dept: 'finance', status: 'pending' },
        { dept: 'academic', status: 'done', at: at(-1) },
        { dept: 'visa', status: 'pending' },
      ],
    }),
    req(150009, 302, 'طلب زميل مرشد', 3, 5, { answers: { lang: 'الروسية' } }),
    req(150010, 32, 'دعم الحالات الخاصة', 9, 2, { answers: { type: 'علاج', details: 'تكاليف نظارة طبية.' } }),
    req(149001, 79, 'تجديد إقامة', 20, 1, closed(20, 2, 5)),
    req(149002, 311, 'صيانة غرفة', 18, 3, closed(18, 5, 3)),
    req(149003, 321, 'مراجعة مكافأة متأخرة أو ناقصة', 25, 6, closed(25, 4, 4)),
    req(149004, 333, 'إفادة طالب أو خطاب تعريف', 11, 0, closed(11, 1, 5)),
    req(149005, 341, 'فتح ملف طبي وفحص أولي', 30, 5, closed(30, 2, 5)),
    req(149006, 332, 'تقوية في مقرر', 16, 2, closed(16, 3, 4)),
  ],
  careQueue: [
    { id: 5401, subject: 'السكن الجامعي', category: 'السكن الجامعي', status: 'waiting', createdAt: at(-1, 9), student: who(6), messages: [{ id: 1, from: 'student', text: 'متى يُفتح التسجيل على السكن للفصل القادم؟', at: at(-1, 9) }] },
    { id: 5402, subject: 'التأشيرات والإقامة', category: 'التأشيرات والإقامة', status: 'waiting', createdAt: at(-1, 13), student: who(5), messages: [{ id: 1, from: 'student', text: 'انتهت إقامتي قبل أيام، هل أتحمل غرامة؟', at: at(-1, 13) }] },
    { id: 5403, subject: 'الدراسة واللغة', category: 'الدراسة واللغة', status: 'active', createdAt: at(-3, 11), student: who(0), messages: [{ id: 1, from: 'student', text: 'هل توجد دروس عربية مسائية؟', at: at(-3, 11) }, { id: 2, from: 'staff', text: 'نعم، كل اثنين وأربعاء بعد العصر.', at: at(-2, 9) }] },
  ],
  appointments: [
    { id: 701, dept: 'visa', at: at(1, 9), topic: 'تسليم أصل الجواز', status: 'booked', student: who(0) },
    { id: 702, dept: 'visa', at: at(1, 10), topic: 'بصمة الإقامة', status: 'booked', student: who(5) },
    { id: 703, dept: 'academic', at: at(2, 11), topic: 'مراجعة الخطة الدراسية', status: 'booked', student: who(2) },
    { id: 704, dept: 'health', at: at(2, 9), topic: 'فحص أولي', status: 'booked', student: who(6) },
  ],
  journeyDone: ['flight', 'docs', 'medical', 'iqama', 'bank'],
  access: defaultAccess,
  serviceSettings: {},
  templates: [
    { id: 1, dept: 'visa', title: 'إفادة الكلية ناقصة', text: 'أهلًا {الاسم}، أرفق إفادة موافقة الكلية على السفر ثم أعد إرسال الطلب.' },
    { id: 2, dept: 'visa', title: 'موعد البصمة', text: 'أهلًا {الاسم}، احجز موعدًا للبصمة من صفحة «مواعيدي» وأحضر أصل الجواز.' },
    { id: 3, dept: 'housing', title: 'زيارة الفني', text: 'أهلًا {الاسم}، سيزورك الفني خلال يومي عمل بين التاسعة والواحدة. يكفي وجود أحد زملائك في الغرفة.' },
    { id: 4, dept: 'housing', title: 'تسليم الغرفة', text: 'أهلًا {الاسم}، سلّم مفتاح الغرفة لمشرف الدور ليكتمل إخلاء طرفك من السكن.' },
    { id: 5, dept: 'finance', title: 'شهادة الآيبان', text: 'أهلًا {الاسم}، أرفق شهادة آيبان حديثة باسمك من البنك.' },
    { id: 6, dept: 'academic', title: 'استلام الإفادة', text: 'أهلًا {الاسم}، إفادتك جاهزة للاستلام من مكتب الشؤون الأكاديمية.' },
    { id: 7, dept: 'health', title: 'تأكيد الموعد', text: 'أهلًا {الاسم}، حددنا لك جلسة. إن لم يناسبك الوقت فاختر غيره من صفحة «مواعيدي».' },
    { id: 8, dept: 'support', title: 'مستندات الحالة', text: 'أهلًا {الاسم}، أرفق ما يثبت الحالة، مثل فاتورة أو تقرير، لنتمكن من دراستها.' },
  ],
  audit: [
    { id: 1, at: at(-2, 9), dept: 'housing', text: 'أنهت خطوتها في الطلب 150008' },
    { id: 2, at: at(-1, 12), dept: 'academic', text: 'أنهت خطوتها في الطلب 150008' },
  ],
}

export const documents: StudentDocument[] = [
  { id: 'iqama', name: 'الإقامة', numberMasked: '2•••••••41', expires: at(52), dept: 'visa', serviceId: 79, hint: 'ابدأ التجديد قبل الانتهاء بشهرين.' },
  { id: 'insurance', name: 'بطاقة العلاج', numberMasked: 'H•••••12', expires: at(118), dept: 'health', serviceId: 341, hint: 'أحضرها عند زيارة المستشفى الجامعي.' },
  { id: 'passport', name: 'جواز السفر', numberMasked: 'A••••••89', expires: at(430), dept: 'visa', hint: 'يُجدد في سفارة بلدك، ثم أبلغ الجوازات بالرقم الجديد.' },
  { id: 'card', name: 'البطاقة الجامعية', numberMasked: '445•••123', expires: at(610), dept: 'academic', hint: 'مطلوبة لدخول المكتبة والسكن.' },
]

export const payments: Payment[] = [
  { id: 1, label: 'المكافأة الشهرية', amount: 1000, at: at(5), status: 'scheduled' },
  { id: 2, label: 'المكافأة الشهرية', amount: 1000, at: at(-25), status: 'paid' },
  { id: 3, label: 'المكافأة الشهرية', amount: 1000, at: at(-56), status: 'paid' },
  { id: 4, label: 'بدل كتب', amount: 300, at: at(-60), status: 'held', note: 'بانتظار تحديث شهادة الآيبان.' },
  { id: 5, label: 'المكافأة الشهرية', amount: 1000, at: at(-86), status: 'paid' },
]

/** سجل الطلاب كما تراه الإدارات: يشمل طالب العرض نفسه */
export const directory: StudentRecord[] = [
  { id: me.id, name: me.name, country: personal.country, college: me.college, iqamaExpires: documents[0].expires },
  ...students,
]

export const journey: JourneyStage[] = [
  {
    id: 'before', title: { ar: 'قبل الوصول', en: 'Before you arrive' },
    tasks: [
      { id: 'flight', dept: 'activities', serviceId: 301, text: { ar: 'أرسل موعد رحلتك لنستقبلك في المطار', en: 'Send your flight details for airport pickup' } },
      { id: 'docs', dept: 'visa', text: { ar: 'جهّز أصل الجواز والشهادات المصدّقة', en: 'Prepare your passport and certified transcripts' } },
    ],
  },
  {
    id: 'first', title: { ar: 'أسابيعك الأولى', en: 'Your first weeks' },
    tasks: [
      { id: 'medical', dept: 'health', serviceId: 341, text: { ar: 'افتح ملفك الطبي وأجرِ الفحص الأولي', en: 'Open your medical file and take the initial check-up' } },
      { id: 'iqama', dept: 'visa', serviceId: 79, text: { ar: 'استكمل إجراءات الإقامة', en: 'Complete your residence permit (iqama)' } },
      { id: 'bank', dept: 'finance', serviceId: 322, text: { ar: 'افتح حسابًا بنكيًا وسلّم شهادة الآيبان', en: 'Open a bank account and submit your IBAN certificate' } },
      { id: 'buddy', dept: 'activities', serviceId: 302, text: { ar: 'تعرّف على زميلك المرشد', en: 'Meet your student buddy' } },
    ],
  },
  {
    id: 'study', title: { ar: 'أثناء الدراسة', en: 'During your studies' },
    tasks: [
      { id: 'arabic', dept: 'academic', serviceId: 331, text: { ar: 'انضم إلى مجموعة دعم اللغة العربية', en: 'Join an Arabic language support group' } },
      { id: 'activity', dept: 'activities', text: { ar: 'شارك في نشاط واحد على الأقل كل فصل', en: 'Join at least one activity each semester' } },
      { id: 'renew', dept: 'visa', serviceId: 79, text: { ar: 'جدّد إقامتك قبل انتهائها بشهرين', en: 'Renew your iqama two months before it expires' } },
    ],
  },
  {
    id: 'leave', title: { ar: 'التخرج والمغادرة', en: 'Graduation and departure' },
    tasks: [
      { id: 'clearance', dept: 'academic', serviceId: 361, text: { ar: 'قدّم إخلاء الطرف مرة واحدة لكل الإدارات', en: 'Submit one clearance request for all departments' } },
      { id: 'books', dept: 'finance', serviceId: 362, text: { ar: 'اطلب بدل التخرج وشحن الكتب', en: 'Request your graduation and book-shipping allowance' } },
      { id: 'exit', dept: 'visa', serviceId: 363, text: { ar: 'أصدر تأشيرة الخروج النهائي', en: 'Get your final exit visa' } },
    ],
  },
]

export const guide: GuideEntry[] = [
  { id: 'exit', dept: 'visa', serviceId: 51, q: { ar: 'أريد السفر إلى بلدي، ماذا أفعل؟', en: 'I want to travel home. What do I need?' }, a: { ar: 'قدّم طلب تأشيرة الخروج والعودة قبل السفر بأسبوع. إن كان السفر وقت الدراسة فأرفق موافقة الكلية.', en: 'Request an exit and re-entry visa a week before you travel. If classes are running, attach your college’s approval.' } },
  { id: 'iqama', dept: 'visa', serviceId: 79, q: { ar: 'متى أجدد الإقامة؟', en: 'When should I renew my iqama?' }, a: { ar: 'ابدأ قبل انتهائها بشهرين. تاريخ الانتهاء يظهر في صفحة «وثائقي».', en: 'Start two months before it expires. The expiry date is on the Documents page.' } },
  { id: 'stipend', dept: 'finance', serviceId: 321, q: { ar: 'لم تصلني المكافأة', en: 'I have not received my stipend' }, a: { ar: 'راجع صفحة «مكافآتي» أولًا. إن كانت الحالة «موقوفة» فالسبب مكتوب بجانبها، وإلا فقدّم طلب مراجعة.', en: 'Check the Stipend page first. If a payment is on hold, the reason is shown next to it. Otherwise, send a review request.' } },
  { id: 'room', dept: 'housing', serviceId: 311, q: { ar: 'عندي عطل في الغرفة', en: 'Something is broken in my room' }, a: { ar: 'قدّم طلب صيانة مع صورة للعطل إن أمكن.', en: 'Send a maintenance request, with a photo if you can.' } },
  { id: 'arabic', dept: 'academic', serviceId: 331, q: { ar: 'أجد صعوبة في فهم المحاضرات بالعربية', en: 'I struggle to follow lectures in Arabic' }, a: { ar: 'هذا أكثر ما يواجهه الطلاب الجدد. سجّل في مجموعات دعم اللغة، أو اطلب تقوية في مقرر محدد.', en: 'This is common for new students. Join a language support group or ask for tutoring in a specific course.' } },
  { id: 'lonely', dept: 'health', serviceId: 342, q: { ar: 'أشعر بالضغط أو الوحدة', en: 'I feel stressed or lonely' }, a: { ar: 'يمكنك حجز جلسة إرشاد سرية، ولا تظهر تفاصيلها لأي إدارة أخرى. ويمكنك أيضًا طلب زميل مرشد.', en: 'You can book a confidential counselling session. No other department sees the details. You can also ask for a student buddy.' } },
  { id: 'family', dept: 'visa', serviceId: 351, q: { ar: 'هل أستطيع استقدام أسرتي؟', en: 'Can I bring my family?' }, a: { ar: 'قدّم طلبًا واحدًا مع عقد سكن مناسب، وسيمر على الإسكان والمالية والجوازات.', en: 'Send one request with a suitable housing contract. It goes through Housing, Finance and Visas.' } },
  { id: 'leave', dept: 'academic', serviceId: 361, q: { ar: 'سأتخرج، من أين أبدأ؟', en: 'I am graduating. Where do I start?' }, a: { ar: 'ابدأ بإخلاء الطرف. طلب واحد يصل إلى كل الإدارات وتتابع موافقاتها من صفحة الطلب.', en: 'Start with clearance. One request reaches every department, and you can follow each approval on the request page.' } },
]
