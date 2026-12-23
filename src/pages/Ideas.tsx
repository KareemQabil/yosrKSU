import { ChevronUp, Lightbulb, Plus } from 'lucide-react'
import { useState } from 'react'
import { actionCls, Btn, cx, EmptyState, Field, PageTitle, Pop, Segmented, Sheet, Tick } from '../components/ui'
import type { IdeaStatus } from '../data/types'
import { relative } from '../lib/format'
import { celebrate } from '../lib/celebrate'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'

export const ideaStatus: Record<IdeaStatus, { label: string; cls: string }> = {
  new: { label: 'جديدة', cls: 'text-muted' },
  reviewing: { label: 'قيد الدراسة', cls: 'text-warn-ink' },
  done: { label: 'اعتُمدت', cls: 'text-ok-ink' },
  declined: { label: 'لن تُنفّذ حاليًا', cls: 'text-muted' },
}

export default function Ideas() {
  const { ideas, run } = useStore()
  const toast = useToast()
  const [sort, setSort] = useState<'top' | 'new'>('top')
  const [open, setOpen] = useState(false)
  const list = [...ideas].sort((a, b) => (sort === 'top' ? b.votes - a.votes : b.at.localeCompare(a.at)))
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle
        section="ideas"
        title="الأفكار"
        subtitle="اقترح ما يحسّن حياتك الجامعية وصوّت لما يهمك"
        action={
          <button onClick={() => setOpen(true)} className={actionCls}>
            <Plus size={18} aria-hidden /> فكرة
          </button>
        }
      />
      <Segmented
        label="ترتيب الأفكار"
        value={sort}
        onChange={setSort}
        items={[
          { value: 'top', label: 'الأعلى تصويتًا' },
          { value: 'new', label: 'الأحدث' },
        ]}
      />
      {list.length === 0 && <EmptyState icon={<Lightbulb size={28} />} title="لا توجد أفكار بعد" />}
      <ul className="mt-4 space-y-3">
        {list.map((i, n) => (
          <Pop key={i.id} i={n} className="flex gap-4 rounded-card bg-card p-5 shadow-soft">
            <button
              onClick={(e) => {
                if (!i.voted) celebrate(e.currentTarget, 14)
                run((api) => api.toggleVote(i.id))
              }}
              aria-pressed={!!i.voted}
              aria-label={`صوّت لفكرة ${i.title}، ${i.votes}`}
              className={cx('flex h-15 w-13 shrink-0 flex-col items-center justify-center rounded-xl text-sm font-bold transition active:scale-90', i.voted ? 'bg-ksu text-white' : 'bg-aqua text-aqua-ink hover:-translate-y-0.5')}
            >
              <ChevronUp size={18} aria-hidden /> <Tick n={i.votes} />
            </button>
            <div className="min-w-0 flex-1">
              <h2 className="leading-relaxed font-semibold">{i.title}</h2>
              <p className="mt-0.5 text-sm leading-relaxed text-muted">{i.body}</p>
              <p className="mt-2 text-xs text-muted">
                <span className={cx('font-semibold', ideaStatus[i.status].cls)}>{ideaStatus[i.status].label}</span> · {i.author} · {relative(i.at)}
              </p>
              {i.response && (
                <p className="mt-2 text-sm leading-relaxed">
                  <b>رد الإدارة:</b> {i.response}
                </p>
              )}
            </div>
          </Pop>
        ))}
      </ul>
      <Sheet open={open} onClose={() => setOpen(false)} title="فكرة جديدة">
        <IdeaForm
          onSubmit={(title, body) => {
            run((api) => api.createIdea(title, body))
            setOpen(false)
            setSort('new')
            toast('نُشرت فكرتك')
          }}
        />
      </Sheet>
    </div>
  )
}

function IdeaForm({ onSubmit }: { onSubmit: (title: string, body: string) => void }) {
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
        if (title.trim() && body.trim()) onSubmit(title.trim(), body.trim())
      }}
    >
      <Field label="الفكرة في جملة" error={tried && !title.trim() && 'اكتب الفكرة'}>
        {(p) => <input {...p} maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} />}
      </Field>
      <Field label="كيف ستفيد الطلاب؟" error={tried && !body.trim() && 'أضف توضيحًا قصيرًا'}>
        {(p) => <textarea {...p} rows={4} maxLength={1000} className={cx(p.className, 'py-3')} value={body} onChange={(e) => setBody(e.target.value)} />}
      </Field>
      <Btn type="submit" className="w-full">
        نشر الفكرة
      </Btn>
    </form>
  )
}
