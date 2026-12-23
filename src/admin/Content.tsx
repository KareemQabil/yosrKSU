import { Plus } from 'lucide-react'
import { useState } from 'react'
import { AudienceOptions } from '../components/AudienceOptions'
import { PollResults } from '../components/PollCard'
import { nAnswers } from '../components/Weekly'
import { actionCls, Btn, Check, ConfirmBtn, cx, EmptyState, Field, inputCls, List, PageTitle, Segmented, Sheet } from '../components/ui'
import type { Alert, Post, PostType } from '../data/types'
import { fmtDay, fmtTime, relative } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'
import { postLabel, safeLink } from '../pages/News'

type Filter = 'all' | PostType | 'draft'

export function Posts() {
  const { posts, run } = useStore()
  const toast = useToast()
  const [filter, setFilter] = useState<Filter>('all')
  const [editing, setEditing] = useState<Post | 'new' | null>(null)
  const list = posts.filter((p) => filter === 'all' || (filter === 'draft' ? !p.published : p.type === filter)).sort((a, b) => b.at.localeCompare(a.at))
  return (
    <>
      <PageTitle
        back={false}
        title="المحتوى"
        subtitle="الأخبار والإعلانات والأنشطة"
        action={
          <button onClick={() => setEditing('new')} className={actionCls}>
            <Plus size={18} aria-hidden /> منشور
          </button>
        }
      />
      <Segmented<Filter>
        label="تصفية المحتوى"
        value={filter}
        onChange={setFilter}
        items={[
          { value: 'all', label: 'الكل' },
          { value: 'news', label: 'أخبار' },
          { value: 'announcement', label: 'إعلانات' },
          { value: 'activity', label: 'أنشطة' },
          { value: 'draft', label: 'مسودات' },
        ]}
      />
      <div className="mt-4">
        {list.length ? (
          <List>
            {list.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-2 py-3">
                <div className="min-w-0 flex-1 basis-64 py-1">
                  <p className="leading-relaxed font-semibold">{p.title}</p>
                  <p className="text-xs text-muted">
                    <span className={p.published ? 'text-ok-ink' : 'text-warn-ink'}>{p.published ? 'منشور' : 'مسودة'}</span> · {postLabel[p.type]} · {relative(p.at)}
                    {p.pinned && ' · مثبّت'}
                    {p.type === 'activity' && p.startsAt && ` · ${fmtDay(p.startsAt)} ${fmtTime(p.startsAt)} · المسجّلون: ${p.joined ?? 0}${p.capacity ? ` من ${p.capacity}` : ''}`}
                  </p>
                </div>
                <button onClick={() => setEditing(p)} className="min-h-11 rounded-xl px-3 text-sm font-semibold hover:bg-ink/5">
                  تعديل
                </button>
                <ConfirmBtn
                  confirm="تأكيد الحذف"
                  onConfirm={() => {
                    run((api) => api.deletePost(p.id))
                    toast('حُذف المنشور')
                  }}
                >
                  حذف
                </ConfirmBtn>
              </li>
            ))}
          </List>
        ) : (
          <EmptyState title="لا يوجد محتوى هنا" />
        )}
      </div>
      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'منشور جديد' : 'تعديل المنشور'}>
        {editing && (
          <PostForm
            post={editing === 'new' ? undefined : editing}
            onSave={(p, notify) => {
              run((api) => api.savePost(p, notify))
              setEditing(null)
              toast(p.published ? 'المنشور ظاهر للطلاب الآن' : 'حُفظت المسودة')
            }}
          />
        )}
      </Sheet>
    </>
  )
}

