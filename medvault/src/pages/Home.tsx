import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Header } from '../components/Header'
import { Icon, type IconName } from '../components/Icon'
import { Card, IconChip, Page, SectionTitle, type Tone } from '../components/ui'
import { recentItems, reminders as seed, reviewDueCount } from '../data/sample'

function greeting(d: Date) {
  const h = d.getHours()
  const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'
  const day = new Intl.DateTimeFormat('en', { weekday: 'long' }).format(d)
  return { part, day }
}

const C = 163.4 // circumference of the progress ring (r = 26)

function Ring({ pct }: { pct: number }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" role="img" aria-label={pct + ' percent of today’s reminders done'}>
      <circle cx="32" cy="32" r="26" fill="none" stroke="var(--fill)" strokeWidth="7" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="var(--accent)" strokeWidth="7" strokeLinecap="round"
        strokeDasharray={(C * pct) / 100 + ' ' + (C + 1)} transform="rotate(-90 32 32)" />
      <text x="32" y="37" textAnchor="middle" fontSize="14" fontWeight="500" fill="var(--ink)">{pct}%</text>
    </svg>
  )
}

function Tile({ to, icon, tone, title, sub, badge }: { to: string; icon: IconName; tone: Tone; title: string; sub: string; badge?: string }) {
  return (
    <Link to={to} className="relative flex min-h-[112px] flex-col justify-end rounded-[22px] border border-line bg-surface p-3.5">
      <span className="absolute left-3.5 top-3.5"><IconChip icon={icon} tone={tone} /></span>
      {badge ? <span className="absolute right-3 top-3.5 rounded-full bg-amber-soft px-2.5 py-0.5 text-[12px] text-amber">{badge}</span> : null}
      <div className="text-[16px] font-medium">{title}</div>
      <div className="text-[13px] text-mute">{sub}</div>
    </Link>
  )
}

const kindIcon: Record<'disease' | 'folder' | 'drug', { icon: IconName; tone: Tone }> = {
  disease: { icon: 'heart', tone: 'accent' },
  folder: { icon: 'folder', tone: 'amber' },
  drug: { icon: 'pill', tone: 'indigo' },
}

export default function Home() {
  const { part, day } = greeting(new Date())
  const [done, setDone] = useState<string[]>(seed.filter((r) => r.done).map((r) => r.id))
  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]))
  const pct = Math.round((done.length / seed.length) * 100)

  return (
    <Page>
      <Header />
      <div className="mb-3 mt-1 px-0.5">
        <div className="text-[13px] text-mute">{day} {part}</div>
        <h1 className="font-serif text-[27px] font-medium leading-tight">Good {part}, Dr. [Name]</h1>
      </div>

      <Card>
        <div className="flex items-center gap-3">
          <IconChip icon="checklist" />
          <div className="flex-1">
            <div className="text-[16px] font-medium">Today’s focus</div>
            <div className="text-[13px] text-mute">{done.length} of {seed.length} reminders done</div>
          </div>
          <Ring pct={pct} />
        </div>
        <div className="mt-3 h-2 rounded bg-fill"><div className="h-2 rounded bg-accent" style={{ width: pct + '%' }} /></div>
      </Card>

      <SectionTitle>Quick actions</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5">
        <Tile to="/new" icon="plus" tone="accent" title="New note" sub="Quick Note" />
        <Tile to="/review" icon="checklist" tone="amber" title="Review" sub={reviewDueCount + ' pages'} badge="Due" />
        <Tile to="/drugs" icon="pill" tone="indigo" title="Drugs" sub="Browse" />
        <Tile to="/labs" icon="flask" tone="green" title="Labs" sub="Reference" />
      </div>

      {reviewDueCount > 0 ? (
        <div className="mt-3.5 rounded-[22px] p-4 text-white" style={{ background: 'linear-gradient(135deg, var(--grad1), var(--grad2))' }}>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[14px]" style={{ background: 'rgba(255,255,255,0.2)' }}><Icon name="clock" size={22} /></span>
            <div>
              <div className="text-[17px] font-medium">{reviewDueCount} pages need review</div>
              <div className="text-[13px] opacity-90">Keep your notes in step with guidelines</div>
            </div>
          </div>
          <Link to="/review" className="mt-3 flex h-[42px] items-center justify-center rounded-[14px] bg-white font-medium" style={{ color: 'var(--grad1)' }}>Start review</Link>
        </div>
      ) : null}

      <SectionTitle action={<Link to="/reminders">+ Reminder</Link>}>Today</SectionTitle>
      <Card className="py-1">
        {seed.map((r) => {
          const on = done.includes(r.id)
          return (
            <button key={r.id} onClick={() => toggle(r.id)} role="checkbox" aria-checked={on}
              className="flex min-h-12 w-full items-center gap-3 border-b border-line py-2 text-left last:border-0">
              <span className={'flex h-6 w-6 flex-none items-center justify-center rounded-full border-[1.5px] border-accent ' + (on ? 'bg-accent text-on-accent' : '')}>
                {on ? <Icon name="check" size={15} /> : null}
              </span>
              <span className={'flex-1 ' + (on ? 'text-mute line-through' : '')}>{r.title}</span>
              <span className="text-[13px] text-mute">{r.time}</span>
            </button>
          )
        })}
      </Card>

      <SectionTitle action={<Link to="/notes">View all ›</Link>}>Continue where you left off</SectionTitle>
      {recentItems.map((r) => (
        <Link key={r.id} to={r.to} className="mb-2 flex items-center gap-3 rounded-[22px] border border-line bg-surface px-3.5 py-3">
          <IconChip icon={kindIcon[r.kind].icon} tone={kindIcon[r.kind].tone} />
          <div className="min-w-0 flex-1">
            <div className="font-medium">{r.title}</div>
            <div className="truncate text-[13px] text-mute">{r.sub}</div>
          </div>
          <span className="text-mute"><Icon name="chevron" size={18} /></span>
        </Link>
      ))}
    </Page>
  )
}
