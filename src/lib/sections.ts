import { BookOpen, CalendarClock, CalendarDays, FileText, IdCard, Map, Lightbulb, MessagesSquare, Newspaper, Wallet, type LucideIcon } from 'lucide-react'

/** لكل قسم درجة ثابتة من أزرق الجامعة ترافقه في كل مكان: الرئيسية، العنوان، شريط التنقل */
export type Tone = 'sky' | 'azure' | 'aqua' | 'ice' | 'deep'
export type SectionId = 'requests' | 'news' | 'activities' | 'community' | 'ideas' | 'journey' | 'documents' | 'stipend' | 'appointments' | 'guide'

export const toneCls: Record<Tone, { tint: string; ink: string; fill: string }> = {
  sky: { tint: 'bg-sky', ink: 'text-sky-ink', fill: 'bg-sky-ink' },
  azure: { tint: 'bg-azure', ink: 'text-azure-ink', fill: 'bg-azure-ink' },
  aqua: { tint: 'bg-aqua', ink: 'text-aqua-ink', fill: 'bg-aqua-ink' },
  ice: { tint: 'bg-ice', ink: 'text-ice-ink', fill: 'bg-ice-ink' },
  deep: { tint: 'tone-deep', ink: 'text-[#a9defa]', fill: 'bg-[#a9defa]' },
}

export const sections: Record<SectionId, { tone: Tone; icon: LucideIcon }> = {
  requests: { tone: 'ice', icon: FileText },
  news: { tone: 'deep', icon: Newspaper },
  activities: { tone: 'sky', icon: CalendarDays },
  community: { tone: 'azure', icon: MessagesSquare },
  ideas: { tone: 'aqua', icon: Lightbulb },
  journey: { tone: 'deep', icon: Map },
  documents: { tone: 'azure', icon: IdCard },
  stipend: { tone: 'sky', icon: Wallet },
  appointments: { tone: 'aqua', icon: CalendarClock },
  guide: { tone: 'ice', icon: BookOpen },
}

const order: Tone[] = ['sky', 'azure', 'deep', 'aqua', 'ice']
export const toneAt = (i: number) => toneCls[order[i % order.length]]
/** لون ثابت لكل اسم */
export const toneFor = (name: string) => toneAt([...name].reduce((n, c) => n + c.charCodeAt(0), 0))