/** ISO → قيمة datetime-local بالتوقيت المحلي */
const toLocal = (iso?: string) => {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

function PostForm({ post, onSave }: { post?: Post; onSave: (p: Omit<Post, 'id' | 'at'> & { id?: number }, notify: boolean) => void }) {
  const [type, setType] = useState<PostType>(post?.type ?? 'news')
  const [title, setTitle] = useState(post?.title ?? '')
  const [body, setBody] = useState(post?.body ?? '')
  const [link, setLink] = useState(post?.link ?? '')
  const [startsAt, setStartsAt] = useState(toLocal(post?.startsAt))
  const [place, setPlace] = useState(post?.place ?? '')
  const [capacity, setCapacity] = useState(post?.capacity ? String(post.capacity) : '')
  const [pinned, setPinned] = useState(!!post?.pinned)
  const [notify, setNotify] = useState(!post)
  const [tried, setTried] = useState(false)
  const activity = type === 'activity'
  const errors = {
    title: !title.trim() && 'اكتب عنوانًا',
    body: !body.trim() && 'اكتب نص المنشور',
    link: !!link.trim() && !safeLink(link.trim()) && 'الرابط يجب أن يبدأ بـ https://',
    startsAt: activity && !startsAt && 'حدّد موعد النشاط',
    capacity: activity && !!capacity && !(Number.isInteger(+capacity) && +capacity >= Math.max(1, post?.joined ?? 0)) && `أدخل عددًا صحيحًا لا يقل عن ${Math.max(1, post?.joined ?? 0)}`,
  }
  const save = (published: boolean) => {
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    onSave(
      {
        id: post?.id,
        type,
        title: title.trim(),
        body: body.trim(),
        link: link.trim() || undefined,
        pinned: !activity && pinned,
        published,
        startsAt: activity ? new Date(startsAt).toISOString() : undefined,
        place: activity ? place.trim() : undefined,
        capacity: activity && capacity ? +capacity : undefined,
      },
      notify,
    )
  }
  return (
    <form
      noValidate
      className="space-y-5 pb-4"
      onSubmit={(e) => {
        e.preventDefault()
        save(true)
      }}
    >
      <Field label="النوع">
        {(p) => (
          <select {...p} value={type} onChange={(e) => setType(e.target.value as PostType)}>
            {(Object.keys(postLabel) as PostType[]).map((t) => (
              <option key={t} value={t}>
                {postLabel[t]}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="العنوان" error={tried && errors.title}>
        {(p) => <input {...p} maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} />}
      </Field>
      <Field label="النص" error={tried && errors.body}>
        {(p) => <textarea {...p} rows={5} className={cx(p.className, 'py-3')} value={body} onChange={(e) => setBody(e.target.value)} />}
      </Field>
      {activity && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="الموعد" error={tried && errors.startsAt}>
            {(p) => <input {...p} type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />}
          </Field>
          <Field label="عدد المقاعد (اختياري)" error={tried && errors.capacity}>
            {(p) => <input {...p} type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value)} />}
          </Field>
          <Field label="المكان">{(p) => <input {...p} value={place} onChange={(e) => setPlace(e.target.value)} />}</Field>
        </div>
      )}
      <Field label="رابط خارجي (اختياري)" error={tried && errors.link}>
        {(p) => <input {...p} type="url" dir="ltr" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />}
      </Field>
      <div>
        {!activity && <Check label="تثبيت أعلى الأخبار" checked={pinned} onChange={setPinned} />}
        <Check label="إرسال إشعار لجميع الطلاب عند النشر" checked={notify} onChange={setNotify} />
      </div>
      <div className="flex gap-3">
        <Btn type="submit" className="flex-1">
          {post?.published ? 'حفظ التعديلات' : 'نشر'}
        </Btn>
        <Btn type="button" tone="ghost" className="flex-1" onClick={() => save(false)}>
          {post?.published ? 'إلغاء النشر' : 'حفظ كمسودة'}
        </Btn>
      </div>
    </form>
  )
}

export function Alerts() {
  const { alerts, run } = useStore()
  const toast = useToast()
  const [text, setText] = useState('')
  const [level, setLevel] = useState<Alert['level']>('info')
  const [audience, setAudience] = useState('')
  const [tried, setTried] = useState(false)
  return (
    <>
      <PageTitle back={false} title="التنبيهات المهمة" subtitle="شريط أعلى كل صفحة مع إشعار، للجميع أو لكلية أو بلد" />
      <form
        noValidate
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          setTried(true)
          if (!text.trim()) return
          run((api) => api.sendAlert(text.trim(), level, audience || undefined))
          setText('')
          setTried(false)
          toast(audience ? `وصل التنبيه إلى طلاب ${audience}` : 'وصل التنبيه إلى جميع الطلاب')
        }}
      >
        <Field label="نص التنبيه" error={tried && !text.trim() && 'اكتب نص التنبيه'} hint={`${text.length} من 200`}>
          {(p) => <textarea {...p} rows={3} maxLength={200} className={cx(p.className, 'py-3')} value={text} onChange={(e) => setText(e.target.value)} />}
        </Field>
        <Field label="الأهمية">
          {(p) => (
            <select {...p} value={level} onChange={(e) => setLevel(e.target.value as Alert['level'])}>
              <option value="info">تنبيه عادي</option>
              <option value="urgent">مهم وعاجل</option>
            </select>
          )}
        </Field>
        <Field label="يصل إلى">
          {(p) => (
            <select {...p} value={audience} onChange={(e) => setAudience(e.target.value)}>
              <option value="">جميع الطلاب</option>
              <AudienceOptions />
            </select>
          )}
        </Field>
        <Btn type="submit">{audience ? `إرسال إلى طلاب ${audience}` : 'إرسال للجميع'}</Btn>
      </form>
      <h2 className="mt-10 mb-3 text-lg font-bold">التنبيهات السابقة</h2>
      <List>
        {alerts.map((a) => (
          <li key={a.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="leading-relaxed">{a.text}</p>
              <p className="text-xs text-muted">
                <span className={a.active ? 'text-ok-ink' : ''}>{a.active ? 'ظاهر الآن' : 'انتهى'}</span> · {a.level === 'urgent' ? 'مهم' : 'عادي'} · {a.audience ?? 'الجميع'} · {relative(a.at)}
              </p>
            </div>
            {a.active && (
              <button onClick={() => run((api) => api.endAlert(a.id))} className="min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold hover:bg-ink/5">
                إنهاء
              </button>
            )}
          </li>
        ))}
      </List>
    </>
  )
}

function WeeklyAdmin() {
  const { weekly, run } = useStore()
  const toast = useToast()
  const [text, setText] = useState('')
  const current = weekly.find((w) => w.active)
  return (
    <section className="mb-12">
      <h2 className="mb-1 text-lg font-bold">سؤال الأسبوع</h2>
      <p className="mb-4 text-sm leading-relaxed text-muted">سؤال من يوم الطالب يُجاب في سطر وتفيد إجاباته غيره، مثل: أين تذاكر حين تكون المكتبة ممتلئة؟</p>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          run((api) => api.createWeekly(text.trim()))
          setText('')
          toast('نُشر سؤال الأسبوع')
        }}
      >
        <input aria-label="سؤال الأسبوع الجديد" placeholder="اكتب السؤال الجديد" maxLength={120} className={cx(inputCls, 'min-w-0')} value={text} onChange={(e) => setText(e.target.value)} />
        <Btn type="submit" disabled={!text.trim()} className="shrink-0">
          نشر
        </Btn>
      </form>
      {current && (
        <div className="mt-5 rounded-card bg-aqua p-5">
          <h3 className="font-semibold">{current.text}</h3>
          <p className="text-xs text-ink/75">{nAnswers(current.answers.length)}</p>
          <ul className="mt-2 divide-y divide-ink/8">
            {current.answers.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-1 text-sm">
                <span className={cx('min-w-0 flex-1', a.hidden && 'line-through')}>
                  {a.text} <span className="text-xs text-ink/75">({a.author})</span>
                </span>
                <button onClick={() => run((api) => api.hideWeeklyAnswer(current.id, a.id, !a.hidden))} className="min-h-11 shrink-0 rounded-xl px-3 font-semibold hover:bg-ink/5">
                  {a.hidden ? 'إظهار' : 'إخفاء'}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export function Polls() {
  const { polls, run } = useStore()
  const toast = useToast()
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', '', ''])
  const [tried, setTried] = useState(false)
  const filled = [...new Set(options.map((o) => o.trim()).filter(Boolean))]
  return (
    <>
      <PageTitle back={false} title="الأسئلة والاستطلاعات" subtitle="يظهر سؤال واحد واستطلاع واحد في الصفحة الرئيسية. الجديد يغلق السابق." />
      <WeeklyAdmin />
      <h2 className="mb-4 text-lg font-bold">استطلاع جديد</h2>
      <form
        noValidate
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          setTried(true)
          if (!question.trim() || filled.length < 2) return
          run((api) => api.createPoll(question.trim(), filled))
          setQuestion('')
          setOptions(['', '', ''])
          setTried(false)
          toast('نُشر الاستطلاع')
        }}
      >
        <Field label="السؤال" error={tried && !question.trim() && 'اكتب السؤال'}>
          {(p) => <input {...p} maxLength={120} value={question} onChange={(e) => setQuestion(e.target.value)} />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          {options.map((o, i) => (
            <Field key={i} label={`الخيار ${i + 1}`} error={tried && i === 0 && filled.length < 2 && 'أدخل خيارين مختلفين على الأقل'}>
              {(p) => <input {...p} maxLength={60} value={o} onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))} />}
            </Field>
          ))}
        </div>
        <div className="flex gap-3">
          <Btn type="submit">نشر الاستطلاع</Btn>
          {options.length < 6 && (
            <Btn type="button" tone="ghost" onClick={() => setOptions([...options, ''])}>
              <Plus size={18} aria-hidden /> خيار
            </Btn>
          )}
        </div>
      </form>
      <h2 className="mt-10 mb-3 text-lg font-bold">النتائج</h2>
      <ul className="space-y-4">
        {polls.map((p) => (
          <li key={p.id} className={cx('rounded-card p-5', p.active ? 'bg-azure' : 'shadow-soft')}>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="font-semibold">{p.question}</h3>
              {p.active ? (
                <button onClick={() => run((api) => api.closePoll(p.id))} className="min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold hover:bg-ink/5">
                  إغلاق
                </button>
              ) : (
                <span className="text-xs text-muted">مغلق</span>
              )}
            </div>
            <PollResults poll={{ ...p, myVote: undefined }} />
          </li>
        ))}
      </ul>
    </>
  )
}
