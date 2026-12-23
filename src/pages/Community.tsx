import { motion } from 'motion/react'
import { CircleCheck, Flag, Heart, Lock, Plus, Send } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { actionCls, Avatar, Btn, ConfirmBtn, cx, EmptyState, Field, inputCls, PageTitle, Pop, SectionTitle, Tick, Segmented, Sheet } from '../components/ui'
import { nAnswers, WeeklyCard } from '../components/Weekly'
import { audiences, topicCategories } from '../data/community'
import type { PersonalInfo, Student, Topic } from '../data/types'
import { nReplies, relative } from '../lib/format'
import { celebrate } from '../lib/celebrate'
import { useStore } from '../lib/store'
import { matches } from '../lib/text'
import { useToast } from '../lib/toast'
import { Meetups, openMeetups } from './Meetups'

export const lastActivity = (t: Topic) => t.replies.filter((r) => !r.hidden).at(-1)?.at ?? t.at

const isMine = (t: Topic) => !!t.mine || t.replies.some((r) => r.mine)
const answers = (t: Topic) => t.replies.filter((r) => !r.hidden)

/** أسئلة بلا رد موجهة لكلية الطالب أو بلده: هو أقرب من يعرف جوابها */
export const canHelpWith = (topics: Topic[], student?: Student, personal?: PersonalInfo) =>
  topics.filter((t) => t.audience && !t.hidden && !t.locked && !isMine(t) && !answers(t).length && (t.audience === personal?.country || !!student?.college.includes(t.audience)))

const tabs = ['topics', 'meetups', 'weekly'] as const
type Tab = (typeof tabs)[number]

