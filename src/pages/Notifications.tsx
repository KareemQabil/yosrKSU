import { Bell, ChevronLeft, MessageSquareText } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, cx, EmptyState, PageTitle, Segmented } from '../components/ui'
import type { AppNotification } from '../data/types'
import { relative } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'

type Tab = 'general' | 'care'

function Row({ n }: { n: AppNotification }) {
  const body = (
    <span className={cx('flex min-h-18 items-center gap-3 px-4 py-4', !n.read && 'bg-ksu-50/70')}>
      <span className={cx('grid size-10 shrink-0 place-items-center rounded-full', n.kind === 'care' ? 'bg-accent/12 text-accent-ink' : 'bg-bad-50 text-bad-ink')} aria-hidden>
        {n.kind === 'care' ? <MessageSquareText size={19} /> : <Bell size={19} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cx('block text-sm leading-relaxed', !n.read && 'font-bold')}>{n.text}</span>
        <span className="mt-0.5 block text-xs text-muted">{relative(n.at)}</span>
      </span>
      {!n.read && (
        <>
          <span className="size-2.5 shrink-0 rounded-full bg-accent" aria-hidden />
          <span className="sr-only">غير مقروء</span>
        </>
      )}
      {n.link && <ChevronLeft size={16} className="shrink-0 text-muted" aria-hidden />}
    </span>
  )
  return n.link ? (
    <Link to={n.link} className="block transition hover:bg-ink/[0.03] focus-visible:rounded-none focus-visible:outline-offset-[-3px]">
      {body}
    </Link>
  ) : (
    body
  )
}

export default function Notifications() {
  const { notifications, unread, markRead } = useStore()
  const toast = useToast()
  const [tab, setTab] = useState<Tab>('general')
  const list = notifications.filter((n) => n.kind === tab)

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle
        title="الإشعارات"
        action={
          unread[tab] > 0 ? (
            <button
              onClick={() => {
                markRead(tab)
                toast('تم تعليم الكل كمقروء')
              }}
              className="min-h-11 rounded-full px-3 text-sm font-bold text-ksu-ink hover:bg-ksu-50"
            >
              تعليم الكل كمقروء
            </button>
          ) : undefined
        }
      />
      <Segmented<Tab>
        label="نوع الإشعارات"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'general', label: 'التنبيهات', count: unread.general || undefined },
          { value: 'care', label: 'العناية بالمستفيدين', count: unread.care || undefined },
        ]}
      />
      <div className="mt-5">
        {list.length === 0 ? (
          <EmptyState icon={<Bell size={28} />} title="لا توجد إشعارات" />
        ) : (
          <Card as="ul" className="divide-y divide-ink/5 overflow-hidden">
            {list.map((n) => (
              <li key={n.id}>
                <Row n={n} />
              </li>
            ))}
          </Card>
        )}
      </div>
    </div>
  )
}
