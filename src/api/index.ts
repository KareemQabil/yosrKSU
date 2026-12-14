/**
 * API adapter — نقطة الربط الوحيدة مع الباك إند.
 *
 * حالياً: يعمل على بيانات وهمية محفوظة في localStorage (للعرض فقط).
 * عند الربط مع منصة يُسر الحالية: استبدل كل دالة باستدعاء fetch للـ endpoint
 * المقابل (موثّق بجانب كل دالة وفي docs/INTEGRATION.md). الواجهة لا تحتاج أي تعديل.
 */
import * as mock from '../data/mock'
import type { AppNotification, CareTicket, PersonalInfo, Student, StudentRequest } from '../data/types'

const KEY = 'yosr-demo-v1'
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms))

interface DB {
  requests: StudentRequest[]
  notifications: AppNotification[]
  tickets: CareTicket[]
}

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as DB
  } catch {
    /* ignore */
  }
  return structuredClone({ requests: mock.requests, notifications: mock.notifications, tickets: mock.tickets })
}
function save(db: DB) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* ignore */
  }
}
let db = load()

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
  /** للعرض فقط: إعادة البيانات الوهمية لحالتها الأولى */
  reset() {
    localStorage.removeItem(KEY)
    db = load()
  },
}
