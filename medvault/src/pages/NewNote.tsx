import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { createNote } from '../data/remote/records'
import { errMsg } from '../data/remote/supabase'
import { noteTitle } from '../domain/note'
import { useWorkspace } from '../features/AuthGate'

export default function NewNote() {
  const ws = useWorkspace()
  const nav = useNavigate()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [status, setStatus] = useState('Not saved yet.')
  const [busy, setBusy] = useState(false)

  async function save() {
    if (busy) return
    setBusy(true)
    setStatus('Saving')
    try {
      await createNote(ws.id, ws.typeIds['clinical_note'], noteTitle(title), body)
      nav('/notes/general-inbox')
    } catch (e) {
      setStatus('Not saved: ' + errMsg(e) + ' Your text is still here.')
      setBusy(false)
    }
  }

  return (
    <main className="page-enter mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 pb-10" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 8px)' }}>
      <div className="flex h-11 items-center justify-between text-accent">
        <Link to="/" className="-ml-2 flex min-h-11 items-center gap-1 pr-3"><Icon name="back" size={22} />Close</Link>
        <button onClick={save} disabled={busy} className="-mr-2 min-h-11 px-2 font-medium disabled:opacity-60">Save</button>
      </div>
      <label className="mt-3 block">
        <span className="sr-only">Title</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Quick Note"
          className="w-full bg-transparent font-serif text-[32px] font-medium leading-tight outline-none placeholder:text-mute" />
      </label>
      <label className="mt-3 block flex-1">
        <span className="sr-only">Note text</span>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Start writing"
          className="min-h-[40vh] w-full resize-none bg-transparent text-[17px] leading-relaxed outline-none placeholder:text-mute" />
      </label>
      <p role="status" className="mt-2 min-h-5 text-[13px] text-mute">{status} Saves to General Inbox. Do not include patient names or identifying details.</p>
    </main>
  )
}
