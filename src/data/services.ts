import type { Service, ServiceCategory } from './types'

export const categories: Record<ServiceCategory, { title: string; hint: string }> = {
  visa: { title: 'التأشيرات والإقامة', hint: 'خروج وعودة، تجديد إقامة، جوازات' },
  support: { title: 'الإعاشة والدعم', hint: 'مبادرة الإطعام، المساعدات، التذاكر' },
  activities: { title: 'الأنشطة والبرامج', hint: 'دورات علمية، رحلات، السجل المهاري' },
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
]

export const serviceById = (id: number) => services.find((s) => s.id === id)
