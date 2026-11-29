import { supabase } from './supabase'

export interface RecordRow {
  id: string
  title: string
  summary: string | null
  status: 'draft' | 'published'
  row_version: number
  created_at: string
  updated_at: string
  deleted_at: string | null
  archived_at: string | null
  record_type_id: string
}

const COLS = 'id,title,summary,status,row_version,created_at,updated_at,deleted_at,archived_at,record_type_id'

/** Thrown when the row changed on the server since it was read. Nothing is overwritten. */
export class ConflictError extends Error {
  constructor() {
    super('This item was changed elsewhere. Reload it before saving again.')
  }
}

export function validTitle(raw: string): string {
  const t = raw.trim()
  if (t === '') throw new Error('Title is required.')
  if (t.length > 300) throw new Error('Title is too long (300 characters maximum).')
  return t
}

export async function listRecords(workspaceId: string, typeId: string, view: 'active' | 'trash'): Promise<RecordRow[]> {
  let q = supabase.from('records').select(COLS).eq('workspace_id', workspaceId).eq('record_type_id', typeId).order('updated_at', { ascending: false })
  q = view === 'trash' ? q.not('deleted_at', 'is', null) : q.is('deleted_at', null).is('archived_at', null)
  const { data, error } = await q
  if (error) throw error
  return (data ?? []) as RecordRow[]
}

export async function getRecord(id: string): Promise<RecordRow | null> {
  const { data, error } = await supabase.from('records').select(COLS).eq('id', id).maybeSingle()
  if (error) throw error
  return (data as RecordRow | null) ?? null
}

export async function createRecord(workspaceId: string, typeId: string, title: string, summary: string | null = null): Promise<RecordRow> {
  const { data, error } = await supabase.from('records').insert({ workspace_id: workspaceId, record_type_id: typeId, title: validTitle(title), summary }).select(COLS).single()
  if (error) throw error
  return data as RecordRow
}

async function guardedUpdate(id: string, baseVersion: number, patch: Record<string, unknown>): Promise<void> {
  const { data, error } = await supabase.from('records').update(patch).eq('id', id).eq('row_version', baseVersion).select('id')
  if (error) throw error
  if (!data || data.length === 0) throw new ConflictError()
}

export const updateRecord = (id: string, baseVersion: number, patch: { title?: string; status?: 'draft' | 'published' }) =>
  guardedUpdate(id, baseVersion, patch.title !== undefined ? { ...patch, title: validTitle(patch.title) } : patch)

/** Soft delete / restore. Rows are never hard-deleted. */
export const setDeleted = (id: string, baseVersion: number, deleted: boolean) =>
  guardedUpdate(id, baseVersion, { deleted_at: deleted ? new Date().toISOString() : null })

export async function saveVersion(recordId: string, note: string | null = null): Promise<number> {
  const { data, error } = await supabase.rpc('snapshot_record', { p_record: recordId, p_note: note })
  if (error) throw error
  return data as number
}

/** A note is a record plus one text block. Not atomic yet: if the block insert fails the title still exists. */
export async function createNote(workspaceId: string, typeId: string, title: string, text: string): Promise<RecordRow> {
  const rec = await createRecord(workspaceId, typeId, title, text.trim().slice(0, 140) || null)
  if (text.trim() !== '') {
    const { error } = await supabase.from('content_blocks').insert({ workspace_id: workspaceId, record_id: rec.id, block_type: 'paragraph', content: { text }, position: 1 })
    if (error) throw new Error('Note title saved, but the text was not: ' + error.message)
  }
  return rec
}
