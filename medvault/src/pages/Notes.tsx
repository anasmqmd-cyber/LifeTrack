import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Header } from '../components/Header'
import { EmptyState, Page, Row, Segmented, Title } from '../components/ui'
import { diseases, drugCategories, folders, notesByFolder } from '../data/sample'
import Inbox from './Inbox'

const views = ['Folders', 'Drugs', 'Diseases'] as const
type View = (typeof views)[number]

export function Notes() {
  const [view, setView] = useState<View>('Folders')
  return (
    <Page>
      <Header />
      <Title>Notes</Title>
      <Segmented label="Browse notes by" value={view} options={views} onChange={setView} />
      {view === 'Folders' && folders.map((f) => <Row key={f.id} icon="folder" tone="amber" title={f.name} sub={f.id === 'general-inbox' ? 'Saved notes' : 'Sample folder'} to={'/notes/' + f.id} />)}
      {view === 'Drugs' && drugCategories.flatMap((c) => c.drugs.map((d) => <Row key={d.id} icon="pill" tone="indigo" title={d.name} sub={c.name} to={'/drugs/' + d.id} />))}
      {view === 'Diseases' && diseases.map((d) => <Row key={d.id} icon="heart" title={d.title} sub={d.specialty} to={'/diseases/' + d.id} />)}
    </Page>
  )
}

export function Folder() {
  const { folder = '' } = useParams()
  if (folder === 'general-inbox') return <Inbox />
  const meta = folders.find((f) => f.id === folder)
  const items = notesByFolder[folder] ?? []
  if (!meta) return <Page><Header back={{ to: '/notes', label: 'Notes' }} /><EmptyState title="Folder not found" body="This folder does not exist." /></Page>
  return (
    <Page>
      <Header back={{ to: '/notes', label: 'Notes' }} />
      <Title>{meta.name}</Title>
      <div className="mt-3">
        {items.map((n) => <Row key={n.id} icon="notes" title={n.title} sub={n.preview} meta={n.when} />)}
      </div>
    </Page>
  )
}
