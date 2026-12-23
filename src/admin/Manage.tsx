import { Download } from 'lucide-react'
import { useState } from 'react'
import { Btn, ConfirmBtn, cx, EmptyState, inputCls, List, PageTitle, Segmented } from '../components/ui'
import { depts, offices, perms, type OfficeId } from '../data/departments'
import { directory } from '../data/operations'
import type { Perm } from '../data/types'
import { daysUntil, deptStats, useAccess } from '../lib/access'
import { fmtDate, fmtDay, fmtTime, inDays, relative } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'

const rowBtn = 'min-h-11 rounded-xl bg-ink/5 px-4 text-sm font-semibold hover:bg-ink/10'

// ── المواعيد ───────────────────────────────────────────────────────

export function AppointmentsAdmin() {
  const { appointments, nameOf, isSuper } = useAccess()
  const { run } = useStore()
  const list = appointments.filter((a) => a.status === 'booked').sort((a, b) => a.at.localeCompare(b.at))
  const days = [...new Set(list.map((a) => fmtDay(a.at)))]
  return (
    <>
      <PageTitle back={false} title="المواعيد" subtitle="المواعيد المحجوزة مرتبة حسب اليوم" />
      {list.length === 0 && <EmptyState title="لا توجد مواعيد محجوزة" />}
      <div className="space-y-8">
        {days.map((day) => (
          <section key={day}>
            <h2 className="mb-2 font-bold text-ksu-ink">{day}</h2>
            <List>
              {list
                .filter((a) => fmtDay(a.at) === day)
                .map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                    <b className="w-20 shrink-0 tabular-nums">{fmtTime(a.at)}</b>
                    <span className="min-w-40 flex-1">
                      {/* موعد الإرشاد سري كطلبه: لا يظهر اسم الطالب وسببه إلا لإدارته */}
                      <span className="block font-semibold">{isSuper && a.dept === 'health' ? 'موعد سري' : nameOf(a)}</span>
                      <span className="text-sm text-muted">{isSuper ? (a.dept === 'health' ? depts[a.dept].name : `${depts[a.dept].name} · ${a.topic}`) : a.topic}</span>
                    </span>
                    {!isSuper && (
                      <span className="flex gap-1">
                        <button className={rowBtn} onClick={() => run((api) => api.setAppointment(a.id, 'attended'))}>
                          حضر
                        </button>
                        <ConfirmBtn confirm="تأكيد الإلغاء" onConfirm={() => run((api) => api.setAppointment(a.id, 'cancelled'))}>
                          إلغاء
                        </ConfirmBtn>
                      </span>
                    )}
                  </li>
                ))}
            </List>
          </section>
        ))}
      </div>
    </>
  )
}

// ── سجل الطلاب ─────────────────────────────────────────────────────

export function StudentsAdmin() {
  const { dept, isSuper } = useAccess()
  const { run } = useStore()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'soon' | 'all'>('all')
  const [reminded, setReminded] = useState<string[]>([])
  // الحد الأدنى من البيانات: تاريخ الإقامة للجوازات والمدير العام فقط
  const seesIqama = isSuper || dept === 'visa'
  const s = q.trim()
  const found = directory.filter((x) => !s || [x.name, x.id, x.country, x.college].some((v) => v.includes(s)))
  const soon = found.filter((x) => daysUntil(x.iqamaExpires) <= 60).sort((a, b) => a.iqamaExpires.localeCompare(b.iqamaExpires))
  const list = seesIqama && tab === 'soon' ? soon : found
  return (
    <>
      <PageTitle back={false} title="سجل الطلاب" subtitle={seesIqama ? 'تابع الإقامات قبل أن تنتهي' : 'البيانات الأساسية اللازمة لعمل إدارتك'} />
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث عن طالب" placeholder="الاسم أو الرقم الجامعي أو البلد" className={cx(inputCls, 'mb-3')} />
      {seesIqama && (
        <Segmented
          label="تصفية الطلاب"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'all', label: 'الكل', count: found.length },
            { value: 'soon', label: 'إقامات تنتهي قريبًا', count: soon.length },
          ]}
        />
      )}
      <div className="mt-4">
        {list.length ? (
          <List>
            {list.map((x) => {
              const days = daysUntil(x.iqamaExpires)
              return (
                <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                  <span className="min-w-44 flex-1">
                    <span className="block font-semibold">{x.name}</span>
                    <span className="text-xs text-muted">
                      {x.id} · {x.country} · {x.college}
                    </span>
                  </span>
                  {seesIqama && (
                    <span className={cx('text-sm font-semibold', days < 0 ? 'text-bad-ink' : days <= 60 ? 'text-warn-ink' : 'text-muted')}>
                      {days < 0 ? 'الإقامة منتهية' : `الإقامة تنتهي ${inDays(days)}`}
                    </span>
                  )}
                  {seesIqama && days <= 60 && (
                    <button
                      className={cx(rowBtn, 'disabled:opacity-60')}
                      disabled={reminded.includes(x.id)}
                      onClick={() => {
                        run((api) => api.remindStudent(x.id, x.name))
                        setReminded([...reminded, x.id])
                        toast(`سُجّل تذكير ${x.name}`)
                      }}
                    >
                      {reminded.includes(x.id) ? 'تم التذكير' : 'تذكير'}
                    </button>
                  )}
                </li>
              )
            })}
          </List>
        ) : (
          <EmptyState pose="think" title="لا يوجد طالب بهذه البيانات" />
        )}
      </div>
    </>
  )
}