export default function Community() {
  const { topics, meetups, weekly } = useStore()
  const [params, setParams] = useSearchParams()
  const [compose, setCompose] = useState(false)
  const tab = tabs.find((t) => t === params.get('tab')) ?? 'topics'
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle
        section="community"
        title="المنتدى"
        subtitle="اسأل من مرّ بنفس الموقف، وجاوب بما تعرفه"
        action={
          tab === 'topics' && (
            <button onClick={() => setCompose(true)} className={actionCls}>
              <Plus size={18} aria-hidden /> موضوع
            </button>
          )
        }
      />
      <Segmented<Tab>
        label="أقسام المجتمع"
        value={tab}
        onChange={(t) => setParams(t === 'topics' ? {} : { tab: t }, { replace: true })}
        items={[
          { value: 'topics', label: 'النقاشات', count: topics.filter((t) => !t.hidden).length },
          { value: 'meetups', label: 'اللقاءات', count: openMeetups(meetups).length },
          { value: 'weekly', label: 'سؤال الأسبوع' },
        ]}
      />
      {tab === 'topics' && <Topics compose={compose} setCompose={setCompose} />}
      {tab === 'meetups' && <Meetups />}
      {tab === 'weekly' && (
        <div className="mt-5 space-y-4">
          {weekly.filter((w) => w.active).map((w) => (
            <WeeklyCard key={w.id} w={w} />
          ))}
          <h2 className="pt-4 text-lg font-bold">أسئلة سابقة</h2>
          {weekly.filter((w) => !w.active).map((w) => (
            <details key={w.id} className="rounded-card bg-card shadow-soft">
              <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-5 py-3 font-semibold">
                {w.text} <span className="shrink-0 text-xs font-medium text-muted">{nAnswers(w.answers.filter((a) => !a.hidden).length)}</span>
              </summary>
              <div className="px-3 pb-3">
                <WeeklyCard w={w} />
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}

function Topics({ compose, setCompose }: { compose: boolean; setCompose: (v: boolean) => void }) {
  const { topics, student, personal, run } = useStore()
  const navigate = useNavigate()
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const s = q.trim()
  const help = canHelpWith(topics, student, personal)
  const inCat = (t: Topic) => cat === 'all' || (cat === 'mine' ? isMine(t) : cat === 'open' ? !answers(t).length && !t.locked : t.category === cat)
  const list = topics
    .filter((t) => !t.hidden && inCat(t) && (!s || matches(`${t.title} ${t.body}`, s)))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || lastActivity(b).localeCompare(lastActivity(a)))

  return (
    <>
      {help.length > 0 && !s && cat === 'all' && (
        <section className="mt-5 rounded-card bg-sky p-5" aria-labelledby="help">
          <h2 id="help" className="font-bold text-ksu-ink">
            غالبًا تعرف الجواب
          </h2>
          <ul className="mt-2 space-y-2">
            {help.slice(0, 2).map((t) => (
              <li key={t.id}>
                <Link to={`/community/${t.id}`} className="flex min-h-14 items-center gap-3 rounded-2xl bg-card px-4 py-3 transition active:scale-[0.98]">
                  <span className="min-w-0 flex-1">
                    <span className="block leading-relaxed font-semibold">{t.title}</span>
                    <span className="text-xs text-muted">
                      {t.author} يسأل طلاب {t.audience}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-ksu-ink">جاوب</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث في المنتدى" placeholder="ابحث قبل أن تسأل" className={cx(inputCls, 'mt-5 mb-4')} />
      <Segmented
        label="تصفية النقاشات"
        value={cat}
        onChange={setCat}
        items={[{ value: 'all', label: 'الكل' }, { value: 'open', label: 'بلا رد' }, { value: 'mine', label: 'مشاركاتي' }, ...topicCategories.map((c) => ({ value: c, label: c }))]}
      />
      {list.length ? (
        <ul className="mt-4 space-y-3">
          {list.map((t, i) => (
            <Pop key={t.id} i={i}>
              <Link to={`/community/${t.id}`} className={cx('flex gap-4 rounded-card p-5 transition hover:-translate-y-0.5 active:scale-[0.98]', t.pinned ? 'bg-azure' : 'bg-card shadow-soft')}>
                <Avatar name={t.author} />
                <span className="min-w-0 flex-1">
                  <span className="text-xs text-ink/75">
                    {t.category} · {t.author}
                    {t.pinned && ' · مثبّت'}
                  </span>
                  <span className="mt-1 block leading-relaxed font-semibold">{t.title}</span>
                  <span className="mt-1 flex flex-wrap gap-x-3 text-xs text-ink/75">
                    {t.answerId && (
                      <span className="inline-flex items-center gap-1 font-bold text-ok-ink">
                        <CircleCheck size={13} aria-hidden /> وُجد الحل
                      </span>
                    )}
                    <span>{nReplies(answers(t).length)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Heart size={13} aria-hidden /> <span className="sr-only">إعجاب</span> {t.likes}
                    </span>
                    <span>{relative(lastActivity(t))}</span>
                  </span>
                </span>
              </Link>
            </Pop>
          ))}
        </ul>
      ) : (
        <EmptyState pose={s ? 'think' : 'sleep'} title={s ? 'لا توجد نتائج' : 'لا توجد مواضيع هنا'} text={s ? 'جرّب كلمة أخرى أو اطرح سؤالك كموضوع جديد.' : undefined} />
      )}
      <Sheet open={compose} onClose={() => setCompose(false)} title="موضوع جديد">
        <TopicForm
          initial={topicCategories.includes(cat) ? cat : topicCategories[0]}
          onSubmit={(t) => {
            const topic = run((api) => api.createTopic(t))
            setCompose(false)
            navigate(`/community/${topic.id}`)
          }}
        />
      </Sheet>
    </>
  )
}

function TopicForm({ initial, onSubmit }: { initial: string; onSubmit: (t: Pick<Topic, 'category' | 'title' | 'body' | 'audience'>) => void }) {
  const [category, setCategory] = useState(initial)
  const [audience, setAudience] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tried, setTried] = useState(false)
  return (
    <form
      noValidate
      className="space-y-5 pb-4"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (title.trim() && body.trim()) onSubmit({ category, title: title.trim(), body: body.trim(), audience: audience || undefined })
      }}
    >
      <Field label="القسم">
        {(p) => (
          <select {...p} value={category} onChange={(e) => setCategory(e.target.value)}>
            {topicCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        )}
      </Field>
      <Field label="العنوان" error={tried && !title.trim() && 'اكتب عنوانًا للموضوع'}>
        {(p) => <input {...p} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />}
      </Field>
      <Field label="التفاصيل" error={tried && !body.trim() && 'اكتب تفاصيل الموضوع'} hint="لا تنشر رقم الإقامة أو الجواز أو أي بيانات خاصة.">
        {(p) => <textarea {...p} rows={5} maxLength={3000} className={cx(p.className, 'py-3')} value={body} onChange={(e) => setBody(e.target.value)} />}
      </Field>
      <Field label="من يعرف الجواب غالبًا؟" hint="يظهر سؤالك لهم أولًا، ويبقى متاحًا للجميع.">
        {(p) => (
          <select {...p} value={audience} onChange={(e) => setAudience(e.target.value)}>
            <option value="">أي طالب</option>
            {Object.entries(audiences).map(([label, list]) => (
              <optgroup key={label} label={label}>
                {list.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </optgroup>
            ))}
          </select>
        )}
      </Field>
      <Btn type="submit" className="w-full">
        نشر الموضوع
      </Btn>
    </form>
  )
}

function ReportBtn({ reported, onReport }: { reported?: boolean; onReport: () => void }) {
  return (
    <button disabled={reported} onClick={onReport} className="inline-flex min-h-11 items-center gap-1.5 text-xs text-muted hover:text-ink disabled:hover:text-muted">
      <Flag size={14} aria-hidden /> {reported ? 'تم الإبلاغ' : 'إبلاغ'}
    </button>
  )
}

export function TopicPage() {
  const { id } = useParams()
  const { topics, run } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const t = topics.find((x) => String(x.id) === id && !x.hidden)
  if (!t) return <Navigate to="/community" replace />
  // الحل أولًا حتى لا يبحث عنه القارئ بين الردود
  const replies = answers(t).sort((a, b) => Number(b.id === t.answerId) - Number(a.id === t.answerId))
  const report = (replyId?: number) => {
    run((api) => api.report(t.id, replyId))
    toast('وصل بلاغك إلى المشرفين')
  }

  return (
    <div className="mx-auto max-w-2xl">
      <article>
        <PageTitle title={t.title} subtitle={`${t.category} · ${t.author} · ${relative(t.at)}`} />
        <p className="text-[17px] leading-loose whitespace-pre-line">{t.body}</p>
        <div className="mt-4 flex items-center gap-5">
          <button
            onClick={(e) => {
              if (!t.liked) celebrate(e.currentTarget, 10)
              run((api) => api.toggleLike(t.id))
            }}
            aria-pressed={!!t.liked}
            aria-label={`إعجاب، ${t.likes}`}
            className={cx('inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold tabular-nums', t.liked ? 'text-ksu-ink' : 'text-muted hover:text-ink')}
          >
            <motion.span key={String(t.liked)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 9 }}>
              <Heart size={20} className={t.liked ? 'fill-current' : ''} aria-hidden />
            </motion.span>
            <Tick n={t.likes} />
          </button>
          {t.mine ? (
            <ConfirmBtn
              confirm="تأكيد حذف الموضوع"
              onConfirm={() => {
                run((api) => api.deleteTopic(t.id))
                toast('حُذف الموضوع')
                navigate('/community', { replace: true })
              }}
            >
              حذف
            </ConfirmBtn>
          ) : (
            <ReportBtn reported={t.reported} onReport={() => report()} />
          )}
        </div>
      </article>

      <section className="mt-10">
        <SectionTitle>{nReplies(replies.length)}</SectionTitle>
        <ul className="space-y-4 pb-4">
          {replies.map((r, i) => (
            <Pop key={r.id} i={i} className="flex gap-3">
              <Avatar name={r.author} size="sm" />
              <div className={cx('min-w-0 rounded-card rounded-ts-md px-4 py-3', r.staff ? 'bg-sky' : r.mine ? 'bg-azure' : 'bg-card shadow-soft')}>
              <div className="flex items-center gap-2 text-sm">
                <b className={cx(r.staff && 'text-ksu-ink')}>{r.author}</b>
                <span className="text-xs text-ink/75">{relative(r.at)}</span>
              </div>
              <p className="mt-1 leading-relaxed whitespace-pre-line">{r.text}</p>
              {r.id === t.answerId && (
                <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-ok-ink">
                  <CircleCheck size={16} aria-hidden /> هذا ما حلّ المشكلة
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-4">
                {t.mine && !r.mine && (
                  <button
                    aria-pressed={r.id === t.answerId}
                    onClick={(e) => {
                      if (r.id !== t.answerId) celebrate(e.currentTarget, 16)
                      run((api) => api.acceptAnswer(t.id, r.id))
                    }}
                    className="min-h-11 text-sm font-semibold text-ksu-ink underline-offset-4 hover:underline"
                  >
                    {r.id === t.answerId ? 'إلغاء الاختيار' : 'هذا حلّ مشكلتي'}
                  </button>
                )}
                {!r.mine && !r.staff && <ReportBtn reported={r.reported} onReport={() => report(r.id)} />}
              </div>
              </div>
            </Pop>
          ))}
        </ul>
        {t.locked ? (
          <p className="flex items-center gap-2 border-t border-ink/8 py-5 text-sm text-muted">
            <Lock size={16} aria-hidden /> أغلق المشرف الردود على هذا الموضوع.
          </p>
        ) : (
          <form
            className="mt-2 flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (!text.trim()) return
              run((api) => api.reply(t.id, text.trim()))
              setText('')
            }}
          >
            <textarea rows={2} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} aria-label="اكتب ردًا" placeholder="اكتب ردًا" className={cx(inputCls, 'py-3')} />
            <button disabled={!text.trim()} aria-label="إرسال الرد" className="grid size-12 shrink-0 place-items-center rounded-xl bg-ksu text-white disabled:opacity-40">
              <Send size={18} className="-scale-x-100" aria-hidden />
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
