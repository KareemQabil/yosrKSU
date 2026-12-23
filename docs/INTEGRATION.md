# دليل الدمج مع منصة يُسر الحالية (لقسم تقنية المعلومات)

## الوضع الحالي (حسب ما يظهر من واجهة المنصة)

- المنصة مبنية على **ASP.NET Core MVC** (صفحات Razor تُولَّد من السيرفر، `__RequestVerificationToken`، مسارات `/Identity/Account/...`).
- واجهة Bootstrap 4 (قالب Apex) مع jQuery و DataTables.
- كل البيانات تُرسم داخل الـ HTML، ولا توجد طبقة API عامة للواجهة.

النموذج الجديد واجهة مستقلة (SPA) تتعامل مع البيانات عبر طبقة واحدة: `src/api/index.ts`.
**كل ما يلزم للدمج هو توفير JSON endpoints** بنفس الأشكال المعرّفة في `src/data/types.ts`.

## ثلاث طرق للدمج (من الأسهل للأشمل)

### 1) إعادة تنسيق الصفحات الحالية (أقل جهد)
نقل الألوان والخط ونمط الكبسولات والـ Bottom Sheets إلى ملفات CSS/Razor الحالية.
- ✅ لا تغيير في الباك إند.
- ❌ تحسين شكلي فقط؛ تبقى الجداول الطويلة والنوافذ المنبثقة.

### 2) واجهة جديدة على نفس السيرفر + API داخلي (المقترح)
- إضافة Controllers من نوع `[ApiController]` تحت `/api/v1/...` تعيد JSON، وتستخدم نفس الـ Services والـ DbContext الحالية.
- رفع ملفات `dist/` الناتجة من `npm run build` كملفات ثابتة على نفس الدومين (مثلاً `yosr.ksu.edu.sa/m/` أو كبديل للواجهة).
- نفس الدومين ⇒ نفس الكوكي (ASP.NET Identity) ⇒ **لا حاجة لتغيير نظام الدخول**، ولا مشاكل CORS.
- حماية CSRF: إرسال الـ antiforgery token في header `RequestVerificationToken` (المنصة تستخدم هذا الأسلوب أصلاً في `/Notifications/MarkGeneralAsRead`).

### 3) تطبيق جوال (لاحقاً)
نفس الـ API في (2) + تطبيق React Native/Expo يعيد استخدام `src/api` و `src/data/types.ts`، مع دخول عبر OAuth/OIDC من SSO الجامعة.

## الـ Endpoints المطلوبة

| الدالة في `src/api` | Method & Path | يعيد |
| --- | --- | --- |
| `me()` | `GET /api/v1/me` | `Student` |
| `personal()` | `GET /api/v1/me/personal` | `PersonalInfo` (الحقول الحساسة مُقنّعة من السيرفر) |
| `requests()` | `GET /api/v1/requests` | `StudentRequest[]` مع `events` (مراحل الطلب وملاحظات الموظف) |
| `createRequest()` | `POST /api/v1/requests` `{ serviceId, answers }` + مرفقات `multipart/form-data` | `StudentRequest` |
| `resubmit()` | `PUT /api/v1/requests/{id}` `{ answers }` | `StudentRequest` بنفس الرقم، ويُقبل فقط والحالة `returned` |
| `withdraw()` | `POST /api/v1/requests/{id}/withdraw` | `204`، ويُرفض بعد صدور القرار |
| `rateRequest()` | `POST /api/v1/requests/{id}/rating` `{ stars }` | `204` |
| — | `GET /api/v1/services` | `Service[]` (مع `terms` و `blockedReason` المحسوبة لكل طالب) |
| `notifications()` | `GET /api/v1/notifications` | `AppNotification[]` |
| `markRead()` | `POST /api/v1/notifications/read` `{ kind }` | `204` |
| `tickets()` | `GET /api/v1/care/tickets` | `CareTicket[]` |
| `createTicket()` | `POST /api/v1/care/tickets` | `CareTicket` |
| `sendMessage()` | `POST /api/v1/care/tickets/{id}/messages` `{ text }` | `CareTicket` |
| `rateTicket()` | `POST /api/v1/care/tickets/{id}/rating` `{ stars }` | `204` |

