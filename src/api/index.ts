/**
 * API adapter — نقطة الربط الوحيدة مع الباك إند.
 *
 * حالياً: يعمل على بيانات وهمية محفوظة في localStorage (للعرض فقط).
 * عند الربط مع منصة يُسر الحالية: استبدل كل دالة باستدعاء fetch للـ endpoint
 * المقابل (موثّق بجانب كل دالة وفي docs/INTEGRATION.md). الواجهة لا تحتاج أي تعديل.
 */
import * as mock from '../data/mock'
import { community as seed } from '../data/community'
import { depts, staffName, type OfficeId } from '../data/departments'
import { operations } from '../data/operations'
import { applyServiceSettings, serviceById } from '../data/services'
import { inAudience } from '../lib/access'
import { isOpen, statusMeta } from '../lib/format'
import type { Alert, AppNotification, AuditEntry, CareTicket, Community, DeptId, Idea, IdeaStatus, Meetup, PersonalInfo, Perm, Post, Reply, ReplyTemplate, RequestStatus, ServiceSetting, Student, StudentRequest, Topic } from '../data/types'

const KEY = 'yosr-demo-v1'
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms))

interface DB extends Community {
  requests: StudentRequest[]
  notifications: AppNotification[]
  tickets: CareTicket[]
}

function load(): DB {
  const defaults: DB = structuredClone({ requests: mock.requests, notifications: mock.notifications, tickets: mock.tickets, ...seed, ...operations })
  try {
    const raw = localStorage.getItem(KEY)
    // الدمج مع القيم الافتراضية يحافظ على بيانات النسخ الأقدم التي لا تحوي أقسام المجتمع
    if (raw) {
      const saved = JSON.parse(raw) as Partial<DB>
      // ترقية لمرة واحدة: مواضيع العرض الجديدة تُضاف إلى ما كتبه المستخدم
      if (saved.topics && !saved.weekly) saved.topics = [...saved.topics, ...defaults.topics.filter((t) => !saved.topics!.some((x) => x.id === t.id))]
      return { ...defaults, ...saved }
    }
  } catch {
    /* ignore */
  }
  return defaults
}
function save(db: DB) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* ignore */
  }
}
let db = load()
applyServiceSettings(db.serviceSettings)

const ME = 'أنت'
const STAFF = 'إدارة يُسر'
const now = () => new Date().toISOString()
const newId = () => Date.now()

function set(patch: Partial<DB>) {
  db = { ...db, ...patch }
  if (patch.serviceSettings) applyServiceSettings(db.serviceSettings)
  save(db)
}
/** يعدّل عنصراً واحداً داخل قائمة بالـ id */
const edit = <T extends { id: number }>(list: T[], id: number, fn: (x: T) => T) => list.map((x) => (x.id === id ? fn(x) : x))

function notify(n: Pick<AppNotification, 'kind' | 'text' | 'link'>) {
  const id = Math.max(newId(), ...db.notifications.map((x) => x.id + 1))
  set({ notifications: [{ ...n, id, at: now(), read: false }, ...db.notifications] })
}

/** الإدارة التي تنفّذ الإجراء. في النسخة الفعلية يحددها السيرفر من الجلسة، لا الواجهة */
let actor: DeptId | null = null

/** سجل الإجراءات: من فعل ماذا ومتى */
function audit(text: string) {
  if (!actor) return
  const entry: AuditEntry = { id: Math.max(newId(), (db.audit[0]?.id ?? 0) + 1), at: now(), dept: actor, text }
  set({ audit: [entry, ...db.audit].slice(0, 200) })
}

/** يعدّل طلباً أينما كان، ويعيد true إن كان للطالب الحالي */
function editRequest(id: number, fn: (r: StudentRequest) => StudentRequest) {
  const mine = db.requests.some((r) => r.id === id)
  set(mine ? { requests: edit(db.requests, id, fn) } : { queue: edit(db.queue, id, fn) })
  return mine
}
function editTicket(id: number, fn: (t: CareTicket) => CareTicket) {
  const mine = db.tickets.some((t) => t.id === id)
  set(mine ? { tickets: edit(db.tickets, id, fn) } : { careQueue: edit(db.careQueue, id, fn) })
  return mine
}

