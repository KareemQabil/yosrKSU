import { ExternalLink, Newspaper, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { EmptyState, inputCls, PageTitle, Pop, Segmented, cx } from '../components/ui'
import type { Post } from '../data/types'
import { fmtDate, relative } from '../lib/format'
import { useStore } from '../lib/store'

type Tab = 'all' | 'news' | 'announcement'
export const postLabel = { news: 'خبر', announcement: 'إعلان', activity: 'نشاط' }

/** المثبّت أولاً ثم الأحدث */
export const byNewest = (a: Post, b: Post) => Number(!!b.pinned) - Number(!!a.pinned) || b.at.localeCompare(a.at)

export function PostRow({ p, i }: { p: Post; i?: number }) {
  return (
    <Pop i={i}>
      <Link
        to={`/news/${p.id}`}
        className={cx('block rounded-card p-5 transition hover:-translate-y-0.5 active:scale-[0.98]', p.pinned ? 'tone-deep' : 'bg-card shadow-soft')}
      >
        <span className={cx('text-xs', p.pinned ? 'font-semibold text-[#a9defa]' : 'text-muted')}>
          {postLabel[p.type]} · {relative(p.at)}
          {p.pinned && ' · مثبّت'}
        </span>
        <span className="mt-1 block leading-relaxed font-semibold">{p.title}</span>
        <span className="mt-0.5 line-clamp-2 text-sm text-ink/75">{p.body}</span>
      </Link>
    </Pop>
  )
}

export default function News() {
  const { posts } = useStore()
  const [tab, setTab] = useState<Tab>('all')
  const [q, setQ] = useState('')
  const all = posts.filter((p) => p.published && p.type !== 'activity')
  const s = q.trim()
  const list = all.filter((p) => (tab === 'all' || p.type === tab) && (!s || `${p.title} ${p.body}`.includes(s))).sort(byNewest)
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle section="news"
        title="الأخبار والإعلانات" />
      <div className="relative mb-4">
        <Search size={18} className="absolute top-1/2 right-4 -translate-y-1/2 text-muted" aria-hidden />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث في الأخبار" placeholder="ابحث في الأخبار" className={cx(inputCls, 'ps-11')} />
      </div>
      <Segmented<Tab>
        label="نوع المحتوى"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'all', label: 'الكل' },
          { value: 'news', label: 'أخبار' },
          { value: 'announcement', label: 'إعلانات' },
        ]}
      />
      {list.length ? (
        <ul className="mt-4 space-y-3">
          {list.map((p, i) => (
            <PostRow key={p.id} p={p} i={i} />
          ))}
        </ul>
      ) : (
        <EmptyState icon={<Newspaper size={28} />} title={s ? 'لا توجد نتائج' : 'لا يوجد محتوى بعد'} />
      )}
    </div>
  )
}

/** الروابط يكتبها المشرف؛ نقبل https فقط */
export const safeLink = (url?: string) => (url && /^https:\/\/[^\s]+$/i.test(url) ? url : undefined)

export function PostBody({ p }: { p: Post }) {
  const href = safeLink(p.link)
  return (
    <>
      <p className="text-[17px] leading-loose whitespace-pre-line">{p.body}</p>
      {href && (
        <a href={href} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-ksu-ink underline underline-offset-4">
          فتح الرابط <ExternalLink size={16} aria-hidden />
        </a>
      )}
    </>
  )
}

export function NewsPost() {
  const { id } = useParams()
  const { posts } = useStore()
  const p = posts.find((x) => String(x.id) === id && x.published && x.type !== 'activity')
  if (!p) return <Navigate to="/news" replace />
  return (
    <article className="mx-auto max-w-2xl">
      <PageTitle title={p.title} subtitle={`${postLabel[p.type]} · ${fmtDate(p.at)}`} />
      <PostBody p={p} />
    </article>
  )
}
