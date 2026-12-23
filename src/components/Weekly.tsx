import { ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { WeeklyQuestion } from '../data/types'
import { celebrate } from '../lib/celebrate'
import { plural } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'
import { cx, inputCls } from './ui'

export const nAnswers = (n: number) => plural(n, ['لا إجابات بعد', 'إجابة واحدة', 'إجابتان', 'إجابات', 'إجابة'])
export const shownAnswers = (w: WeeklyQuestion) => w.answers.filter((a) => !a.hidden).sort((a, b) => b.helpful - a.helpful)

/** سؤال واحد كل أسبوع يُجاب بسطر. الإجابات تبقى مرجعًا بعد انتهائه */
export function WeeklyCard({ w, compact }: { w: WeeklyQuestion; compact?: boolean }) {
  const { run } = useStore()
  const toast = useToast()
  const [text, setText] = useState('')
  const answers = shownAnswers(w)
  const mine = w.answers.some((a) => a.mine)
  return (
    <section className="rounded-card bg-aqua p-5" aria-labelledby={`weekly-${w.id}`}>
      <p className="text-sm font-bold text-aqua-ink">سؤال الأسبوع</p>
      <h2 id={`weekly-${w.id}`} className="mt-1 text-lg leading-relaxed font-bold">
        {w.text}
      </h2>
      <ul className="mt-3 space-y-2">
        {(compact ? answers.slice(0, 2) : answers).map((a) => (
          <li key={a.id} className="flex items-center gap-3 rounded-2xl bg-card py-2 ps-4 pe-2">
            <span className="min-w-0 flex-1 text-sm leading-relaxed">
              {a.text}
              <span className="block text-xs text-muted">
                {a.author}
                {a.from && ` · ${a.from}`}
              </span>
            </span>
            <button
              disabled={a.mine}
              aria-pressed={!!a.marked}
              aria-label={`إجابة مفيدة، ${a.helpful}`}
              onClick={() => run((api) => api.toggleHelpful(w.id, a.id))}
              className={cx('inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-xl px-2 text-sm font-semibold tabular-nums transition active:scale-90', a.marked ? 'text-ksu-ink' : 'text-muted enabled:hover:text-ink')}
            >
              <ThumbsUp size={16} className={a.marked ? 'fill-current' : ''} aria-hidden /> {a.helpful}
            </button>
          </li>
        ))}
      </ul>
      {!mine && w.active && (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!text.trim()) return
            celebrate(e.currentTarget, 12)
            run((api) => api.answerWeekly(w.id, text.trim()))
            setText('')
            toast('أُضيفت إجابتك')
          }}
        >
          <input value={text} maxLength={140} onChange={(e) => setText(e.target.value)} aria-label="إجابتك في سطر" placeholder="إجابتك في سطر" className={cx(inputCls, 'min-w-0')} />
          <button disabled={!text.trim()} className="min-h-12 shrink-0 rounded-xl bg-ksu px-5 font-semibold text-white disabled:opacity-40">
            أضف
          </button>
        </form>
      )}
      {compact && answers.length > 2 && (
        <Link to="/community?tab=weekly" className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-aqua-ink underline-offset-4 hover:underline">
          كل الإجابات ({answers.length})
        </Link>
      )}
    </section>
  )
}
