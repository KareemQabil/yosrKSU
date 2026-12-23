import type { DeptId, Service, ServiceCategory, ServiceSetting } from './types'

export const categories: Record<ServiceCategory, { title: string; hint: string; dept: DeptId; sla: number }> = {
  arrival: { title: 'الوصول والاستقبال', hint: 'استقبال المطار، زميل مرشد، جولة', dept: 'activities', sla: 2 },
  visa: { title: 'التأشيرات والإقامة', hint: 'خروج وعودة، تجديد إقامة، جوازات', dept: 'visa', sla: 3 },
  housing: { title: 'السكن الجامعي', hint: 'صيانة، نقل غرفة، تسكين', dept: 'housing', sla: 3 },
  finance: { title: 'المكافآت والبدلات', hint: 'المكافأة، الآيبان، البدلات', dept: 'finance', sla: 5 },
  academic: { title: 'الدراسة واللغة', hint: 'دعم لغوي، تقوية، إفادات', dept: 'academic', sla: 4 },
  health: { title: 'الصحة والإرشاد', hint: 'ملف طبي، إرشاد نفسي', dept: 'health', sla: 2 },
  support: { title: 'الإعاشة والدعم', hint: 'مبادرة الإطعام، المساعدات، التذاكر', dept: 'support', sla: 7 },
  activities: { title: 'الأنشطة والبرامج', hint: 'دورات علمية، رحلات، السجل المهاري', dept: 'activities', sla: 5 },
  departure: { title: 'التخرج والمغادرة', hint: 'إخلاء طرف، شحن كتب، خروج نهائي', dept: 'academic', sla: 10 },
}

const notes = { key: 'notes', label: 'ملاحظات إضافية', type: 'textarea' as const }

