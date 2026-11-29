import { useState } from 'react'
import { Header } from '../components/Header'
import { Chip, EmptyState, Page, Row, Title } from '../components/ui'
import { diseases, drugCategories, folders, historyQuickCheck, labs, notesByFolder } from '../data/sample'

const scopes = ['All', 'Drugs', 'Diseases', 'Notes', 'Labs', 'History'] as const
type Scope = (typeof scopes)[number]
interface Item { id: string; title: string; scope: Exclude<Scope, 'All'>; to?: string }

const index: Item[] = [
  ...drugCategories.flatMap((c) => c.drugs.map((d): Item => ({ id: d.id, title: d.name, scope: 'Drugs', to: '/drugs/' + d.id }))),
  ...diseases.map((d): Item => ({ id: d.id, title: d.title, scope: 'Diseases', to: '/diseases/' + d.id })),
  ...folders.flatMap((f) => (notesByFolder[f.id] ?? []).map((n): Item => ({ id: n.id, title: n.title, scope: 'Notes', to: '/notes/' + f.id }))),
  ...labs.map((l): Item => ({ id: l.id, title: l.name, scope: 'Labs', to: '/labs' })),
  ...historyQuickCheck.map((h, i): Item => ({ id: 'h' + i, title: h, scope: 'History', to: '/history' })),
]

export default function Search() {
  const [q, setQ] = useState('')
  const [scope, setScope] = useState<Scope>('All')
  const term = q.trim().toLowerCase()
  const results = term === '' ? [] : index.filter((i) => (scope === 'All' || i.scope === scope) && i.title.toLowerCase().includes(term))

  return (
    <Page>
      <Header right={<span />} />
      <Title>Search</Title>
      <label className="mt-3 block">
        <span className="sr-only">Search MedVault</span>
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search drugs, diseases, notes, labs" type="search"
          className="h-11 w-full rounded-xl bg-fill px-4 outline-none placeholder:text-mute focus:ring-2 focus:ring-accent" />
      </label>
      <div className="-mx-5 mt-3 flex overflow-x-auto px-5">
        {scopes.map((s) => <Chip key={s} active={scope === s} onClick={() => setScope(s)}>{s}</Chip>)}
      </div>
      <div className="mt-3">
        {results.map((r) => <Row key={r.scope + r.id} title={r.title} sub={r.scope} to={r.to} />)}
        {term !== '' && results.length === 0 ? <EmptyState title="No results" body="Nothing matches this search in the sample data." /> : null}
      </div>
    </Page>
  )
}
