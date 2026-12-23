import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, onExternalChange } from '../api'
import { depts } from '../data/departments'
import { clearAllDrafts } from './drafts'
import type { AppNotification, CareTicket, Community, DeptId, PersonalInfo, Student, StudentRequest } from '../data/types'

export type Role = 'student' | 'admin'

interface Store extends Community {
  ready: boolean
  authed: boolean
  /** للعرض فقط: الدور الفعلي يحدده السيرفر من حساب الجامعة */
  role: Role
  /** إدارة الموظف الحالي */
  dept: DeptId
  login: (role: Role, dept?: DeptId) => void
  logout: () => void
  student?: Student
  personal?: PersonalInfo
  requests: StudentRequest[]
  notifications: AppNotification[]
  tickets: CareTicket[]
  unread: { general: number; care: number }
  createRequest: (serviceId: number, serviceName: string, answers: Record<string, string>) => Promise<StudentRequest>
  resubmit: (id: number, answers: Record<string, string>) => Promise<StudentRequest>
  rateRequest: (id: number, stars: number) => void
  markRead: (kind?: AppNotification['kind']) => void
  sendMessage: (ticketId: number, text: string) => void
  createTicket: (subject: string, category: string, text: string) => Promise<CareTicket>
  rateTicket: (id: number, stars: number) => void
  /** ينفّذ عملية على الـ API ثم يحدّث الواجهة */
  run: <T>(fn: (a: typeof api) => T) => T
  resetDemo: () => void
}

const Ctx = createContext<Store | null>(null)
const AUTH = 'yosr-demo-auth'
const ROLE = 'yosr-demo-role'
const DEPT = 'yosr-demo-dept'

/** sessionStorage أولاً: يسمح بفتح الطالب في تبويب ولوحة التحكم في تبويب آخر */
function savedRole(): Role {
  try {
    return (sessionStorage.getItem(ROLE) ?? localStorage.getItem(ROLE)) === 'admin' ? 'admin' : 'student'
  } catch {
    return 'student'
  }
}

function savedDept(): DeptId {
  try {
    const d = sessionStorage.getItem(DEPT) ?? localStorage.getItem(DEPT)
    return d && d in depts ? (d as DeptId) : 'super'
  } catch {
    return 'super'
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState(() => {
    try {
      return localStorage.getItem(AUTH) === '1'
    } catch {
      return false
    }
  })
  const [role, setRole] = useState(savedRole)
  const [dept, setDept] = useState(savedDept)
  api.setActor(authed && role === 'admin' ? dept : null)
  const [community, setCommunity] = useState<Community>(() => api.community())
  const [ready, setReady] = useState(false)
  const [student, setStudent] = useState<Student>()
  const [personal, setPersonal] = useState<PersonalInfo>()
  const [requests, setRequests] = useState<StudentRequest[]>([])
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [tickets, setTickets] = useState<CareTicket[]>([])

  const refresh = useCallback(async () => {
    const [s, p, r, n, t] = await Promise.all([api.me(), api.personal(), api.requests(), api.notifications(), api.tickets()])
    setStudent(s)
    setPersonal(p)
    setRequests(r)
    setNotifications(n)
    setTickets(t)
    setCommunity(api.community())
    setReady(true)
  }, [])

  useEffect(() => {
    if (authed) refresh()
  }, [authed, refresh])

  useEffect(() => onExternalChange(refresh), [refresh])

  const value = useMemo<Store>(
    () => ({
      ready,
      authed,
      role,
      dept,
      ...community,
      run(fn) {
        const out = fn(api)
        setCommunity(api.community())
        refresh()
        return out
      },
      login: (next, office = 'super') => {
        setRole(next)
        setDept(office)
        try {
          sessionStorage.setItem(DEPT, office)
          localStorage.setItem(DEPT, office)
          sessionStorage.setItem(ROLE, next)
          localStorage.setItem(ROLE, next)
          localStorage.setItem(AUTH, '1')
        } catch {
          /* ignore */
        }
        setAuthed(true)
      },
      logout: () => {
        clearAllDrafts()
        try {
          localStorage.removeItem(AUTH)
        } catch {
          /* ignore */
        }
        setAuthed(false)
        setReady(false)
      },
      student,
      personal,
      requests,
      notifications,
      tickets,
      unread: {
        general: notifications.filter((n) => !n.read && n.kind === 'general').length,
        care: notifications.filter((n) => !n.read && n.kind === 'care').length,
      },
      async createRequest(serviceId, serviceName, answers) {
        const req = await api.createRequest(serviceId, serviceName, answers)
        setRequests(await api.requests())
        setNotifications(await api.notifications())
        return req
      },
      async resubmit(id, answers) {
        const req = await api.resubmit(id, answers)
        setRequests(await api.requests())
        return req
      },
      rateRequest(id, stars) {
        setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, rating: stars } : r)))
        api.rateRequest(id, stars)
      },
      markRead(kind) {
        setNotifications((ns) => ns.map((n) => (!kind || n.kind === kind ? { ...n, read: true } : n)))
        api.markRead(kind)
      },
      sendMessage(ticketId, text) {
        api.sendMessage(ticketId, text).then((t) => setTickets((ts) => ts.map((x) => (x.id === t.id ? t : x))))
      },
      async createTicket(subject, category, text) {
        const t = await api.createTicket(subject, category, text)
        setTickets(await api.tickets())
        return t
      },
      rateTicket(id, stars) {
        setTickets((ts) => ts.map((t) => (t.id === id ? { ...t, rating: stars } : t)))
        api.rateTicket(id, stars)
      },
      resetDemo() {
        api.reset()
        clearAllDrafts()
        refresh()
      },
    }),
    [ready, authed, role, dept, community, student, personal, requests, notifications, tickets, refresh],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore outside provider')
  return v
}