### المجتمع (للطالب)

| الدالة | Method & Path | ملاحظة |
| --- | --- | --- |
| `community()` | `GET /api/v1/community` | `Community`: يعيد المنشور وغير المخفي فقط |
| `toggleJoin()` | `POST /api/v1/activities/{id}/registration` | السيرفر يتحقق من المقاعد |
| `dismissAlert()` | `POST /api/v1/alerts/{id}/dismiss` | لكل طالب على حدة |
| `createTopic()` / `deleteTopic()` | `POST /api/v1/forum/topics` · `DELETE .../{id}` | الحذف لصاحب الموضوع أو المشرف |
| `reply()` | `POST /api/v1/forum/topics/{id}/replies` | يُرفض إن كان الموضوع مغلقاً |
| `acceptAnswer()` | `PUT /api/v1/forum/topics/{id}/answer` | لصاحب الموضوع فقط |
| `createMeetup()` / `toggleMeetup()` / `cancelMeetup()` / `reportMeetup()` | `POST /api/v1/meetups` · `POST .../{id}/going` · `DELETE .../{id}` · `POST .../{id}/report` | الإلغاء للمنظم أو المشرف مع إشعار المنضمين، والسيرفر يمنع تجاوز العدد |
| `answerWeekly()` / `toggleHelpful()` | `POST /api/v1/weekly/{id}/answers` · `POST .../answers/{answerId}/helpful` | إجابة واحدة لكل طالب |
| `createWeekly()` / `hideWeeklyAnswer()` / `addTip()` / `removeTip()` | `POST /api/v1/admin/weekly` · `PATCH .../answers/{id}` · `POST/DELETE /api/v1/admin/guide/tips` | للمشرف. إضافة إجابة طالب للدليل تتطلب موافقته على ظهور اسمه |
| `toggleLike()` / `report()` | `POST .../topics/{id}/like` · `POST /api/v1/forum/reports` | |
| `createIdea()` / `toggleVote()` | `POST /api/v1/ideas` · `POST .../{id}/vote` | صوت واحد لكل طالب |
| `votePoll()` | `POST /api/v1/polls/{id}/vote` | صوت واحد لكل طالب |

### لوحة التحكم

كل المسارات تحت `/api/v1/admin/...` وموثّقة بجانب كل دالة في `src/api/index.ts`.
### خدمات الطالب الشخصية

| المصدر الحالي | Method & Path | ملاحظة |
| --- | --- | --- |
| `documents` | `GET /api/v1/me/documents` | الأرقام مُقنّعة من السيرفر |
| `payments` | `GET /api/v1/me/payments` | مع سبب الإيقاف إن وجد |
| `toggleJourney()` | `PUT /api/v1/me/journey/{taskId}` | يمكن للسيرفر إتمام الخطوة تلقائياً عند اعتماد الخدمة |
| `book()` / `cancelBooking()` | `POST /api/v1/appointments` · `DELETE .../{id}` | السيرفر يمنع حجز الوقت نفسه مرتين |
| `reopenSteps()` | `POST /api/v1/requests/{id}/reopen` | يعيد الخطوة الموقوفة إلى الإدارة |

### الأدوار والصلاحيات

| الدالة | Method & Path | من يملكها |
| --- | --- | --- |
| `setRequestStatus()` | `POST /api/v1/admin/requests/{id}/status` | الإدارة المستلمة أو المدير العام |
| `decideStep()` | `POST /api/v1/admin/requests/{id}/steps/{dept}` | الإدارة صاحبة الخطوة فقط |
| `transferRequest()` / `transferTicket()` | `POST .../{id}/transfer` | الإدارة المستلمة، ولا يُسمح به للطلبات السرية |
| `addInternalNote()` | `POST /api/v1/admin/requests/{id}/notes` | الإدارات المشاركة في الطلب |
| `setAppointment()` | `PATCH /api/v1/admin/appointments/{id}` | إدارة الموعد |
| `assign()` | `PUT /api/v1/admin/requests/assignee` `{ ids, dept, staffId }` | الإدارة لطلباتها، أو المدير العام |
| `setService()` | `PUT /api/v1/admin/services/{id}` `{ paused, sla }` | إدارة الخدمة أو المدير العام. السيرفر يرفض الطلبات الجديدة على خدمة موقوفة |
| `saveTemplate()` / `deleteTemplate()` | `POST/PUT/DELETE /api/v1/admin/templates` | الإدارة لردودها |
| `sendAlert()` مع `audience` | `POST /api/v1/admin/alerts` `{ text, level, audience }` | السيرفر يحدد المستلمين ولا يعيد التنبيه لغيرهم |
| ملف الطالب | `GET /api/v1/admin/students/{id}` | يعيد ما يخص إدارة السائل فقط. لا يذكر وجود طلب سري لغير إدارته، ولا حتى للمدير العام |
| `setAccess()` | `PUT /api/v1/admin/access/{dept}` | المدير العام |

