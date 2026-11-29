import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Header } from '../components/Header'
import { EmptyState, Page, Row, Segmented, Title } from '../components/ui'
import { drug, drugCategories } from '../data/sample'

export function DrugsList() {
  return (
    <Page>
      <Header />
      <Title>Drugs</Title>
      <div className="mt-3">
        {drugCategories.map((c) => <Row key={c.id} icon="pill" tone="indigo" title={c.name} sub={c.drugs.length + (c.drugs.length === 1 ? ' drug' : ' drugs')} to={c.drugs[0] ? '/drugs/' + c.drugs[0].id : undefined} />)}
      </div>
    </Page>
  )
}

const tabs = ['Before prescribing', 'Brands', 'Notes'] as const
type Tab = (typeof tabs)[number]

export function DrugPage() {
  const { id = '' } = useParams()
  const [tab, setTab] = useState<Tab>('Before prescribing')
  if (id !== drug.id) return <Page><Header back={{ to: '/drugs', label: 'Drugs' }} /><EmptyState title="Not found" body="This drug page does not exist." /></Page>
  return (
    <Page>
      <Header back={{ to: '/drugs', label: drug.category }} right={<span className="-mr-2 flex min-h-11 items-center px-2">Edit</span>} />
      <Title sub="Generic">{drug.name}</Title>
      <Segmented label="Drug sections" value={tab} options={tabs} onChange={setTab} />

      {tab === 'Before prescribing' && drug.before.map((a, i) => (
        <section key={a.title} className="border-b border-line py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-[13px] font-semibold text-accent">{i + 1}</span>
            <h2 className="text-[17px] font-semibold">{a.title}</h2>
          </div>
          <ul className="mt-2 space-y-1 text-[15px] text-mute">
            {a.items.map((it) => <li key={it} className="flex gap-3"><span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-accent" />{it}</li>)}
          </ul>
          {a.labLink ? <Link to={a.labLink.to} className="mt-3 inline-flex min-h-9 items-center rounded-full bg-accent-soft px-4 text-[13px] text-accent">{a.labLink.label} ›</Link> : null}
        </section>
      ))}

      {tab === 'Brands' && drug.brands.map((b) => (
        <Row key={b.name} title={b.name} sub={b.note || undefined} />
      ))}

      {tab === 'Notes' && drug.notes.map((n, i) => <p key={i} className="mb-3 mt-3 leading-relaxed">{n}</p>)}
    </Page>
  )
}
