import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Btn, ConfirmBtn, cx, EmptyState, Field, inputCls, List, PageTitle, Segmented, Sheet } from '../components/ui'
import { depts, offices, type OfficeId } from '../data/departments'
import { deptOfService, liveServices, slaOf } from '../data/services'
import type { DeptId, ReplyTemplate, Service } from '../data/types'
import { useAccess } from '../lib/access'
import { nDays } from '../lib/format'
import { useStore } from '../lib/store'
import { useToast } from '../lib/toast'

const rowBtn = 'min-h-11 rounded-xl px-3 text-sm font-semibold hover:bg-ink/5'

/** كل إدارة تضبط خدماتها وردودها بنفسها */
export function ServicesAdmin() {
  const { dept, isSuper } = useAccess()
  const [office, setOffice] = useState<OfficeId>(isSuper ? 'visa' : (dept as OfficeId))
  const [tab, setTab] = useState<'services' | 'replies'>('services')
  return (
    <>
      <PageTitle back={false} title="الخدمات والردود" subtitle="أوقف خدمة مؤقتًا، واضبط مدتها، وجهّز ردودك المتكررة" />
      {isSuper && (
        <select value={office} onChange={(e) => setOffice(e.target.value as OfficeId)} aria-label="الإدارة" className={cx(inputCls, 'mb-3 sm:w-72')}>
          {offices.map((d) => (
            <option key={d} value={d}>
              {depts[d].name}
            </option>
          ))}
        </select>
      )}
      <Segmented
        label="أقسام الصفحة"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'services', label: 'الخدمات' },
          { value: 'replies', label: 'الردود الجاهزة' },
        ]}
      />
      <div className="mt-4">{tab === 'services' ? <ServiceList office={office} /> : <Templates key={office} office={office} />}</div>
    </>
  )
}

function ServiceList({ office }: { office: DeptId }) {
  const { run } = useStore()
  const toast = useToast()
  const [openId, setOpenId] = useState<number | null>(null)
  const list = liveServices().filter((s) => deptOfService(s.id) === office)
  const selected = list.find((s) => s.id === openId)
  return (
    <>
      <List>
        {list.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-x-2 py-3">
            <div className="min-w-0 flex-1 basis-56">
              <p className="font-semibold">{s.name}</p>
              <p className="text-xs text-muted">
                {s.paused ? <span className="font-bold text-bad-ink">متوقفة: {s.blockedReason}</span> : <span className="text-ok-ink">مفتوحة</span>} · المدة المستهدفة {nDays(slaOf(s.id))}
              </p>
            </div>
            <button className={rowBtn} onClick={() => setOpenId(s.id)}>
              ضبط
            </button>
            {s.paused && (
              <button
                className={cx(rowBtn, 'text-ksu-ink')}
                onClick={() => {
                  run((api) => api.setService(s.id, { paused: undefined }))
                  toast('الخدمة متاحة للطلاب الآن')
                }}
              >
                إعادة فتح
              </button>
            )}
          </li>
        ))}
      </List>
      <Sheet open={!!selected} onClose={() => setOpenId(null)} title={selected?.name}>
        {selected && <ServiceForm key={selected.id} s={selected} onDone={() => setOpenId(null)} />}
      </Sheet>
    </>
  )
}

function ServiceForm({ s, onDone }: { s: Service; onDone: () => void }) {
  const { run } = useStore()
  const toast = useToast()
  const [sla, setSla] = useState(String(slaOf(s.id)))
  const [reason, setReason] = useState('')
  const [tried, setTried] = useState(false)
  const badSla = !(Number.isInteger(+sla) && +sla >= 1 && +sla <= 90)
  return (
    <div className="space-y-8 pb-4">
      <form
        noValidate
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (badSla) return
          run((api) => api.setService(s.id, { sla: +sla }))
          toast('حُفظت المدة')
          onDone()
        }}
      >
        <Field label="المدة المستهدفة (يوم)" hint="بعدها يظهر الطلب متأخرًا في اللوحة والتقارير." error={badSla && 'عدد صحيح من 1 إلى 90'}>
          {(p) => <input {...p} type="number" min={1} max={90} value={sla} onChange={(e) => setSla(e.target.value)} />}
        </Field>
        <Btn type="submit" className="w-full">
          حفظ المدة
        </Btn>
      </form>
      {!s.paused && (
        <form
          noValidate
          className="space-y-4 border-t border-ink/8 pt-6"
          onSubmit={(e) => {
            e.preventDefault()
            setTried(true)
            if (!reason.trim()) return
            run((api) => api.setService(s.id, { paused: reason.trim() }))
            toast('أُوقفت الخدمة مؤقتًا')
            onDone()
          }}
        >
          <Field label="إيقاف مؤقت: السبب" hint="يظهر للطالب. الطلبات المرسلة سابقًا لا تتأثر." error={tried && !reason.trim() && 'اكتب السبب ومتى تعود الخدمة'}>
            {(p) => <input {...p} maxLength={140} placeholder="تحديث النظام، تعود الخدمة يوم الأحد" value={reason} onChange={(e) => setReason(e.target.value)} />}
          </Field>
          <Btn type="submit" tone="ghost" className="w-full">
            إيقاف الخدمة
          </Btn>
        </form>
      )}
    </div>
  )
}

