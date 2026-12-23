import { motion } from 'motion/react'
import type { Poll } from '../data/types'
import { nVotes } from '../lib/format'
import { celebrate } from '../lib/celebrate'
import { useStore } from '../lib/store'
import { cx } from './ui'
import { Yosr } from './Yosr'

/** النتائج تظهر بعد التصويت حتى لا تؤثر على رأي الطالب */
export function PollCard({ poll }: { poll: Poll }) {
  const { run } = useStore()
  const voted = poll.myVote !== undefined
  return (
    <section className="rounded-card bg-azure p-5">
      <div className="mb-3 flex items-center gap-3">
        <Yosr pose={voted ? 'celebrate' : 'think'} className="h-16 shrink-0" />
        <h2 className="text-lg font-bold text-ksu-ink">{poll.question}</h2>
      </div>
      {voted ? (
        <PollResults poll={poll} />
      ) : (
        <div className="space-y-2">
          {poll.options.map((o, i) => (
            <button key={i} onClick={(e) => {
                celebrate(e.currentTarget)
                run((api) => api.votePoll(poll.id, i))
              }} className="min-h-12 w-full rounded-xl bg-card px-4 text-start text-sm font-semibold transition hover:-translate-y-0.5 hover:rotate-[-0.6deg] active:scale-95">
              {o.label}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

export function PollResults({ poll }: { poll: Poll }) {
  const total = poll.options.reduce((n, o) => n + o.votes, 0)
  return (
    <div>
      <ul className="space-y-3">
        {poll.options.map((o, i) => {
          const pct = total ? Math.round((o.votes / total) * 100) : 0
          const mine = poll.myVote === i
          return (
            <li key={i} className="text-sm">
              <div className="mb-1.5 flex justify-between gap-3">
                <span className={cx(mine && 'font-bold')}>
                  {o.label}
                  {mine && <span className="font-medium text-ink/75"> (اختيارك)</span>}
                </span>
                <span className="text-ink/75 tabular-nums">{pct}%</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-ink/8" aria-hidden>
                <motion.div className={cx('h-full rounded-full', mine ? 'bg-azure-ink' : 'bg-ink/35')} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ type: 'spring', bounce: 0.35, duration: 0.9, delay: i * 0.08 }} />
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-xs text-ink/75">{nVotes(total)}</p>
    </div>
  )
}
