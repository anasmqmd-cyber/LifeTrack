import { useEffect, useState } from 'react'
import { Header } from '../components/Header'
import { EmptyState, Page, Row, Title } from '../components/ui'
import { useWorkspace } from '../features/AuthGate'
import { errMsg } from '../data/remote/supabase'
import { listRecords, type RecordRow } from '../data/remote/records'

export default function Inbox() {
  const ws = useWorkspace()
  const [rows, setRows] = useState<RecordRow[] | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let off = false
    listRecords(ws.id, ws.typeIds['clinical_note'], 'active').then((r) => { if (!off) setRows(r) }).catch((e: unknown) => { if (!off) setErr(errMsg(e)) })
    return () => { off = true }
  }, [ws])
  return (
    <Page>
      <Header back={{ to: '/notes', label: 'Notes' }} right={<span />} />
      <Title sub="Saved notes. Nothing is deleted automatically.">General Inbox</Title>
      <div className="mt-3">
        {err ? <p className="text-mute">{err}</p> : null}
        {rows === null && !err ? <p className="text-mute">Loading</p> : null}
        {rows && rows.length === 0 ? <EmptyState title="No notes yet" body="Tap + to write your first Quick Note." /> : null}
        {rows?.map((n) => <Row key={n.id} icon="notes" title={n.title} sub={n.summary ?? undefined} meta={new Date(n.updated_at).toLocaleDateString('en', { day: 'numeric', month: 'short' })} />)}
      </div>
    </Page>
  )
}
