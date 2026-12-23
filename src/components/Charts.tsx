import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cx } from './ui'

/** بطاقة رسم مع جدول بنفس الأرقام لمن لا يناسبه الرسم */
export function ChartCard({ title, note, legend, table, children }: { title: string; note?: string; legend?: { label: string; cls: string }[]; table: { cols: string[]; rows: (string | number)[][] }; children: ReactNode }) {
  return (
    <figure className="min-w-0 rounded-card bg-card p-5 shadow-soft">
      <figcaption>
        <span className="font-bold">{title}</span>
        {note && <span className="block text-xs text-muted">{note}</span>}
      </figcaption>
      {legend && (
        <ul className="mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
          {legend.map((l) => (
            <li key={l.label} className="flex items-center gap-1.5">
              <span className={cx('size-2.5 rounded-sm', l.cls)} aria-hidden /> {l.label}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5">{children}</div>
      <details className="mt-3 text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-xs font-semibold text-muted">عرض كجدول</summary>
        <table className="w-full">
          <thead>
            <tr className="border-b border-ink/15 text-muted">
              {table.cols.map((c) => (
                <th key={c} scope="col" className="py-2 text-start font-medium">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r) => (
              <tr key={r[0]} className="border-b border-ink/8">
                {r.map((c, i) => (i ? <td key={i} className="py-2 tabular-nums">{c}</td> : <th key={i} scope="row" className="py-2 text-start font-medium">{c}</th>))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

const Tip = ({ children }: { children: ReactNode }) => (
  <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-canvas group-hover:block group-focus-visible:block" aria-hidden>
    {children}
  </span>
)

export interface BarPart {
  label: string
  n: number
  cls: string
}
/** أشرطة أفقية، كل شريط من جزء أو أكثر */
export function Bars({ rows }: { rows: { label: string; to?: string; parts: BarPart[] }[] }) {
  const total = (r: { parts: BarPart[] }) => r.parts.reduce((n, p) => n + p.n, 0)
  const max = Math.max(1, ...rows.map(total))
  return (
    <ul className="space-y-3">
      {rows.map((r) => {
        const shown = r.parts.filter((p) => p.n)
        const name = `${r.label}: ${total(r)}${r.parts.length > 1 ? ` (${r.parts.map((p) => `${p.label} ${p.n}`).join('، ')})` : ''}`
        const body = (
          <>
            <span className="mb-1 block text-sm">{r.label}</span>
            <span className="flex items-center gap-2" aria-hidden>
              <span className="flex h-4 gap-0.5" style={{ width: `${(total(r) / max) * 88}%` }}>
                {shown.map((p, i) => (
                  <span key={p.label} className={cx('h-full transition group-hover:brightness-110', p.cls, i === shown.length - 1 && 'rounded-e-[4px]')} style={{ flexGrow: p.n }} />
                ))}
              </span>
              <span className="text-sm font-semibold tabular-nums">{total(r)}</span>
            </span>
            {r.parts.length > 1 && <Tip>{r.parts.map((p) => `${p.label}: ${p.n}`).join(' · ')}</Tip>}
          </>
        )
        return (
          <li key={r.label}>
            {r.to ? (
              <Link to={r.to} aria-label={name} className="group relative block rounded-lg">
                {body}
              </Link>
            ) : (
              <div className="group relative">
                <span className="sr-only">{name}</span>
                <div aria-hidden>{body}</div>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** أعمدة زمنية: الأقدم يمينًا والأحدث يسارًا كاتجاه القراءة */
export function Columns({ data, unit }: { data: { label: string; n: number }[]; unit: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.n))
  const peak = data.findIndex((d) => d.n === max)
  return (
    <div>
      <ul className="flex h-40 items-end border-b border-ink/15">
        {data.map((d, i) => (
          <li key={d.label} tabIndex={0} className="group relative flex h-full flex-1 flex-col items-center justify-end">
            <span className="sr-only">
              أسبوع {d.label}: {unit(d.n)}
            </span>
            {(i === peak || i === data.length - 1) && d.n > 0 && (
              <span className="mb-1 text-xs font-semibold tabular-nums" aria-hidden>
                {d.n}
              </span>
            )}
            <span className="relative block w-[60%] max-w-6 rounded-t-[4px] bg-chart transition group-hover:brightness-110" style={{ height: `${(d.n / max) * 82}%` }} aria-hidden>
              <Tip>
                <b>{unit(d.n)}</b> · أسبوع {d.label}
              </Tip>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-1.5 flex justify-between text-xs text-muted" aria-hidden>
        <span>{data[0]?.label}</span>
        <span>{data.at(-1)?.label}</span>
      </div>
    </div>
  )
}
