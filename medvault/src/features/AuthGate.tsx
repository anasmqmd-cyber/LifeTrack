import { createContext, useCallback, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { configured, errMsg, supabase } from '../data/remote/supabase'

interface Workspace { id: string; typeIds: Record<string, string> }
const AuthCtx = createContext<{ session: Session | null; signOut: () => Promise<void> }>({ session: null, signOut: async () => {} })
const WsCtx = createContext<Workspace | null>(null)
export const useAuth = () => useContext(AuthCtx)
export function useWorkspace(): Workspace {
  const w = useContext(WsCtx)
  if (!w) throw new Error('Workspace not loaded')
  return w
}

async function loadWorkspace(userId: string): Promise<Workspace> {
  const m = await supabase.from('workspace_members').select('workspace_id').eq('user_id', userId).limit(1)
  if (m.error) throw m.error
  let id = m.data?.[0]?.workspace_id as string | undefined
  if (!id) {
    const r = await supabase.rpc('create_workspace', { p_name: 'My MedVault' })
    if (r.error) throw r.error
    id = r.data as string
  }
  const t = await supabase.from('record_types').select('id,key').eq('workspace_id', id)
  if (t.error) throw t.error
  const typeIds: Record<string, string> = {}
  for (const row of t.data ?? []) typeIds[row.key as string] = row.id as string
  return { id, typeIds }
}

function Screen({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-10">
      <h1 className="font-serif text-[32px] font-medium leading-tight">{title}</h1>
      {body ? <p className="mt-2 text-[15px] text-mute">{body}</p> : null}
      {children}
    </main>
  )
}

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(kind: 'in' | 'up', e?: FormEvent) {
    e?.preventDefault()
    setBusy(true); setMsg('')
    try {
      if (kind === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (!data.session) setMsg('Account created. Check your email to confirm it, then sign in.')
      }
    } catch (err) {
      setMsg(errMsg(err))
    } finally {
      setBusy(false)
    }
  }

  const field = 'mt-1 h-12 w-full rounded-xl bg-fill px-4 outline-none focus:ring-2 focus:ring-accent'
  return (
    <Screen title="MedVault" body="Sign in to your personal medical library.">
      <form onSubmit={(e) => run('in', e)} className="mt-6">
        <label className="block text-[13px] text-mute">Email
          <input className={field} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="mt-4 block text-[13px] text-mute">Password
          <input className={field} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        </label>
        <button type="submit" disabled={busy} className="mt-5 h-12 w-full rounded-full bg-accent font-medium text-on-accent disabled:opacity-60">Sign in</button>
        <button type="button" disabled={busy} onClick={() => run('up')} className="mt-2 h-12 w-full rounded-full text-accent disabled:opacity-60">Create account</button>
      </form>
      <p role="status" className="mt-3 min-h-5 text-[14px] text-mute">{msg}</p>
    </Screen>
  )
}

export function Gate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [ws, setWs] = useState<Workspace | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!configured) { setReady(true); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  useEffect(() => {
    setWs(null); setError('')
    if (!userId) return
    let off = false
    loadWorkspace(userId).then((w) => { if (!off) setWs(w) }).catch((e: unknown) => { if (!off) setError(errMsg(e)) })
    return () => { off = true }
  }, [userId])

  const signOut = useCallback(async () => { await supabase.auth.signOut() }, [])

  if (!configured) return <Screen title="Missing configuration" body="Create .env.local from .env.example, then restart the dev server." />
  if (!ready) return <Screen title="Loading" />
  if (!session) return <LoginPage />
  if (error) return (
    <Screen title="Could not open your library" body={error}>
      <p className="mt-3 text-[14px] text-mute">If this mentions the schema, add medvault under Exposed schemas in Supabase API settings.</p>
      <button onClick={signOut} className="mt-5 h-12 rounded-full bg-fill px-6">Sign out</button>
    </Screen>
  )
  if (!ws) return <Screen title="Loading your library" />
  return (
    <AuthCtx.Provider value={{ session, signOut }}>
      <WsCtx.Provider value={ws}>{children}</WsCtx.Provider>
    </AuthCtx.Provider>
  )
}
