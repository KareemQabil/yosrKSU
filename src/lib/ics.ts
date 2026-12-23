export interface IcsEvent {
  uid: string
  title: string
  at: string
  place?: string
  /** حدث طوال اليوم (انتهاء وثيقة أو موعد دفعة) */
  allDay?: boolean
}

const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
const day = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
const esc = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')

/** ملف تقويم .ics يعمل مع تقويم الجوال وGoogle وOutlook (مدة افتراضية ساعتان) */
export function downloadIcs(name: string, events: IcsEvent[]) {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Yosr//Calendar//AR',
    ...events.flatMap((e) => {
      const start = new Date(e.at)
      return [
        'BEGIN:VEVENT',
        `UID:${e.uid}@yosr`,
        `DTSTAMP:${stamp(new Date())}`,
        ...(e.allDay ? [`DTSTART;VALUE=DATE:${day(start)}`] : [`DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + 2 * 3600_000))}`]),
        `SUMMARY:${esc(e.title)}`,
        ...(e.place ? [`LOCATION:${esc(e.place)}`] : []),
        'END:VEVENT',
      ]
    }),
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${name}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
