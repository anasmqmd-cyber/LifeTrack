export type NoteDestination = 'section' | 'topic' | 'inbox'

/** An empty or whitespace-only title becomes "Quick Note". */
export function noteTitle(raw: string): string {
  const t = raw.trim()
  return t === '' ? 'Quick Note' : t
}

export function destinationLabel(d: NoteDestination): string {
  if (d === 'section') return 'Topic and section'
  if (d === 'topic') return 'Unsorted notes in a topic'
  return 'General Inbox'
}
