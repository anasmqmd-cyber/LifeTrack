import { describe, expect, it } from 'vitest'
import { destinationLabel, noteTitle } from './note'

describe('noteTitle', () => {
  it('defaults to Quick Note', () => {
    expect(noteTitle('')).toBe('Quick Note')
    expect(noteTitle('   ')).toBe('Quick Note')
  })
  it('keeps and trims a real title', () => {
    expect(noteTitle('  Handover  ')).toBe('Handover')
  })
})

describe('destinationLabel', () => {
  it('names each destination', () => {
    expect(destinationLabel('inbox')).toBe('General Inbox')
    expect(destinationLabel('topic')).toBe('Unsorted notes in a topic')
  })
})