/** يُستدعى عند تغيّر البيانات من تبويب آخر (لوحة التحكم مثلاً) */
export function onExternalChange(cb: () => void) {
  const on = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return
    db = load()
    applyServiceSettings(db.serviceSettings)
    cb()
  }
  window.addEventListener('storage', on)
  return () => window.removeEventListener('storage', on)
}

export const api = {
  setActor(dept: DeptId | null) {
    actor = dept
  },
  /** GET /api/v1/me */
  async me(): Promise<Student> {
    await wait()
    return mock.student
  },
  /** GET /api/v1/me/personal */
  async personal(): Promise<PersonalInfo> {
    await wait()
    return mock.personal
  },
  /** GET /api/v1/requests */
  async requests(): Promise<StudentRequest[]> {
    await wait()
    return db.requests
  },
  /** POST /api/v1/requests  { serviceId, answers } */
  async createRequest(serviceId: number, serviceName: string, answers: Record<string, string>): Promise<StudentRequest> {
    await wait(600)
    const now = new Date().toISOString()
    const req: StudentRequest = {
      id: Math.max(...db.requests.map((r) => r.id), 140000) + 1,
      serviceId,
      serviceName,
      status: 'submitted',
      createdAt: now,
      events: [{ at: now, title: 'تم إرسال الطلب', by: 'student' }],
      answers,
      steps: serviceById(serviceId)?.workflow?.map((dept) => ({ dept, status: 'pending' as const })),
    }
    db = {
      ...db,
      requests: [req, ...db.requests],
      notifications: [
        { id: Date.now(), kind: 'general', text: `تم استلام طلبك رقم ${req.id} (${serviceName})`, at: now, read: false, link: `/requests?open=${req.id}` },
        ...db.notifications,
      ],
    }
    save(db)
    return req
  },
  /** POST /api/v1/requests/:id/rating  { stars } */
  async rateRequest(id: number, stars: number) {
    await wait(200)
    db = { ...db, requests: db.requests.map((r) => (r.id === id ? { ...r, rating: stars } : r)) }
    save(db)
  },
  /** GET /api/v1/notifications */
  async notifications(): Promise<AppNotification[]> {
    await wait()
    return db.notifications
  },
  /** POST /api/v1/notifications/read  { kind } */
  async markRead(kind?: AppNotification['kind']) {
    db = { ...db, notifications: db.notifications.map((n) => (!kind || n.kind === kind ? { ...n, read: true } : n)) }
    save(db)
  },
  /** GET /api/v1/care/tickets */
  async tickets(): Promise<CareTicket[]> {
    await wait()
    return db.tickets
  },
  /** POST /api/v1/care/tickets/:id/messages  { text } */
  async sendMessage(ticketId: number, text: string): Promise<CareTicket> {
    const now = new Date().toISOString()
    db = {
      ...db,
      tickets: db.tickets.map((t) =>
        t.id === ticketId ? { ...t, messages: [...t.messages, { id: Date.now(), from: 'student', text, at: now }] } : t,
      ),
    }
    save(db)
    return db.tickets.find((t) => t.id === ticketId)!
  },
  /** POST /api/v1/care/tickets  { subject, category, text } */
  async createTicket(subject: string, category: string, text: string): Promise<CareTicket> {
    await wait(400)
    const now = new Date().toISOString()
    const t: CareTicket = {
      id: Math.max(...db.tickets.map((x) => x.id), 5000) + 1,
      subject,
      category,
      status: 'waiting',
      createdAt: now,
      messages: [
        { id: 1, from: 'student', text, at: now },
        { id: 2, from: 'bot', text: 'شكراً لتواصلك. وصلت رسالتك إلى الإدارة المختصة.', at: now },
      ],
    }
    db = { ...db, tickets: [t, ...db.tickets] }
    save(db)
    return t
  },
  /** POST /api/v1/care/tickets/:id/rating */
  async rateTicket(id: number, stars: number) {
    db = { ...db, tickets: db.tickets.map((t) => (t.id === id ? { ...t, rating: stars } : t)) }
    save(db)
  },
  // ── المجتمع (الطالب) ──────────────────────────────────────────────

  /** GET /api/v1/community — السيرفر يعيد للطالب المنشور وغير المخفي فقط */
  community(): Community {
    const { requests: _r, notifications: _n, tickets: _t, ...shared } = db
    return shared
  },
  /** POST /api/v1/activities/:id/registration (تبديل) */
  toggleJoin(id: number) {
    set({
      posts: edit(db.posts, id, (p) => {
        const joined = p.joined ?? 0
        if (p.joinedByMe) return { ...p, joinedByMe: false, joined: Math.max(0, joined - 1) }
        if (p.capacity && joined >= p.capacity) return p
        return { ...p, joinedByMe: true, joined: joined + 1 }
      }),
    })
  },
  /** POST /api/v1/alerts/:id/dismiss */
  dismissAlert(id: number) {
    set({ alerts: edit(db.alerts, id, (a) => ({ ...a, dismissed: true })) })
  },
  /** POST /api/v1/forum/topics */
  createTopic(t: Pick<Topic, 'category' | 'title' | 'body' | 'audience'>): Topic {
    const topic: Topic = { ...t, id: newId(), author: ME, mine: true, at: now(), likes: 0, replies: [] }
    set({ topics: [topic, ...db.topics] })
    return topic
  },
  /** POST /api/v1/forum/topics/:id/replies */
  reply(topicId: number, text: string, staff = false) {
    const r: Reply = { id: newId(), author: staff ? STAFF : ME, text, at: now(), mine: !staff, staff }
    set({ topics: edit(db.topics, topicId, (t) => (t.locked && !staff ? t : { ...t, replies: [...t.replies, r] })) })
    const t = db.topics.find((x) => x.id === topicId)
    if (staff && t?.mine) notify({ kind: 'general', text: `ردّت الإدارة على موضوعك «${t.title}»`, link: `/community/${t.id}` })
  },
  /** PUT /api/v1/forum/topics/:id/answer  { replyId } — لصاحب الموضوع فقط، وتكرار الرد نفسه يلغي الاختيار */
  acceptAnswer(topicId: number, replyId: number) {
    set({ topics: edit(db.topics, topicId, (t) => (t.mine ? { ...t, answerId: t.answerId === replyId ? undefined : replyId } : t)) })
  },
  /** POST /api/v1/meetups — السيرفر يرفض الموعد الماضي ويحدد المنظم من الجلسة */
  createMeetup(m: Pick<Meetup, 'title' | 'startsAt' | 'place' | 'note' | 'min' | 'capacity'>) {
    set({ meetups: [...db.meetups, { ...m, id: newId(), host: ME, mine: true, joinedByMe: true, going: [ME] }] })
  },
  /** POST /api/v1/meetups/:id/going (تبديل) */
  toggleMeetup(id: number) {
    set({
      meetups: edit(db.meetups, id, (m) => {
        if (m.mine || m.cancelled) return m
        if (m.joinedByMe) return { ...m, joinedByMe: false, going: m.going.filter((n) => n !== ME) }
        return m.going.length >= m.capacity ? m : { ...m, joinedByMe: true, going: [...m.going, ME] }
      }),
    })
  },
  /** DELETE /api/v1/meetups/:id — للمنظم أو المشرف، ويصل إشعار لكل المنضمين */
  cancelMeetup(id: number) {
    const m = db.meetups.find((x) => x.id === id)
    set({ meetups: edit(db.meetups, id, (x) => ({ ...x, cancelled: true, reported: false })) })
    if (actor && m?.joinedByMe) notify({ kind: 'general', text: `ألغت الإدارة لقاء «${m.title}»`, link: '/community?tab=meetups' })
    audit(`ألغت لقاء طلابيًا «${m?.title ?? id}»`)
  },
  /** POST /api/v1/meetups/:id/report · والمشرف يتجاهله بـ false */
  reportMeetup(id: number, reported = true) {
    set({ meetups: edit(db.meetups, id, (m) => ({ ...m, reported })) })
  },
  /** POST /api/v1/weekly/:id/answers  { text } — إجابة واحدة لكل طالب */
  answerWeekly(id: number, text: string) {
    set({ weekly: edit(db.weekly, id, (w) => (!w.active || w.answers.some((a) => a.mine) ? w : { ...w, answers: [...w.answers, { id: newId(), author: ME, text, helpful: 0, mine: true }] })) })
  },
  /** POST /api/v1/weekly/:id/answers/:answerId/helpful (تبديل) */
  toggleHelpful(id: number, answerId: number) {
    set({ weekly: edit(db.weekly, id, (w) => ({ ...w, answers: edit(w.answers, answerId, (a) => ({ ...a, marked: !a.marked, helpful: a.helpful + (a.marked ? -1 : 1) })) })) })
  },
  /** POST /api/v1/forum/topics/:id/like (تبديل) */
  toggleLike(id: number) {
    set({ topics: edit(db.topics, id, (t) => ({ ...t, liked: !t.liked, likes: t.likes + (t.liked ? -1 : 1) })) })
  },
  /** POST /api/v1/forum/reports  { topicId, replyId? } */
  report(topicId: number, replyId?: number) {
    if (replyId === undefined) api.moderateTopic(topicId, { reported: true })
    else api.moderateReply(topicId, replyId, { reported: true })
  },
  /** DELETE /api/v1/forum/topics/:id — لصاحب الموضوع أو المشرف */
  deleteTopic(id: number) {
    audit(`حذفت موضوعًا من المنتدى (${id})`)
    set({ topics: db.topics.filter((t) => t.id !== id) })
  },
  /** POST /api/v1/ideas */
  createIdea(title: string, body: string) {
    const idea: Idea = { id: newId(), title, body, author: ME, mine: true, at: now(), votes: 1, voted: true, status: 'new' }
    set({ ideas: [idea, ...db.ideas] })
  },
  /** POST /api/v1/ideas/:id/vote (تبديل) */
  toggleVote(id: number) {
    set({ ideas: edit(db.ideas, id, (i) => ({ ...i, voted: !i.voted, votes: i.votes + (i.voted ? -1 : 1) })) })
  },
  /** POST /api/v1/polls/:id/vote  { option } */
  votePoll(id: number, option: number) {
    set({
      polls: edit(db.polls, id, (p) =>
        p.myVote !== undefined || !p.active ? p : { ...p, myVote: option, options: p.options.map((o, i) => (i === option ? { ...o, votes: o.votes + 1 } : o)) },
      ),
    })
  },

  /** POST /api/v1/requests/:id/reopen — الطالب أنجز المطلوب، فتعود الخطوة الموقوفة للإدارة */
  reopenSteps(id: number) {
    set({
      requests: edit(db.requests, id, (r) => ({
        ...r,
        status: 'in_review',
        updatedAt: now(),
        steps: r.steps?.map((s) => (s.status === 'blocked' ? { ...s, status: 'pending' as const, note: undefined } : s)),
        events: [...r.events, { at: now(), title: 'أنجزت المطلوب وأعدت الطلب للمراجعة', by: 'student' }],
      })),
    })
  },
  /** POST /api/v1/requests/:id/withdraw — قبل القرار فقط */
  withdraw(id: number) {
    set({
      requests: edit(db.requests, id, (r) =>
        isOpen(r.status) ? { ...r, status: 'withdrawn', updatedAt: now(), events: [...r.events, { at: now(), title: 'سحبت الطلب', by: 'student' }] } : r,
      ),
    })
  },
  /** PUT /api/v1/requests/:id  { answers } — تعديل طلب أُعيد للطالب مع بقاء رقمه */
  async resubmit(id: number, answers: Record<string, string>): Promise<StudentRequest> {
    await wait(600)
    set({
      requests: edit(db.requests, id, (r) =>
        r.status === 'returned' ? { ...r, answers, status: 'in_review', updatedAt: now(), events: [...r.events, { at: now(), title: 'عدّلت الطلب وأعدت إرساله', by: 'student' }] } : r,
      ),
    })
    return db.requests.find((r) => r.id === id)!
  },
  /** PUT /api/v1/me/journey/:taskId (تبديل) */
  toggleJourney(id: string) {
    set({ journeyDone: db.journeyDone.includes(id) ? db.journeyDone.filter((x) => x !== id) : [...db.journeyDone, id] })
  },
  /** POST /api/v1/appointments  { dept, at, topic } — السيرفر يتأكد أن الوقت ما زال متاحاً */
  book(dept: OfficeId, at: string, topic: string) {
    if (db.appointments.some((a) => a.dept === dept && a.at === at && a.status === 'booked')) return false
    set({ appointments: [...db.appointments, { id: newId(), dept, at, topic, status: 'booked' }] })
    return true
  },
  /** DELETE /api/v1/appointments/:id */
  cancelBooking(id: number) {
    set({ appointments: edit(db.appointments, id, (a) => ({ ...a, status: 'cancelled' })) })
  },

  // ── لوحة التحكم: كل ما يلي يجب أن يتحقق السيرفر فيه من صلاحية المشرف ──────

  /** PUT /api/v1/admin/posts/:id أو POST عند الإنشاء */
  savePost(p: Omit<Post, 'id' | 'at'> & { id?: number }, notifyAll: boolean) {
    const old = db.posts.find((x) => x.id === p.id)
    // المسودة تأخذ تاريخ نشرها لا تاريخ كتابتها
    const at = old && (old.published || !p.published) ? old.at : now()
    const post: Post = { ...old, ...p, id: old?.id ?? newId(), at }
    set({ posts: old ? edit(db.posts, old.id, () => post) : [post, ...db.posts] })
    audit(`${post.published ? 'نشرت' : 'حفظت مسودة'} «${post.title}»`)
    if (notifyAll && post.published) notify({ kind: 'general', text: post.title, link: `/${post.type === 'activity' ? 'activities' : 'news'}/${post.id}` })
  },
  /** DELETE /api/v1/admin/posts/:id */
  deletePost(id: number) {
    audit(`حذفت منشور «${db.posts.find((p) => p.id === id)?.title ?? id}»`)
    set({ posts: db.posts.filter((p) => p.id !== id) })
  },
  /** POST /api/v1/admin/alerts — شريط أعلى التطبيق + إشعار لكل الطلاب */
  sendAlert(text: string, level: Alert['level'], audience?: string) {
    set({ alerts: [{ id: newId(), text, level, at: now(), active: true, audience }, ...db.alerts] })
    if (inAudience(audience, mock.student, mock.personal)) notify({ kind: 'general', text })
    audit(`أرسلت تنبيهًا ${audience ? `إلى طلاب ${audience}` : 'للجميع'}: ${text}`)
  },
  /** POST /api/v1/admin/alerts/:id/end */
  endAlert(id: number) {
    set({ alerts: edit(db.alerts, id, (a) => ({ ...a, active: false })) })
  },
  /** POST /api/v1/admin/requests/:id/status  { status, note } */
  setRequestStatus(id: number, status: RequestStatus, note?: string) {
    const title = `تحديث الحالة: ${statusMeta[status].label}`
    const mine = editRequest(id, (r) => ({ ...r, status, updatedAt: now(), events: [...r.events, { at: now(), title, by: 'staff', note: note || undefined }] }))
    if (mine) notify({ kind: 'general', text: `طلبك رقم ${id}: ${statusMeta[status].label}`, link: `/requests?open=${id}` })
    audit(`غيّرت حالة الطلب ${id} إلى: ${statusMeta[status].label}`)
  },
  /** POST /api/v1/admin/requests/:id/transfer  { dept, reason } — السبب داخلي لا يراه الطالب */
  transferRequest(id: number, dept: OfficeId, reason: string) {
    const by = actor ?? 'super'
    editRequest(id, (r) => ({
      ...r,
      dept,
      updatedAt: now(),
      events: [...r.events, { at: now(), title: `حُوّل الطلب إلى ${depts[dept].name}`, by: 'staff' }],
      internalNotes: [...(r.internalNotes ?? []), { at: now(), dept: by, text: `سبب التحويل: ${reason}` }],
    }))
    audit(`حوّلت الطلب ${id} إلى ${depts[dept].name}`)
  },
  /** PUT /api/v1/admin/requests/assignee  { ids, dept, staffId } */
  assign(ids: number[], dept: DeptId, staffId?: string) {
    ids.forEach((id) => editRequest(id, (r) => ({ ...r, assignees: { ...r.assignees, [dept]: staffId } })))
    audit(`${staffId ? `أسندت إلى ${staffName(staffId)}` : 'ألغت إسناد'} ${ids.length === 1 ? `الطلب ${ids[0]}` : `الطلبات ${ids.join('، ')}`}`)
  },
  /** PUT /api/v1/admin/services/:id  { paused, sla } — لإدارة الخدمة فقط */
  setService(id: number, patch: ServiceSetting) {
    set({ serviceSettings: { ...db.serviceSettings, [id]: { ...db.serviceSettings[id], ...patch } } })
    const name = serviceById(id)?.name
    if ('paused' in patch) audit(`${patch.paused ? 'أوقفت مؤقتًا' : 'أعادت فتح'} خدمة «${name}»`)
    else audit(`غيّرت مدة خدمة «${name}» إلى ${patch.sla} يوم`)
  },
  /** POST أو PUT /api/v1/admin/templates */
  saveTemplate(t: Omit<ReplyTemplate, 'id'> & { id?: number }) {
    set({ templates: t.id ? edit(db.templates, t.id, (x) => ({ ...x, ...t, id: x.id })) : [...db.templates, { ...t, id: newId() }] })
  },
  /** DELETE /api/v1/admin/templates/:id */
  deleteTemplate(id: number) {
    set({ templates: db.templates.filter((t) => t.id !== id) })
  },
  /** POST /api/v1/admin/requests/:id/notes  { text } */
  addInternalNote(id: number, text: string) {
    editRequest(id, (r) => ({ ...r, internalNotes: [...(r.internalNotes ?? []), { at: now(), dept: actor ?? 'super', text }] }))
    audit(`أضافت ملاحظة داخلية على الطلب ${id}`)
  },
  /** POST /api/v1/admin/requests/:id/steps/:dept  { ok, note } — كل إدارة تقرر خطوتها فقط */
  decideStep(id: number, dept: DeptId, ok: boolean, note?: string) {
    let finished = false
    const mine = editRequest(id, (r) => {
      const steps = (r.steps ?? []).map((s) => (s.dept === dept ? { ...s, status: ok ? ('done' as const) : ('blocked' as const), at: now(), note: note || undefined } : s))
      finished = steps.every((s) => s.status === 'done')
      const status: RequestStatus = finished ? 'approved' : steps.some((s) => s.status === 'blocked') ? 'returned' : 'in_review'
      const events = [...r.events, { at: now(), title: ok ? `وافقت إدارة ${depts[dept].name}` : `ملاحظة من ${depts[dept].name}`, by: 'staff' as const, note: note || undefined }]
      if (finished) events.push({ at: now(), title: 'اكتملت موافقات كل الإدارات', by: 'staff', note: undefined })
      return { ...r, steps, status, updatedAt: now(), events }
    })
    if (mine)
      notify({
        kind: 'general',
        text: finished ? `اكتمل طلبك رقم ${id}` : ok ? `وافقت إدارة ${depts[dept].name} على طلبك رقم ${id}` : `طلبك رقم ${id} يحتاج إجراءً منك`,
        link: `/requests?open=${id}`,
      })
    audit(ok ? `أنهت خطوتها في الطلب ${id}` : `أوقفت الطلب ${id} بملاحظة`)
  },
  /** POST /api/v1/admin/care/tickets/:id/messages  { text } */
  staffReply(id: number, text: string) {
    const mine = editTicket(id, (t) => ({ ...t, status: 'active', messages: [...t.messages, { id: newId(), from: 'staff', text, at: now() }] }))
    if (mine) notify({ kind: 'care', text: `رد جديد على محادثتك رقم ${id}`, link: `/care/${id}` })
    audit(`ردّت على المحادثة ${id}`)
  },
  /** POST /api/v1/admin/care/tickets/:id/transfer  { dept } */
  transferTicket(id: number, dept: OfficeId) {
    editTicket(id, (t) => ({ ...t, dept }))
    audit(`حوّلت المحادثة ${id} إلى ${depts[dept].name}`)
  },
  /** POST /api/v1/admin/care/tickets/:id/close */
  closeTicket(id: number) {
    const mine = editTicket(id, (t) => ({ ...t, status: 'closed' }))
    if (mine) notify({ kind: 'care', text: `تم إغلاق المحادثة رقم ${id}`, link: `/care/${id}` })
    audit(`أغلقت المحادثة ${id}`)
  },
  /** PATCH /api/v1/admin/appointments/:id  { status } */
  setAppointment(id: number, status: 'attended' | 'cancelled') {
    const a = db.appointments.find((x) => x.id === id)
    set({ appointments: edit(db.appointments, id, (x) => ({ ...x, status })) })
    if (a && !a.student && status === 'cancelled') notify({ kind: 'general', text: `أُلغي موعدك مع ${depts[a.dept].name}. يمكنك حجز موعد آخر.`, link: '/appointments' })
    audit(`${status === 'attended' ? 'سجّلت حضور' : 'ألغت'} الموعد ${id}`)
  },
  /** POST /api/v1/admin/students/:id/reminders */
  remindStudent(id: string, name: string) {
    if (id === mock.student.id) notify({ kind: 'general', text: 'تذكير: إقامتك تقترب من الانتهاء. ابدأ التجديد الآن.', link: '/documents' })
    audit(`أرسلت تذكيرًا بتجديد الإقامة إلى ${name}`)
  },
  /** PUT /api/v1/admin/access/:dept  { perms } — للمدير العام فقط */
  setAccess(dept: OfficeId, perms: Perm[]) {
    set({ access: { ...db.access, [dept]: perms } })
    audit(`عدّلت صلاحيات ${depts[dept].name}`)
  },
  /** PATCH /api/v1/admin/forum/topics/:id */
  moderateTopic(id: number, patch: Partial<Pick<Topic, 'pinned' | 'locked' | 'hidden' | 'reported'>>) {
    set({ topics: edit(db.topics, id, (t) => ({ ...t, ...patch })) })
    audit(`عدّلت حالة موضوع في المنتدى (${id})`)
  },
  /** PATCH /api/v1/admin/forum/topics/:id/replies/:replyId */
  moderateReply(topicId: number, replyId: number, patch: Partial<Pick<Reply, 'hidden' | 'reported'>>) {
    set({ topics: edit(db.topics, topicId, (t) => ({ ...t, replies: edit(t.replies, replyId, (r) => ({ ...r, ...patch })) })) })
  },
  /** POST /api/v1/admin/guide/tips  { topicId, q, a } — ينشر إجابة طالب في الدليل باسمه */
  addTip(topicId: number, q: string, a: string) {
    const t = db.topics.find((x) => x.id === topicId)
    const author = t?.replies.find((r) => r.id === t.answerId)?.author
    if (!t || !author) return
    set({ tips: [{ id: newId(), topicId, q, a, author }, ...db.tips.filter((x) => x.topicId !== topicId)] })
    if (t.mine) notify({ kind: 'general', text: `سؤالك «${t.title}» وإجابته أصبحا في الدليل`, link: '/guide' })
    audit(`أضافت إلى الدليل إجابة ${author}`)
  },
  /** DELETE /api/v1/admin/guide/tips/:id */
  removeTip(id: number) {
    set({ tips: db.tips.filter((t) => t.id !== id) })
    audit('أزالت إجابة طالب من الدليل')
  },
  /** POST /api/v1/admin/weekly  { text } — الجديد يغلق السابق ويبقيه في الأرشيف */
  createWeekly(text: string) {
    set({ weekly: [{ id: newId(), text, active: true, answers: [] }, ...db.weekly.map((w) => ({ ...w, active: false }))] })
    audit(`نشرت سؤال الأسبوع «${text}»`)
  },
  /** PATCH /api/v1/admin/weekly/:id/answers/:answerId  { hidden } */
  hideWeeklyAnswer(id: number, answerId: number, hidden: boolean) {
    set({ weekly: edit(db.weekly, id, (w) => ({ ...w, answers: edit(w.answers, answerId, (a) => ({ ...a, hidden })) })) })
  },
  /** PATCH /api/v1/admin/ideas/:id  { status, response } */
  setIdea(id: number, status: IdeaStatus, response: string) {
    set({ ideas: edit(db.ideas, id, (i) => ({ ...i, status, response: response || undefined })) })
    const idea = db.ideas.find((i) => i.id === id)
    audit(`ردّت على فكرة «${idea?.title ?? id}»`)
    if (idea?.mine) notify({ kind: 'general', text: `تحديث على فكرتك «${idea.title}»`, link: '/ideas' })
  },
  /** POST /api/v1/admin/polls — استطلاع نشط واحد في كل وقت */
  createPoll(question: string, options: string[]) {
    audit(`نشرت استطلاع «${question}»`)
    set({
      polls: [{ id: newId(), question, active: true, options: options.map((label) => ({ label, votes: 0 })) }, ...db.polls.map((p) => ({ ...p, active: false }))],
    })
  },
  /** POST /api/v1/admin/polls/:id/close */
  closePoll(id: number) {
    set({ polls: edit(db.polls, id, (p) => ({ ...p, active: false })) })
  },

  /** للعرض فقط: إعادة البيانات الوهمية لحالتها الأولى */
  reset() {
    localStorage.removeItem(KEY)
    db = load()
    applyServiceSettings(db.serviceSettings)
  },
}
