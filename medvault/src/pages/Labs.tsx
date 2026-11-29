import { useState } from 'react'
import { Header } from '../components/Header'
import { Chip, Page, Title } from '../components/ui'
import { labCategories, labs } from '../data/sample'

export default function Labs() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [selected, setSelected] = useState('hba1c')
  const [unitByLab, setUnitByLab] = useState<Record<string, string>>({})

  const list = labs.filter((l) => (cat === 'All' || l.category === cat) && l.name.toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <Page>
      <Header />
      <Title>Labs</Title>
      <label className="mt-3 block">
        <span className="sr-only">Search investigations</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search investigations" type="search"
          className="h-11 w-full rounded-xl bg-fill px-4 outline-none placeholder:text-mute focus:ring-2 focus:ring-accent" />
      </label>
      <div className="-mx-5 mt-3 flex overflow-x-auto px-5">
        {labCategories.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
      </div>

      <div className="mt-4">
        {list.map((l) => {
          const open = selected === l.id
          const unit = unitByLab[l.id] ?? l.units[0].unit
          const set = l.units.find((u) => u.unit === unit) ?? l.units[0]
          return (
            <section key={l.id} className="border-b border-line py-3">
              <button onClick={() => setSelected(open ? '' : l.id)} aria-expanded={open} className="flex min-h-11 w-full items-center justify-between text-left">
                <span className={open ? 'font-serif text-[26px] font-medium' : 'font-medium'}>{l.name}</span>
                <span className="text-[13px] text-mute">{l.category}</span>
              </button>
              {open ? (
                <div className="pt-1">
                  {l.units.length > 1 ? (
                    <div className="mb-2 flex">
                      {l.units.map((u) => <Chip key={u.unit} active={u.unit === unit} onClick={() => setUnitByLab((m) => ({ ...m, [l.id]: u.unit }))}>{u.unit}</Chip>)}
                    </div>
                  ) : null}
                  {set.ranges.map((r) => (
                    <div key={r.label} className="flex min-h-11 items-baseline gap-3 border-b border-line py-2">
                      <span className="flex-1">{r.label}</span>
                      <span className="text-[20px] font-medium tabular-nums">{r.value}</span>
                      <span className="w-16 text-[13px] text-mute">{set.unit}</span>
                    </div>
                  ))}
                  {l.note ? <p className="mt-3 text-[15px] text-mute">{l.note}</p> : null}
                  <div className="mt-2 text-[13px] text-mute">{l.source}</div>
                </div>
              ) : null}
            </section>
          )
        })}
      </div>
    </Page>
  )
}
