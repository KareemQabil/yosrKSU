import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { cx, PageTitle, Tick } from '../components/ui'
import { Yosr } from '../components/Yosr'
import { depts } from '../data/departments'
import { journey } from '../data/operations'
import { celebrate } from '../lib/celebrate'
import { LangButton, useLang } from '../lib/lang'
import { useStore } from '../lib/store'

const total = journey.reduce((n, s) => n + s.tasks.length, 0)
export const journeyProgress = (done: string[]) => ({ done: done.length, total, next: journey.flatMap((s) => s.tasks).find((t) => !done.includes(t.id)) })

const ui = {
  ar: { title: 'رحلتي', subtitle: 'من قبل وصولك حتى تخرجك، خطوة بخطوة', start: 'ابدأ', of: 'من', steps: 'خطوة مكتملة', next: 'خطوتك التالية', all: 'أكملت كل الخطوات' },
  en: { title: 'My journey', subtitle: 'From before you arrive until you graduate, step by step', start: 'Start', of: 'of', steps: 'steps done', next: 'Your next step', all: 'You have completed every step' },
}

export default function Journey() {
  const { journeyDone, run } = useStore()
  const [lang, setLang] = useLang()
  const t = ui[lang]
  const p = journeyProgress(journeyDone)
  return (
    <div className="mx-auto max-w-3xl" lang={lang} dir={lang === 'en' ? 'ltr' : 'rtl'}>
      <PageTitle section="journey" title={t.title} subtitle={t.subtitle} action={<LangButton lang={lang} onChange={setLang} />} />

      <section className="flex items-center gap-5 rounded-card bg-card p-5 shadow-soft">
        <Yosr pose={p.next ? 'point' : 'celebrate'} className="h-24 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{p.next ? t.next : t.all}</p>
          {p.next && <p className="font-bold">{p.next.text[lang]}</p>}
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-ink/10" aria-hidden>
            <motion.div className="h-full rounded-full bg-ksu" initial={false} animate={{ width: `${(p.done / p.total) * 100}%` }} transition={{ type: 'spring', bounce: 0.3, duration: 0.8 }} />
          </div>
          <p className="mt-1.5 text-xs text-muted" role="status">
            <Tick n={p.done} /> {t.of} {p.total} {t.steps}
          </p>
        </div>
      </section>

      <ol className="mt-10 space-y-10">
        {journey.map((stage) => {
          const left = stage.tasks.filter((x) => !journeyDone.includes(x.id)).length
          return (
            <li key={stage.id}>
              <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-ksu-ink">
                {stage.title[lang]}
                {left === 0 && (
                  <span className="grid size-6 place-items-center rounded-full bg-ok text-white">
                    <Check size={14} strokeWidth={3} aria-hidden />
                  </span>
                )}
              </h2>
              <ul className="divide-y divide-ink/8 border-y border-ink/8">
                {stage.tasks.map((task) => {
                  const done = journeyDone.includes(task.id)
                  return (
                    <li key={task.id} className="flex min-h-16 items-center gap-3">
                      <label className="flex min-h-16 flex-1 cursor-pointer items-center gap-4 py-3">
                        <input
                          type="checkbox"
                          checked={done}
                          className="size-6 shrink-0 accent-ksu"
                          onChange={(e) => {
                            if (!done && left === 1) celebrate(e.currentTarget)
                            run((api) => api.toggleJourney(task.id))
                          }}
                        />
                        <span>
                          <span className={cx('block leading-relaxed font-semibold', done && 'text-muted line-through')}>{task.text[lang]}</span>
                          {lang === 'ar' && <span className="text-xs text-muted">{depts[task.dept].name}</span>}
                        </span>
                      </label>
                      {task.serviceId && !done && (
                        <Link to={`/new?service=${task.serviceId}`} aria-label={`${t.start}: ${task.text[lang]}`} className="grid min-h-11 place-items-center rounded-xl px-3 text-sm font-semibold text-ksu-ink hover:bg-ksu-50">
                          {t.start}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
