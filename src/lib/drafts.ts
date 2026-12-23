import type { Service } from '../data/types'

/** مسودات الطلبات محفوظة على جهاز الطالب فقط، وتُمحى عند تسجيل الخروج */
const PREFIX = 'yosr-draft-'
export type Answers = Record<string, string>

export function readDraft(serviceId: number): Answers | null {
  try {
    const raw = localStorage.getItem(PREFIX + serviceId)
    return raw ? (JSON.parse(raw) as Answers) : null
  } catch {
    return null
  }
}

/** لا تُحفظ الطلبات السرية ولا المرفقات */
export function saveDraft(service: Service, answers: Answers) {
  if (service.confidential) return
  const files = new Set(service.fields.filter((f) => f.type === 'file').map((f) => f.key))
  const kept = Object.entries(answers).filter(([k, v]) => v && !files.has(k))
  try {
    if (kept.length) localStorage.setItem(PREFIX + service.id, JSON.stringify(Object.fromEntries(kept)))
    else localStorage.removeItem(PREFIX + service.id)
  } catch {
    /* ignore */
  }
}

export function clearDraft(serviceId: number) {
  try {
    localStorage.removeItem(PREFIX + serviceId)
  } catch {
    /* ignore */
  }
}

export function draftIds(): number[] {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .map((k) => Number(k.slice(PREFIX.length)))
  } catch {
    return []
  }
}
export const clearAllDrafts = () => draftIds().forEach(clearDraft)
