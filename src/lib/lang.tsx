import { useState } from 'react'
import type { Lang } from '../data/types'

const KEY = 'yosr-lang'

/** لغة صفحات الإرشاد (الدليل ورحلتي). بقية المنصة بالعربية حالياً */
export function useLang() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem(KEY) === 'en' ? 'en' : 'ar'
    } catch {
      return 'ar'
    }
  })
  const set = (next: Lang) => {
    setLang(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {
      /* ignore */
    }
  }
  return [lang, set] as const
}

export function LangButton({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  const next = lang === 'ar' ? 'en' : 'ar'
  return (
    <button onClick={() => onChange(next)} lang={next} className="min-h-11 rounded-xl bg-ksu px-4 text-sm font-semibold text-white transition hover:bg-ksu-600 active:scale-95">
      {next === 'en' ? 'English' : 'العربية'}
    </button>
  )
}