export const services: Service[] = [
  // ── التأشيرات والإقامة
  {
    id: 51,
    name: 'تأشيرة الخروج والعودة',
    category: 'visa',
    eta: 'يوم عمل واحد',
    terms:
      '1- عدم أحقية الطالب المتخرج في الحصول على تأشيرة الخروج والعودة.\n2- أن ألتزم بموعد العودة المحدد من قبل القسم/الكلية في هذا النموذج.\n3- على الطالب أن يعيد الكتب المعارة من المكتبة تجنباً للغرامة المالية على التأخر في التسليم.\n4- على الطالب أن يخلي عهدته المالية من صندوق الطلاب (حال استلامه سلفة مالية من الصندوق).\n5- يجب إرفاق إفادة موافقة الكلية للطالب الذي يريد السفر وقت الدراسة، ويستثنى من يسافر وقت الإجازات الرسمية.',
    fields: [
      { key: 'destination', label: 'بلد السفر', type: 'text', required: true },
      { key: 'leave', label: 'تاريخ المغادرة', type: 'date', required: true },
      { key: 'return', label: 'تاريخ العودة', type: 'date', required: true, hint: 'يجب أن يكون قبل بداية الدراسة' },
      { key: 'college_letter', label: 'إفادة موافقة الكلية (إن كان السفر وقت الدراسة)', type: 'file' },
      notes,
    ],
  },
  {
    id: 78,
    name: 'إلغاء تأشيرة الخروج والعودة',
    category: 'visa',
    eta: 'يوم عمل واحد',
    fields: [{ key: 'reason', label: 'سبب الإلغاء', type: 'textarea', required: true }],
  },
  {
    id: 52,
    name: 'تمديد تأشيرة لمن هم خارج المملكة',
    category: 'visa',
    eta: '1–2 يوم عمل',
    fields: [
      { key: 'new_return', label: 'تاريخ العودة الجديد', type: 'date', required: true },
      { key: 'reason', label: 'سبب التمديد', type: 'textarea', required: true },
    ],
  },
  {
    id: 79,
    name: 'تجديد إقامة',
    category: 'visa',
    eta: '2–3 أيام عمل',
    terms: 'آمل مراجعة قسم الجوازات في الإدارة لإحضار أصل الجواز وأصل الإقامة وصورة شخصية.',
    fields: [notes],
  },
  {
    id: 95,
    name: 'بدل فاقد جواز',
    category: 'visa',
    terms:
      'عند التقديم على الخدمة عليك مراجعة الإدارة وإحضار:\n• صورة الجواز المفقود + أصل الجواز الجديد\n• صورة هوية مقيم\n• صورتين شخصية\n• توقيع النموذج الخاص بالفقدان عند موظف القسم',
    fields: [{ key: 'passport', label: 'صورة الجواز الجديد', type: 'file', required: true }, notes],
  },
  {
    id: 113,
    name: 'إلغاء تأشيرة الاستقدام',
    category: 'visa',
    fields: [{ key: 'visa_no', label: 'رقم التأشيرة', type: 'text', required: true }, notes],
  },

  // ── الإعاشة والدعم
  {
    id: 200,
    name: 'مبادرة إطعام للطلبة المنتظمين – يناير',
    category: 'support',
    paid: true,
    eta: 'فوري',
    terms: 'اشتراك شهري رمزي يُدفع بعد قبول الطلب، ويتيح وجبات يومية في المطاعم المعتمدة طوال الشهر.',
    fields: [{ key: 'meal', label: 'الوجبة المفضلة', type: 'select', options: ['غداء', 'عشاء', 'غداء وعشاء'], required: true }],
  },
  {
    id: 32,
    name: 'دعم الحالات الخاصة',
    category: 'support',
    eta: '5–7 أيام عمل',
    terms:
      'هذه الخدمة تتيح للطالب التقديم على المساعدات الطلابية من غير الخدمات الأخرى المضافة في يُسر، فهي لا تشمل: دعم الحاسب، والفواتير، والديون، ولا دعم المتخرجين، ولا الإيجار.',
    fields: [
      { key: 'type', label: 'نوع الحالة', type: 'select', options: ['علاج', 'ظرف عائلي', 'أخرى'], required: true },
      { key: 'details', label: 'وصف الحالة', type: 'textarea', required: true },
      { key: 'docs', label: 'المستندات الداعمة', type: 'file' },
    ],
  },
  {
    id: 106,
    name: 'القسائم الشرائية للعوائل',
    category: 'support',
    terms:
      'القسائم الشرائية: دعم يقدم للطلبة الدوليين ذوي الأسر الساكنين في السكن الخاص، والسكن الخيري.\nشروط الخدمة:\n1- عقد إيجار إلكتروني ساري المفعول للساكنين بسكن الإيجار.\n2- إفادة من السكن الخيري سارية المفعول.',
    blockedReason: 'هذه الخدمة خاصة بالطلبة الذين يسكنون مع أسرهم خارج السكن الجامعي.',
    fields: [{ key: 'contract', label: 'عقد الإيجار', type: 'file', required: true }],
  },
  {
    id: 210,
    name: 'تذكرة الطيران السنوية',
    category: 'support',
    eta: 'تُصدر عبر الوكيل المعتمد',
    fields: [
      { key: 'city', label: 'مدينة الوصول', type: 'text', required: true },
      { key: 'date', label: 'تاريخ السفر المفضل', type: 'date', required: true },
    ],
  },

  // ── الأنشطة والبرامج
  {
    id: 175,
    name: 'الأيام العلمية الأولى في البناء العقدي',
    category: 'activities',
    terms: 'حضور الدورة والحصول على الشهادة شرط للقبول في السجل المهاري.',
    fields: [notes],
  },
  {
    id: 176,
    name: 'الدورة العلمية الكبرى',
    category: 'activities',
    terms: 'حضور الدورة والحصول على الشهادة متطلب لتسجيلها في السجل المهاري.',
    fields: [notes],
  },
  {
    id: 166,
    name: 'اليوم العلمي العاشر / شرح كتاب الصلاة',
    category: 'activities',
    terms: 'يشمل:\n1- شهادة لمن يحضر\n2- وجبة عشاء\n3- حافلة تنقل الطلاب من الإسكان إلى المسجد ذهاباً وعودة\n4- التحرك من أمام بوابة الإسكان رقم 5',
    fields: [{ key: 'bus', label: 'هل تحتاج الحافلة؟', type: 'select', options: ['نعم', 'لا'], required: true }],
  },
  {
    id: 128,
    name: 'التعريف بالإسلام عبر الحوار',
    category: 'activities',
    terms: '1- من طلاب الدراسات العليا\n2- من التخصصات الشرعية\n3- الجدية والانضباط\n4- البرنامج بالكامل عن بعد',
    blockedReason: 'البرنامج مخصص لطلاب الدراسات العليا في التخصصات الشرعية.',
    fields: [notes],
  },
  {
    id: 220,
    name: 'أداء العمرة',
    category: 'activities',
    eta: 'حسب جدول الرحلات',
    fields: [{ key: 'trip', label: 'الرحلة', type: 'select', options: ['رحلة 9 يناير', 'رحلة 23 يناير'], required: true }],
  },
  {
    id: 124,
    name: 'اعتماد النشاط في السجل المهاري',
    category: 'activities',
    fields: [
      { key: 'activity', label: 'اسم النشاط', type: 'text', required: true },
      { key: 'cert', label: 'الشهادة', type: 'file', required: true },
    ],
  },

  // ── الوصول والاستقبال
  {
    id: 301, name: 'الاستقبال من المطار', category: 'arrival', eta: 'قبل الوصول بيومين',
    fields: [
      { key: 'flight', label: 'رقم الرحلة', type: 'text', required: true },
      { key: 'date', label: 'تاريخ الوصول', type: 'date', required: true },
      notes,
    ],
  },
  {
    id: 302, name: 'طلب زميل مرشد', category: 'arrival', eta: '2–3 أيام عمل',
    terms: 'طالب أقدم منك، من بلدك أو يتحدث لغتك، يرافقك في أسابيعك الأولى ويعرّفك على الجامعة والإدارات.',
    fields: [{ key: 'lang', label: 'اللغة المفضلة', type: 'text', required: true }, notes],
  },

  // ── السكن
  {
    id: 311, name: 'صيانة غرفة', category: 'housing', eta: '1–3 أيام عمل',
    fields: [
      { key: 'type', label: 'نوع العطل', type: 'select', options: ['تكييف', 'كهرباء', 'سباكة', 'أثاث', 'إنترنت', 'أخرى'], required: true },
      { key: 'details', label: 'وصف العطل', type: 'textarea', required: true },
      { key: 'photo', label: 'صورة', type: 'file' },
    ],
  },
  {
    id: 312, name: 'نقل إلى غرفة أخرى', category: 'housing', eta: '5 أيام عمل', sla: 5,
    fields: [{ key: 'reason', label: 'سبب النقل', type: 'textarea', required: true }],
  },

  // ── المكافآت
  {
    id: 321, name: 'مراجعة مكافأة متأخرة أو ناقصة', category: 'finance', eta: '3–5 أيام عمل',
    fields: [{ key: 'month', label: 'عن أي شهر؟', type: 'text', required: true }, notes],
  },
  {
    id: 322, name: 'تحديث الحساب البنكي', category: 'finance', eta: '3 أيام عمل',
    terms: 'أرفق شهادة آيبان رسمية من البنك باسمك. لا تكتب رقم الحساب في الملاحظات.',
    fields: [{ key: 'cert', label: 'شهادة الآيبان من البنك', type: 'file', required: true }],
  },
  {
    id: 323, name: 'بدل تجهيز للطالب المستجد', category: 'finance', eta: 'مع أول مكافأة',
    blockedReason: 'البدل يُصرف مرة واحدة عند الوصول، وسبق صرفه لك.',
    fields: [notes],
  },

  // ── الدراسة واللغة
  {
    id: 331, name: 'دعم في اللغة العربية', category: 'academic', eta: 'أسبوع',
    terms: 'جلسات أسبوعية في مجموعات صغيرة حسب مستواك، تركز على لغة المحاضرات والكتابة الأكاديمية.',
    fields: [{ key: 'level', label: 'مستواك الحالي', type: 'select', options: ['مبتدئ', 'متوسط', 'متقدم'], required: true }, notes],
  },
  {
    id: 332, name: 'تقوية في مقرر', category: 'academic', eta: '3–5 أيام عمل',
    fields: [{ key: 'course', label: 'اسم المقرر', type: 'text', required: true }, notes],
  },
  {
    id: 333, name: 'إفادة طالب أو خطاب تعريف', category: 'academic', eta: 'يوم عمل واحد', sla: 1,
    fields: [
      { key: 'to', label: 'موجّه إلى', type: 'text', required: true },
      { key: 'lang', label: 'لغة الإفادة', type: 'select', options: ['العربية', 'الإنجليزية'], required: true },
    ],
  },

  // ── الصحة والإرشاد
  {
    id: 341, name: 'فتح ملف طبي وفحص أولي', category: 'health', eta: 'يومان',
    terms: 'الفحص الأولي مطلوب قبل بدء إجراءات الإقامة.',
    fields: [notes],
  },
  {
    id: 342, name: 'جلسة إرشاد نفسي أو اجتماعي', category: 'health', eta: 'يوم عمل واحد', sla: 1, confidential: true,
    terms: 'الجلسات سرية. تفاصيل طلبك يراها المرشد المختص فقط، ولا تظهر لأي إدارة أخرى.\nفي الحالات الطارئة لا تنتظر الرد، واتصل بالطوارئ مباشرة.',
    fields: [
      { key: 'way', label: 'طريقة الجلسة', type: 'select', options: ['حضوري', 'عن بعد'], required: true },
      { key: 'details', label: 'ما الذي تود الحديث عنه؟', type: 'textarea' },
    ],
  },

  // ── الأسرة
  {
    id: 351, name: 'استقدام الأسرة', category: 'visa', eta: '5–10 أيام عمل', sla: 10, workflow: ['housing', 'finance', 'visa'],
    terms: 'يمر الطلب على الإسكان للتحقق من السكن المناسب، ثم المالية، ثم الجوازات. ستتابع موافقة كل إدارة من صفحة الطلب.',
    fields: [
      { key: 'members', label: 'أفراد الأسرة وصلة القرابة', type: 'textarea', required: true },
      { key: 'contract', label: 'عقد السكن', type: 'file', required: true },
    ],
  },

  // ── التخرج والمغادرة
  {
    id: 361, name: 'إخلاء طرف', category: 'departure', eta: '5–10 أيام عمل', sla: 10, workflow: ['housing', 'finance', 'academic', 'visa'],
    terms: 'طلب واحد يصل إلى أربع إدارات معاً: الإسكان، والمالية، والشؤون الأكاديمية، والجوازات. لا تحتاج إلى مراجعة كل إدارة بنفسك.',
    fields: [
      { key: 'reason', label: 'سبب المغادرة', type: 'select', options: ['تخرج', 'انسحاب', 'انتقال'], required: true },
      { key: 'date', label: 'تاريخ المغادرة المتوقع', type: 'date', required: true },
    ],
  },
  {
    id: 362, name: 'بدل تخرج وشحن كتب', category: 'departure', dept: 'finance', eta: '10 أيام عمل',
    blockedReason: 'تُفتح الخدمة بعد صدور قرار التخرج.',
    fields: [notes],
  },
  {
    id: 363, name: 'تأشيرة خروج نهائي', category: 'departure', dept: 'visa', eta: '3 أيام عمل', sla: 3,
    blockedReason: 'تُفتح الخدمة بعد اكتمال إخلاء الطرف.',
    fields: [{ key: 'date', label: 'تاريخ السفر', type: 'date', required: true }],
  },
]

/** ما ضبطته الإدارات من لوحة التحكم، تمرره طبقة الـ API عند كل تغيير */
let settings: Record<number, ServiceSetting> = {}
export const applyServiceSettings = (next: Record<number, ServiceSetting>) => {
  settings = next
}
const live = (s: Service): Service => {
  const paused = settings[s.id]?.paused
  return paused ? { ...s, blockedReason: paused, paused: true } : s
}
/** الخدمات كما يراها الطالب الآن، شاملة الموقوف مؤقتًا */
export const liveServices = () => services.map(live)
export const serviceById = (id: number) => {
  const s = services.find((x) => x.id === id)
  return s && live(s)
}

export const deptOfService = (id: number): DeptId => {
  const s = serviceById(id)
  return s ? (s.dept ?? categories[s.category].dept) : 'support'
}
export const slaOf = (id: number) => {
  const s = serviceById(id)
  return settings[id]?.sla ?? defaultSla(s)
}
export const defaultSla = (s?: Service) => {
  return s ? (s.sla ?? categories[s.category].sla) : 5
}