function Templates({ office }: { office: DeptId }) {
  const { templates, run } = useStore()
  const toast = useToast()
  const [editing, setEditing] = useState<ReplyTemplate | 'new' | null>(null)
  const list = templates.filter((t) => t.dept === office)
  return (
    <>
      <Btn tone="ghost" onClick={() => setEditing('new')}>
        <Plus size={18} aria-hidden /> رد جديد
      </Btn>
      {list.length ? (
        <List>
          {list.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center gap-x-2 py-3">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-semibold">{t.title}</p>
                <p className="text-sm leading-relaxed text-muted">{t.text}</p>
              </div>
              <button className={rowBtn} onClick={() => setEditing(t)}>
                تعديل
              </button>
              <ConfirmBtn confirm="تأكيد الحذف" onConfirm={() => run((api) => api.deleteTemplate(t.id))}>
                حذف
              </ConfirmBtn>
            </li>
          ))}
        </List>
      ) : (
        <EmptyState pose="document" title="لا توجد ردود جاهزة" text="اكتب الرد الذي تكرره كل يوم مرة واحدة." />
      )}
      <Sheet open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'رد جديد' : 'تعديل الرد'}>
        {editing && (
          <TemplateForm
            t={editing === 'new' ? undefined : editing}
            onSave={(title, text) => {
              run((api) => api.saveTemplate({ id: editing === 'new' ? undefined : editing.id, dept: office, title, text }))
              setEditing(null)
              toast('حُفظ الرد')
            }}
          />
        )}
      </Sheet>
    </>
  )
}

function TemplateForm({ t, onSave }: { t?: ReplyTemplate; onSave: (title: string, text: string) => void }) {
  const [title, setTitle] = useState(t?.title ?? '')
  const [text, setText] = useState(t?.text ?? 'أهلًا {الاسم}، ')
  const [tried, setTried] = useState(false)
  return (
    <form
      noValidate
      className="space-y-5 pb-4"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (title.trim() && text.trim()) onSave(title.trim(), text.trim())
      }}
    >
      <Field label="العنوان" hint="تراه أنت وزملاؤك فقط." error={tried && !title.trim() && 'اكتب عنوانًا'}>
        {(p) => <input {...p} maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} />}
      </Field>
      <Field label="الرد" hint="{الاسم} يتحول إلى اسم الطالب الأول." error={tried && !text.trim() && 'اكتب نص الرد'}>
        {(p) => <textarea {...p} rows={4} className={cx(p.className, 'py-3')} value={text} onChange={(e) => setText(e.target.value)} />}
      </Field>
      <Btn type="submit" className="w-full">
        حفظ
      </Btn>
    </form>
  )
}

/** قائمة تضيف ردًا جاهزًا إلى نص الموظف. لا تظهر إن لم تكن للإدارة ردود */
export function TemplatePicker({ dept, name, onPick }: { dept: DeptId; name: string; onPick: (text: string) => void }) {
  const { templates } = useStore()
  const list = templates.filter((t) => t.dept === dept)
  if (!list.length) return null
  return (
    <select
      aria-label="إدراج رد جاهز"
      value=""
      onChange={(e) => {
        const t = list.find((x) => x.id === +e.target.value)
        if (t) onPick(t.text.replaceAll('{الاسم}', name.split(' ')[0]))
      }}
      className={inputCls}
    >
      <option value="" disabled>
        إدراج رد جاهز
      </option>
      {list.map((t) => (
        <option key={t.id} value={t.id}>
          {t.title}
        </option>
      ))}
    </select>
  )
}
