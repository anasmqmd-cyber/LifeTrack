import type { ReviewInfo } from '../domain/review'

export const reminders = [
  { id: 'r1', title: 'Review anticoagulant notes', time: '18:00', done: true },
  { id: 'r2', title: 'Add ward round pearls', time: '20:30', done: true },
  { id: 'r3', title: 'Check lab reference sources', time: 'Tomorrow', done: false },
  { id: 'r4', title: '[Reminder title]', time: 'Any time', done: false },
]

export const folders = [
  { id: 'ward-pearls', name: 'Ward Pearls' },
  { id: 'general-inbox', name: 'General Inbox' },
]

export interface NoteItem { id: string; title: string; preview: string; when: string; where: string }
const preview = 'Sample preview of the first line of the note.'
export const notesByFolder: Record<string, NoteItem[]> = {
  'ward-pearls': [
    { id: 'n1', title: 'Handover checklist', preview, when: 'Yesterday', where: 'Ward Pearls · Folders' },
    { id: 'n2', title: 'Questions to ask on rounds', preview, when: 'Mon', where: 'Ward Pearls · Folders' },
    { id: 'n3', title: '[Note title]', preview, when: '21 Nov', where: 'Ward Pearls · Folders' },
  ],
  'general-inbox': [{ id: 'n4', title: 'Quick Note', preview, when: '2h', where: 'Unsorted · General Inbox' }],
}
export const recentNotes: NoteItem[] = [
  notesByFolder['general-inbox'][0],
  { id: 'n5', title: 'Management', preview, when: 'Yesterday', where: 'Heart Failure · Diseases' },
  notesByFolder['ward-pearls'][0],
]

export interface DiseaseSection {
  id: string
  title: string
  paragraphs: string[]
  links?: { label: string; to: string }[]
  source?: string
}
export interface Disease {
  id: string
  title: string
  specialty: string
  review: ReviewInfo
  sections: DiseaseSection[]
}
export const diseases: Disease[] = [
  {
    id: 'heart-failure',
    title: 'Heart Failure',
    specialty: 'Cardiology',
    review: { status: 'current', dueOn: null },
    sections: [
      {
        id: 'definition',
        title: 'Definition',
        paragraphs: [
          'Sample text. Your definition appears here as continuous, readable writing, with comfortable line height and measure.',
          'A second paragraph continues the same page, so consecutive text never looks like separate cards.',
        ],
        source: '[Reference name], [Organization], [Year]',
      },
      {
        id: 'pathophysiology',
        title: 'Pathophysiology',
        paragraphs: ['Sample text linking to drug pages.'],
        links: [{ label: 'ACE inhibitors', to: '/drugs/drug-1' }, { label: 'Beta-blockers', to: '/drugs/drug-1' }],
      },
      { id: 'clinical-features', title: 'Clinical Features', paragraphs: ['Sample text.'] },
      { id: 'investigations', title: 'Investigations', paragraphs: ['Sample text.'] },
      { id: 'management', title: 'Management', paragraphs: ['Sample text.'] },
      { id: 'follow-up', title: 'Follow-up', paragraphs: ['Sample text.'] },
    ],
  },
]
export const specialties = ['Cardiology', 'Endocrinology', 'Gastroenterology', 'Neurology']

export interface DrugRef { id: string; name: string }
export const drugCategories: { id: string; name: string; drugs: DrugRef[] }[] = [
  { id: 'anticoagulants', name: 'Anticoagulants', drugs: [{ id: 'drug-1', name: '[Drug name]' }] },
  { id: 'lipid-lowering', name: 'Lipid-lowering drugs', drugs: [] },
  { id: 'antibiotics', name: 'Antibiotics', drugs: [] },
  { id: 'antihypertensives', name: 'Antihypertensives', drugs: [] },
  { id: 'antidiabetics', name: 'Antidiabetic medications', drugs: [] },
]
export const drug = {
  id: 'drug-1',
  name: '[Drug name]',
  category: 'Anticoagulants',
  before: [
    { title: 'Questions to ask', items: ['Sample question one', 'Sample question two'], labLink: undefined as { label: string; to: string } | undefined },
    { title: 'Side effects and contraindications', items: ['Sample item one', 'Sample item two'], labLink: undefined as { label: string; to: string } | undefined },
    { title: 'Investigations', items: ['Sample item one'], labLink: { label: '[Investigation]', to: '/labs' } as { label: string; to: string } | undefined },
    { title: 'Monitoring and follow-up', items: ['Sample item one', 'Sample item two'], labLink: undefined as { label: string; to: string } | undefined },
  ],
  brands: [
    { name: '[Brand name one]', note: 'Optional dosage and selection note.' },
    { name: '[Brand name two]', note: '' },
  ],
  notes: ['Sample continuous note text for this drug.'],
}

export interface LabRange { label: string; value: string }
export interface Lab {
  id: string
  name: string
  category: string
  units: { unit: string; ranges: LabRange[] }[]
  note: string
  source: string
}
const ranges = (): LabRange[] => [
  { label: 'Normal', value: '0.0 – 0.0' },
  { label: 'Abnormal, category 1', value: '0.0 – 0.0' },
  { label: 'Abnormal, category 2', value: '> 0.0' },
]
export const labs: Lab[] = [
  {
    id: 'hba1c', name: 'HbA1c', category: 'Endocrine',
    units: [{ unit: '%', ranges: ranges() }, { unit: 'mmol/mol', ranges: ranges() }],
    note: 'Sample note about interpretation appears here.',
    source: 'Source: [Name] · Population: [Adults] · Lab: [Context]',
  },
  { id: 'inv-2', name: '[Investigation name]', category: 'Haematology', units: [{ unit: 'Unit', ranges: ranges() }], note: '', source: 'Source: [Name]' },
  { id: 'inv-3', name: '[Investigation name]', category: 'Biochemistry', units: [{ unit: 'Unit', ranges: ranges() }], note: '', source: 'Source: [Name]' },
]
export const labCategories = ['All', 'Haematology', 'Biochemistry', 'Endocrine']

export const historyQuickCheck = ['[Question to remember]', '[Red flag question]', '[Emergency-related question]']

/** Sample value until the review fields exist in the database (migration 0002). */
export const reviewDueCount = 3

export const recentItems = [
  { id: 'ri1', title: 'Heart Failure', sub: 'Management · edited 2h ago', kind: 'disease' as const, to: '/diseases/heart-failure' },
  { id: 'ri2', title: 'Handover checklist', sub: 'Ward Pearls · yesterday', kind: 'folder' as const, to: '/notes/ward-pearls' },
  { id: 'ri3', title: '[Drug name]', sub: 'Before prescribing · Mon', kind: 'drug' as const, to: '/drugs/drug-1' },
]
