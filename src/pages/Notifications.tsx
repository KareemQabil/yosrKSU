import { Bell, ChevronLeft, MessageSquareText } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, cx, EmptyState, PageTitle, Segmented } from '../components/ui'
import { relative } from '../lib/format'
import { useStore } from '../lib/store'

type Tab = 'general' | 'care'

export default function Notifications() {
  const { notifications, unread, markRead } = useStore()
  const [tab, setTab] = useState<Tab>('general')
  const list = notifications.filter((n) => n.kind === tab)

  return (
    <div>
      <PageTitle
        title="الإشعارات"
        action={
          unread[tab] > 0 ? (
            <button onClick={() => markRead(tab)} className="text-sm font-bold text-ksu">
              تعليم الكل كمقروء
            </button>
          ) : undefined
        }
      />
      <Segmented<Tab>
        value={tab}
        onChange={setTab}
        items={[
          { value: 'general', label: 'التنبيهات', count: unread.general || undefined },
          { value: 'care', label: 'العناية بالمستفيدين', count: unread.care || undefined },
        ]}
      />
      <div className="mt-4">
        {list.length === 0 ? (
          <EmptyState icon={<Bell size={28} />} title="لا توجد إشعارات" />
        ) : (
          <Card className="divide-y divide-black/5 overflow-hidden">
            {list.map((n) => {
              const body = (
                <div className={cx('flex items-center gap-3 px-4 py-4', !n.read && 'bg-ksu-50/60')}>
                  <span className={cx('grid size-10 shrink-0 place-items-center rounded-full', n.kind === 'care' ? 'bg-accent/10 text-accent' : 'bg-bad-50 text-bad')}>
                    {n.kind === 'care' ? <MessageSquareText size={19} /> : <Bell size={19} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={cx('text-sm leading-relaxed', !n.read && 'font-bold')}>{n.text}</div>
                    <div className="mt-0.5 text-xs text-muted">{relative(n.at)}</div>
                  </div>
                  {!n.read && <span className="size-2.5 shrink-0 rounded-full bg-accent" />}
                  {n.link && <ChevronLeft size={16} className="shrink-0 text-muted" />}
                </div>
              )
              return n.link ? (
                <Link key={n.id} to={n.link} className="block transition hover:bg-black/[0.02]">
                  {body}
                </Link>
              ) : (
                <div key={n.id}>{body}</div>
              )
            })}
          </Card>
        )}
      </div>
    </div>
  )
}