// ── التقارير ───────────────────────────────────────────────────────

const cols = ['الإدارة', 'مفتوحة', 'متأخرة', 'منجزة', 'متوسط الإنجاز (يوم)', 'رضا الطلاب (من 5)']

export function Reports() {
  const { dept, isSuper, requests } = useAccess()
  const fix = (n: number | null) => (n === null ? '—' : n.toFixed(1))
  const rows = (isSuper ? offices : [dept as OfficeId]).map((d) => {
    const s = deptStats(requests, d)
    return { d, late: s.overdue, cells: [depts[d].name, s.open, s.overdue, s.closed, fix(s.days), fix(s.rating)] }
  })
  const download = () => {
    // BOM ليقرأ Excel العربية بشكل صحيح
    const csv = '\ufeff' + [cols, ...rows.map((r) => r.cells)].map((r) => r.map((c) => `"${c}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'yosr-report.csv'
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <>
      <PageTitle
        back={false}
        title="التقارير"
        subtitle="المتأخرة: تجاوزت المدة المستهدفة للخدمة ولم تُحسم"
        action={
          <Btn tone="ghost" onClick={download}>
            <Download size={18} aria-hidden /> تنزيل لـ Excel
          </Btn>
        }
      />
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="جدول أداء الإدارات">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-b border-ink/15 text-start text-muted">
              {cols.map((c) => (
                <th key={c} scope="col" className="py-3 pe-4 text-start font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.d} className="border-b border-ink/8">
                {r.cells.map((c, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="py-4 pe-4 text-start font-semibold">
                      {c}
                    </th>
                  ) : (
                    <td key={i} className={cx('py-4 pe-4 tabular-nums', i === 2 && r.late > 0 && 'font-bold text-bad-ink')}>
                      {c}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

// ── الصلاحيات وسجل الإجراءات (المدير العام) ─────────────────────────────

export function Access() {
  const { access, run } = useStore()
  const all = Object.keys(perms) as Perm[]
  return (
    <>
      <PageTitle back={false} title="الصلاحيات" subtitle="ما تستطيع كل إدارة فتحه في اللوحة. التغيير يسري فورًا" />
      <ul className="space-y-3">
        {offices.map((d) => (
          <li key={d}>
            <fieldset className="rounded-card bg-card p-5 shadow-soft">
              <legend className="sr-only">صلاحيات {depts[d].name}</legend>
              <p className="font-bold" aria-hidden>
                {depts[d].name}
              </p>
              <p className="text-sm text-muted">{depts[d].about}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {all.map((p) => {
                  const on = access[d].includes(p)
                  return (
                    <label
                      key={p}
                      className={cx(
                        'flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition has-focus-visible:outline-2 has-focus-visible:outline-accent-ink',
                        on ? 'border-transparent bg-sky' : 'border-ink/15 text-muted',
                      )}
                    >
                      <input type="checkbox" className="size-4 accent-ksu" checked={on} onChange={() => run((api) => api.setAccess(d, on ? access[d].filter((x) => x !== p) : [...access[d], p]))} />
                      {perms[p]}
                    </label>
                  )
                })}
              </div>
            </fieldset>
          </li>
        ))}
      </ul>
    </>
  )
}

export function Audit() {
  const { audit } = useStore()
  return (
    <>
      <PageTitle back={false} title="سجل الإجراءات" subtitle="من فعل ماذا ومتى. لا يمكن تعديله من اللوحة" />
      <List>
        {audit.map((a) => (
          <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-3 text-sm">
            <span>
              <b>{depts[a.dept].name}</b> {a.text}
            </span>
            <time dateTime={a.at} title={`${fmtDate(a.at)} ${fmtTime(a.at)}`} className="text-xs text-muted">
              {relative(a.at)}
            </time>
          </li>
        ))}
      </List>
    </>
  )
}
