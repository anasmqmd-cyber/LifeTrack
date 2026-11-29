import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../components/Header'
import { Chip, EmptyState, Page } from '../components/ui'
import { errMsg } from '../data/remote/supabase'
import { getRecord, saveVersion, setDeleted, updateRecord, type RecordRow } from '../data/remote/records'

export default function DbDisease({ id }: { id: string }) {
  const nav = useNavigate()
  const [rec, setRec] = useState<RecordRow | null | undefined>(undefined)
  const [title, setTitle] = useState('')
  const [msg, setMsg] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let off = false
    getRecord(id).then((r) => { if (!off) { setRec(r); setTitle(r?.title ?? '') } }).catch((e: unknown) => { if (!off) setMsg(errMsg(e)) })
    return () => { off = true }
  }, [id, tick])

  async function run(fn: () => Promise<string | void>) {
    setMsg('')
    try {
      const m = await fn()
      if (m) setMsg(m)
      setTick((t) => t + 1)
    } catch (e) {
      setMsg(errMsg(e))
    }
  }

  const back = { to: '/diseases', label: 'Diseases' }
  if (rec === undefined) return <Page><Header back={back} right={<span />} /><p className="mt-6 text-mute">{msg || 'Loading'}</p></Page>
  if (rec === null) return <Page><Header back={back} right={<span />} /><EmptyState title="Not found" body="This page does not exist or you cannot access it." /></Page>

  const trashed = rec.deleted_at !== null
  return (
    <Page>
      <Header back={back} right={<span />} />
      <label className="mt-3 block"><span className="sr-only">Title</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={trashed}
          className="w-full bg-transparent font-serif text-[34px] font-medium leading-tight outline-none" />
      </label>
      <div className="mt-3 flex">
        <Chip active={rec.status === 'draft'} onClick={() => run(() => updateRecord(rec.id, rec.row_version, { status: 'draft' }))}>Draft</Chip>
        <Chip active={rec.status === 'published'} onClick={() => run(() => updateRecord(rec.id, rec.row_version, { status: 'published' }))}>Published</Chip>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {title.trim() !== rec.title ? <button onClick={() => run(async () => { await updateRecord(rec.id, rec.row_version, { title }); return 'Saved.' })} className="min-h-11 rounded-full bg-accent px-5 text-on-accent">Save title</button> : null}
        <button onClick={() => run(async () => 'Version ' + (await saveVersion(rec.id, null)) + ' saved.')} className="min-h-11 rounded-full bg-fill px-5">Save version</button>
        {trashed
          ? <button onClick={() => run(() => setDeleted(rec.id, rec.row_version, false))} className="min-h-11 rounded-full bg-fill px-5">Restore</button>
          : <button onClick={async () => { if (window.confirm('Move this page to Trash? You can restore it later.')) { try { await setDeleted(rec.id, rec.row_version, true); nav('/diseases') } catch (e) { setMsg(errMsg(e)) } } }} className="min-h-11 rounded-full bg-fill px-5 text-accent">Move to Trash</button>}
      </div>
      <p role="status" className="mt-3 min-h-5 text-[14px] text-mute">{msg}</p>
      <p className="mt-6 text-[13px] text-mute">Sections, content blocks, links and sources arrive in the next steps. This page currently stores a title, status and versions.</p>
    </Page>
  )
}
