import { ChevronDown, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EmptyState, inputCls, PageTitle, SectionTitle } from '../components/ui'
import { depts } from '../data/departments'
import { guide } from '../data/operations'
import { LangButton, useLang } from '../lib/lang'
import { useStore } from '../lib/store'
import { matches } from '../lib/text'

const ui = {
  ar: { title: 'الدليل', subtitle: 'أسئلة الطلاب الدوليين المتكررة، ومن أين تبدأ', search: 'ابحث: السفر، المكافأة، السكن', start: 'قدّم الطلب', none: 'لا توجد إجابة لهذا البحث', ask: 'اسأل الإدارة', emergency: 'للطوارئ في الرياض', health: 'استشارات وزارة الصحة', tips: 'من طلاب جرّبوا', from: 'إجابة' },
  en: { title: 'Guide', subtitle: 'Common questions from international students, and where to start', search: 'Search: travel, stipend, room', start: 'Start a request', none: 'No answer matches your search', ask: 'Ask the staff', emergency: 'Emergencies in Riyadh', health: 'Ministry of Health advice', tips: 'From students who have been there (Arabic)', from: 'Answered by' },
}

export default function Guide() {
  const [lang, setLang] = useLang()
  const { tips } = useStore()
  const [params] = useSearchParams()
  const openId = params.get('open')
  const [q, setQ] = useState('')
  useEffect(() => {
    if (openId) document.getElementById(`q-${openId}`)?.scrollIntoView({ block: 'center' })
  }, [openId])
  const t = ui[lang]
  const s = q.trim()
  const list = guide.filter((g) => !s || matches(`${g.q[lang]} ${g.a[lang]}`, s))
  const shared = tips.filter((g) => !s || matches(`${g.q} ${g.a}`, s))
  return (
    <div className="mx-auto max-w-3xl" lang={lang} dir={lang === 'en' ? 'ltr' : 'rtl'}>
      <PageTitle section="guide" title={t.title} subtitle={t.subtitle} action={<LangButton lang={lang} onChange={setLang} />} />
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t.search} placeholder={t.search} className={`${inputCls} ps-11`} />
      </div>
      {list.length > 0 && (
        <ul className="mt-6 space-y-3">
          {list.map((g) => (
            <li key={g.id}>
              <details id={`q-${g.id}`} open={g.id === openId || undefined} className="group rounded-card bg-card shadow-soft">
                <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-5 py-3 font-bold [&::-webkit-details-marker]:hidden">
                  <span className="flex-1">{g.q[lang]}</span>
                  <ChevronDown size={18} className="shrink-0 text-muted transition group-open:rotate-180" aria-hidden />
                </summary>
                <div className="px-5 pb-4">
                  <p className="leading-relaxed text-ink/85">{g.a[lang]}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4">
                    {g.serviceId && (
                      <Link to={`/new?service=${g.serviceId}`} className="inline-flex min-h-11 items-center text-sm font-bold text-ksu-ink underline-offset-4 hover:underline">
                        {t.start}
                      </Link>
                    )}
                    {lang === 'ar' && <span className="text-xs text-muted">{depts[g.dept].name}</span>}
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      {shared.length > 0 && (
        <section className="mt-10">
          <SectionTitle>{t.tips}</SectionTitle>
          <ul className="grid gap-3 sm:grid-cols-2">
            {shared.map((g) => (
              <li key={g.id} className="rounded-card bg-azure p-5">
                <div lang="ar" dir="rtl">
                  <h3 className="leading-relaxed font-bold">{g.q}</h3>
                  <p className="mt-1 text-sm leading-relaxed">{g.a}</p>
                </div>
                <Link to={`/community/${g.topicId}`} className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-ksu-ink underline-offset-4 hover:underline">
                  {t.from} <bdi className="ms-1">{g.author}</bdi>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!list.length && !shared.length && (
        <EmptyState
          pose="think"
          title={t.none}
          action={
            <Link to="/care" className="inline-flex min-h-11 items-center rounded-xl bg-ksu px-6 font-semibold text-white hover:bg-ksu-600">
              {t.ask}
            </Link>
          }
        />
      )}
      <dl className="mt-10 grid gap-3 sm:grid-cols-2">
        {[
          { label: t.emergency, tel: '911', cls: 'bg-bad-50', ink: 'text-bad-ink' },
          { label: t.health, tel: '937', cls: 'bg-aqua', ink: 'text-aqua-ink' },
        ].map((c) => (
          <div key={c.tel} className={`flex items-center justify-between gap-4 rounded-card px-5 py-3 ${c.cls}`}>
            <dt className="text-sm font-semibold">{c.label}</dt>
            <dd>
              <a href={`tel:${c.tel}`} className={`inline-flex min-h-11 items-center text-2xl font-bold tabular-nums ${c.ink}`}>
                {c.tel}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
