import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Header } from '../components/Header'
import { Icon } from '../components/Icon'
import { Chip, EmptyState, Page, Row, Segmented, Title } from '../components/ui'
import { useAuth, useWorkspace } from '../features/AuthGate'
import { errMsg } from '../data/remote/supabase'
import { createRecord, listRecords, setDeleted, type RecordRow } from '../data/remote/records'
import { historyQuickCheck } from '../data/sample'
import { getAccent, getThemePref, setAccent, setThemePref, type AccentPref, type ThemePref } from '../lib/theme'

export function DiseasesList() {
  const ws = useWorkspace()
  const [view, setView] = useState<'Active' | 'Trash'>('Active')
  const [rows, setRows] = useState<RecordRow[] | null>(null)
  const [title, setTitle] = useState('')
  const [msg, setMsg] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let off = false
    setRows(null)
    listRecords(ws.id, ws.typeIds['disease'], view === 'Trash' ? 'trash' : 'active')
      .then((r) => { if (!off) setRows(r) })
      .catch((e: unknown) => { if (!off) setMsg(errMsg(e)) })
    return () => { off = true }
  }, [ws, view, tick])

  async function add() {
    setMsg('')
    try {
      await createRecord(ws.id, ws.typeIds['disease'], title)
      setTitle('')
      setTick((t) => t + 1)
    } catch (e) { setMsg(errMsg(e)) }
  }
  async function restore(r: RecordRow) {
    try { await setDeleted(r.id, r.row_version, false); setTick((t) => t + 1) } catch (e) { setMsg(errMsg(e)) }
  }

  return (
    <Page>
      <Header />
      <Title>Diseases</Title>
      <Segmented label="Show" value={view} options={['Active', 'Trash'] as const} onChange={setView} />
      {view === 'Active' ? (
        <div className="flex gap-2">
          <label className="flex-1"><span className="sr-only">New disease name</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New disease name"
              className="h-11 w-full rounded-xl bg-fill px-4 outline-none placeholder:text-mute focus:ring-2 focus:ring-accent" />
          </label>
          <button onClick={add} disabled={title.trim() === ''} className="min-h-11 rounded-full bg-accent px-5 text-on-accent disabled:opacity-50">Add</button>
        </div>
      ) : null}
      <p role="status" className="min-h-5 text-[14px] text-mute">{msg}</p>
      <div className="mt-1">
        {rows === null && !msg ? <p className="text-mute">Loading</p> : null}
        {rows?.map((r) => view === 'Trash'
          ? (
            <div key={r.id} className="flex min-h-12 items-center gap-3 border-b border-line py-3">
              <span className="flex-1 text-mute">{r.title}</span>
              <button onClick={() => restore(r)} className="min-h-10 rounded-full bg-fill px-4 text-[14px]">Restore</button>
            </div>)
          : <Row key={r.id} icon="heart" title={r.title} sub={r.status === 'draft' ? 'Draft' : 'Published'} to={'/diseases/' + r.id} />)}
        {rows && rows.length === 0 ? <EmptyState title={view === 'Trash' ? 'Trash is empty' : 'No diseases yet'} body={view === 'Trash' ? 'Pages you move to Trash appear here and can be restored.' : 'Add your first disease above.'} /> : null}
        {view === 'Active' ? <Row icon="heart" tone="amber" title="Heart Failure (design sample)" sub="Sample page with placeholder text" to="/diseases/heart-failure" /> : null}
      </div>
    </Page>
  )
}

export function History() {
  const [checked, setChecked] = useState<string[]>([])
  const toggle = (q: string) => setChecked((c) => (c.includes(q) ? c.filter((x) => x !== q) : [...c, q]))
  return (
    <Page>
      <Header />
      <Title sub="Reusable knowledge only. Do not enter patient names, ID numbers or contact details.">History</Title>
      <h2 className="mb-1 mt-6 font-serif text-[22px] font-medium">Quick Check</h2>
      <ul>
        {historyQuickCheck.map((q) => {
          const on = checked.includes(q)
          return (
            <li key={q} className="border-b border-line">
              <button onClick={() => toggle(q)} role="checkbox" aria-checked={on} className="flex min-h-12 w-full items-center gap-3 py-2 text-left">
                <span className={'flex h-7 w-7 flex-none items-center justify-center rounded-md border-[1.5px] border-accent ' + (on ? 'bg-accent text-on-accent' : '')}>
                  {on ? <Icon name="check" size={16} /> : null}
                </span>
                <span className={on ? 'text-mute line-through' : ''}>{q}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-[13px] text-mute">Checks reset when you leave this page. Detailed History arrives in a later phase.</p>
    </Page>
  )
}

export function Review() {
  return (
    <Page>
      <Header back={{ to: '/', label: 'Home' }} right={<span />} />
      <Title>Review</Title>
      <EmptyState title="Coming with the review system" body="Review dates and the Current, Needs review and Outdated statuses need a database update first. The count on Home is a sample." />
    </Page>
  )
}

export function Reminders() {
  return (
    <Page>
      <Header />
      <Title>Reminders</Title>
      <EmptyState title="Coming later" body="Lists for Today, Scheduled, Flagged and Completed, with notifications, are planned after search and Home." />
    </Page>
  )
}

export function Settings() {
  const { session, signOut } = useAuth()
  const [pref, setPref] = useState<ThemePref>(getThemePref())
  const choose = (p: ThemePref) => { setPref(p); setThemePref(p) }
  const [acc, setAcc] = useState<AccentPref>(getAccent())
  const chooseAccent = (a: AccentPref) => { setAcc(a); setAccent(a) }
  return (
    <Page>
      <Header back={{ to: '/', label: 'Home' }} right={<span />} />
      <Title>Settings</Title>
      <h2 className="mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wide text-mute">Appearance</h2>
      <div className="flex">
        {(['system', 'light', 'dark'] as const).map((p) => <Chip key={p} active={pref === p} onClick={() => choose(p)}>{p[0].toUpperCase() + p.slice(1)}</Chip>)}
      </div>
      <h2 className="mb-2 mt-6 text-[13px] font-semibold uppercase tracking-wide text-mute">Accent color</h2>
      <div className="flex">
        {(['teal', 'purple'] as const).map((a) => <Chip key={a} active={acc === a} onClick={() => chooseAccent(a)}>{a[0].toUpperCase() + a.slice(1)}</Chip>)}
      </div>
      <h2 className="mb-2 mt-8 text-[13px] font-semibold uppercase tracking-wide text-mute">Account</h2>
      <p className="text-[15px] text-mute">{session?.user.email}</p>
      <button onClick={signOut} className="mt-3 min-h-11 rounded-full bg-fill px-5">Sign out</button>
      <h2 className="mb-2 mt-8 text-[13px] font-semibold uppercase tracking-wide text-mute">Sync</h2>
      <p className="text-[15px] text-mute">Online only for now. Offline editing and sync arrive in a later phase. Diseases and Quick Notes are saved to your database; other screens still show sample data.</p>
      <h2 className="mb-2 mt-8 text-[13px] font-semibold uppercase tracking-wide text-mute">About</h2>
      <p className="text-[15px] text-mute">MedVault is a personal knowledge tool. Notes and reference values are not clinically approved and may be out of date. It is not a substitute for clinical judgment or official guidelines.</p>
      <Link to="/" className="mt-6 inline-block text-accent">Back to Home</Link>
    </Page>
  )
}

export function NotFound() {
  return <Page><Header /><EmptyState title="Page not found" body="This page does not exist." /></Page>
}