**ما يجب أن يفرضه السيرفر** (إخفاء العناصر في الواجهة ليس حماية):

- إدارة الموظف وصلاحياته تأتي من الجلسة، لا من طلب الواجهة.
- كل استعلام يُرشّح حسب الإدارة، ولا يُرسل للمتصفح ما لا يحق للموظف رؤيته. النموذج الحالي يحمّل كل البيانات ثم يرشّحها للعرض.
- `internalNotes` لا تُعاد أبداً في مسارات الطالب.
- الخدمات ذات `confidential: true` يُحذف منها اسم الطالب و `answers` لكل من هو خارج إدارتها، بما في ذلك المدير العام.
- سجل الإجراءات يكتبه السيرفر، ولا يوجد مسار لتعديله أو حذفه.

ملاحظات:
- **شروط الخدمات** موجودة حالياً في `serviceNotesById` داخل الصفحة، و**أسباب الحجب** في `blockedServiceReasons` — يكفي إرجاعها ضمن `GET /services`.
- **حالات الطلب** المقترحة: `submitted`, `in_review`, `awaiting_payment`, `approved`, `rejected`, `returned` (تقابل: تم الإرسال، قيد الدراسة، بانتظار دفع الاشتراك، تم الاعتماد، تم الرفض، الطلب مسترجع).
- **ملاحظات الموظف** («احذف هذا الطلب وقدّم…»، «الرقم الجامعي على الإيصال غير مطابق…») تُرسل حالياً كإشعارات منفصلة؛ الأفضل حفظها كـ `events[].note` على الطلب نفسه لتظهر في مكانها.

## مثال Controller (ASP.NET Core)

```csharp
[ApiController]
[Route("api/v1/requests")]
[Authorize(Roles = "Student")]
public class StudentRequestsApiController : ControllerBase
{
    private readonly IStudentRequestService _svc;
    public StudentRequestsApiController(IStudentRequestService svc) => _svc = svc;

    [HttpGet]
    public async Task<IEnumerable<StudentRequestDto>> Get()
        => await _svc.GetForStudentAsync(User.GetStudentId());

    [HttpPost, ValidateAntiForgeryToken]
    public async Task<StudentRequestDto> Create([FromForm] CreateRequestDto dto)
        => await _svc.CreateAsync(User.GetStudentId(), dto);
}
```

## تفعيل الربط في الواجهة

استبدل كل دالة في `src/api/index.ts` بـ `fetch`، مثال:

```ts
// طلبات POST ترسل الـ antiforgery token في header `RequestVerificationToken`
// (يمكن للسيرفر تمريره عبر <meta> في index.html أو كوكي مخصص)
async requests() {
  const r = await fetch('/api/v1/requests', { credentials: 'include' })
  if (!r.ok) throw new Error('failed')
  return r.json()
}
```

ثم احذف `src/data/mock.ts` وشاشة الدخول التجريبي (يتولى السيرفر إعادة التوجيه لصفحة الدخول).

## الخصوصية والأمان

- لا تُعاد أرقام الإقامة/الجواز/الآيبان كاملة للواجهة؛ تُقنّع من السيرفر.
- كل endpoint يتحقق أن الطالب لا يرى إلا بياناته (`User.GetStudentId()`).
- المرفقات: التحقق من النوع والحجم في السيرفر (5MB، صور/PDF).
