/**
 * API adapter — نقطة الربط الوحيدة مع الباك إند.
 *
 * حالياً: يعمل على بيانات وهمية محفوظة في localStorage (للعرض فقط).
 * عند الربط مع منصة يُسر الحالية: استبدل كل دالة باستدعاء fetch للـ endpoint
 * المقابل (موثّق بجانب كل دالة وفي docs/INTEGRATION.md). الواجهة لا تحتاج أي تعديل.
 */
import * as mock from '../data/mock'
import { community as seed } from '../data/community'
import { statusMeta } from '../lib/format'
import type { Alert, AppNotification, CareTicket, Community, Idea, IdeaStatus, PersonalInfo, Post, Reply, RequestStatus, Student, StudentRequest, Topic } from '../data/types'

const KEY = 'yosr-demo-v1'
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms))

interface DB extends Community {
  requests: StudentRequest[]
  notifications: AppNotification[]
  tickets: CareTicket[]
}

function load(): DB {
  const defaults: DB = structuredClone({ requests: mock.requests, notifications: mock.notifications, tickets: mock.tickets, ...seed })
  try {
    const raw = localStorage.getItem(KEY)
    // الدمج مع القيم الافتراضية يحافظ على بيانات النسخ الأقدم التي لا تحوي أقسام المجتمع
    if (raw) return { ...defaults, ...(JSON.parse(raw) as Partial<DB>) }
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

const ME = 'أنت'
const STAFF = 'إدارة يُسر'
const now = () => new Date().toISOString()
const newId = () => Date.now()

function set(patch: Partial<DB>) {
  db = { ...db, ...patch }
  save(db)
}
/** يعدّل عنصراً واحداً داخل قائمة بالـ id */
const edit = <T extends { id: number }>(list: T[], id: number, fn: (x: T) => T) => list.map((x) => (x.id === id ? fn(x) : x))

function notify(n: Pick<AppNotification, 'kind' | 'text' | 'link'>) {
  const id = Math.max(newId(), ...db.notifications.map((x) => x.id + 1))
  set({ notifications: [{ ...n, id, at: now(), read: false }, ...db.notifications] })
}

/** يُستدعى عند تغيّر البيانات من تبويب آخر (لوحة التحكم مثلاً) */
export function onExternalChange(cb: () => void) {
  const on = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return
    db = load()
    cb()
  }
  window.addEventListener('storage', on)
  return () => window.removeEventListener('storage', on)
}

export const api = {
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
        { id: 2, from: 'bot', text: 'شكراً لتواصلك. تم استلام رسالتك وسيتم تحويلها لموظف مختص.', at: now },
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
    const { posts, alerts, topics, ideas, polls } = db
    return { posts, alerts, topics, ideas, polls }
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
  createTopic(t: Pick<Topic, 'category' | 'title' | 'body'>): Topic {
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

  // ── لوحة التحكم: كل ما يلي يجب أن يتحقق السيرفر فيه من صلاحية المشرف ──────

  /** PUT /api/v1/admin/posts/:id أو POST عند الإنشاء */
  savePost(p: Omit<Post, 'id' | 'at'> & { id?: number }, notifyAll: boolean) {
    const old = db.posts.find((x) => x.id === p.id)
    // المسودة تأخذ تاريخ نشرها لا تاريخ كتابتها
    const at = old && (old.published || !p.published) ? old.at : now()
    const post: Post = { ...old, ...p, id: old?.id ?? newId(), at }
    set({ posts: old ? edit(db.posts, old.id, () => post) : [post, ...db.posts] })
    if (notifyAll && post.published) notify({ kind: 'general', text: post.title, link: `/${post.type === 'activity' ? 'activities' : 'news'}/${post.id}` })
  },
  /** DELETE /api/v1/admin/posts/:id */
  deletePost(id: number) {
    set({ posts: db.posts.filter((p) => p.id !== id) })
  },
  /** POST /api/v1/admin/alerts — شريط أعلى التطبيق + إشعار لكل الطلاب */
  sendAlert(text: string, level: Alert['level']) {
    set({ alerts: [{ id: newId(), text, level, at: now(), active: true }, ...db.alerts] })
    notify({ kind: 'general', text })
  },
  /** POST /api/v1/admin/alerts/:id/end */
  endAlert(id: number) {
    set({ alerts: edit(db.alerts, id, (a) => ({ ...a, active: false })) })
  },
  /** POST /api/v1/admin/requests/:id/status  { status, note } */
  setRequestStatus(id: number, status: RequestStatus, note?: string) {
    const title = `تحديث الحالة: ${statusMeta[status].label}`
    set({
      requests: edit(db.requests, id, (r) => ({ ...r, status, updatedAt: now(), events: [...r.events, { at: now(), title, by: 'staff', note: note || undefined }] })),
    })
    notify({ kind: 'general', text: `طلبك رقم ${id}: ${statusMeta[status].label}`, link: `/requests?open=${id}` })
  },
  /** POST /api/v1/admin/care/tickets/:id/messages  { text } */
  staffReply(id: number, text: string) {
    set({ tickets: edit(db.tickets, id, (t) => ({ ...t, status: 'active', messages: [...t.messages, { id: newId(), from: 'staff', text, at: now() }] })) })
    notify({ kind: 'care', text: `رد جديد على محادثتك رقم ${id}`, link: `/care/${id}` })
  },
  /** POST /api/v1/admin/care/tickets/:id/close */
  closeTicket(id: number) {
    set({ tickets: edit(db.tickets, id, (t) => ({ ...t, status: 'closed' })) })
    notify({ kind: 'care', text: `تم إغلاق المحادثة رقم ${id}`, link: `/care/${id}` })
  },
  /** PATCH /api/v1/admin/forum/topics/:id */
  moderateTopic(id: number, patch: Partial<Pick<Topic, 'pinned' | 'locked' | 'hidden' | 'reported'>>) {
    set({ topics: edit(db.topics, id, (t) => ({ ...t, ...patch })) })
  },
  /** PATCH /api/v1/admin/forum/topics/:id/replies/:replyId */
  moderateReply(topicId: number, replyId: number, patch: Partial<Pick<Reply, 'hidden' | 'reported'>>) {
    set({ topics: edit(db.topics, topicId, (t) => ({ ...t, replies: edit(t.replies, replyId, (r) => ({ ...r, ...patch })) })) })
  },
  /** PATCH /api/v1/admin/ideas/:id  { status, response } */
  setIdea(id: number, status: IdeaStatus, response: string) {
    set({ ideas: edit(db.ideas, id, (i) => ({ ...i, status, response: response || undefined })) })
    const idea = db.ideas.find((i) => i.id === id)
    if (idea?.mine) notify({ kind: 'general', text: `تحديث على فكرتك «${idea.title}»`, link: '/ideas' })
  },
  /** POST /api/v1/admin/polls — استطلاع نشط واحد في كل وقت */
  createPoll(question: string, options: string[]) {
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
  },
}
