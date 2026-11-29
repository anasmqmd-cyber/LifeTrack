import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const configured = Boolean(url && key)

// All MedVault tables live in the "medvault" schema (must be listed under Exposed schemas in Supabase).
export const supabase = createClient(url ?? 'http://localhost', key ?? 'missing', {
  db: { schema: 'medvault' },
})

export function errMsg(e: unknown): string {
  if (e instanceof Error) return e.message
  if (typeof e === 'object' && e !== null && 'message' in e) return String((e as { message: unknown }).message)
  return String(e)
}
