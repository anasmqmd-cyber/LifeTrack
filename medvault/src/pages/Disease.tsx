import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Header } from '../components/Header'
import { EmptyState, H2, Page, Title } from '../components/ui'
import { diseases } from '../data/sample'
import DbDisease from './DbDisease'
import { effectiveReviewStatus, reviewLabel } from '../domain/review'

function SampleDisease() {
  const { id = '' } = useParams()
  const disease = diseases.find((d) => d.id === id)
  const [editing, setEditing] = useState(false)
  const [active, setActive] = useState('')

  if (!disease) return <Page><Header back={{ to: '/diseases', label: 'Diseases' }} /><EmptyState title="Not found" body="This disease page does not exist." /></Page>

  const today = new Date().toISOString().slice(0, 10)
  const status = effectiveReviewStatus(disease.review, today)
  const jump = (sid: string) => {
    setActive(sid)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(sid)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <Page>
      <Header back={{ to: '/diseases', label: disease.specialty }}
        right={<button onClick={() => setEditing((e) => !e)} className="-mr-2 min-h-11 px-2 text-[16px]">{editing ? 'Done' : 'Edit'}</button>} />
      <Title sub={'Review status: ' + reviewLabel(status)}>{disease.title}</Title>

      <nav aria-label="Sections" className="sticky top-0 z-10 -mx-5 mt-3 flex overflow-x-auto border-b border-line bg-bg px-5">
        {disease.sections.map((s) => (
          <button key={s.id} onClick={() => jump(s.id)}
            className={'mr-5 min-h-11 whitespace-nowrap text-[14px] ' + (active === s.id || (!active && s.id === disease.sections[0].id) ? 'border-b-2 border-accent font-semibold text-accent' : 'text-mute')}>
            {s.title}
          </button>
        ))}
      </nav>

      {editing ? <p className="mt-4 rounded-lg bg-fill px-3 py-2 text-[13px] text-mute">Edit mode is a preview only. Adding, moving and deleting sections arrives in the Notes phase.</p> : null}

      {disease.sections.map((s) => (
        <section key={s.id}>
          <H2 id={s.id}>{s.title}</H2>
          {s.paragraphs.map((p, i) => <p key={i} className="mb-3 leading-relaxed">{p}</p>)}
          {s.links ? (
            <p className="mb-3">
              {s.links.map((l, i) => (
                <span key={l.label}>{i > 0 ? ', ' : ''}<Link to={l.to} className="text-accent underline underline-offset-4">{l.label}</Link></span>
              ))}
            </p>
          ) : null}
          {s.source ? <div className="text-[13px] text-mute"><span className="font-semibold">Referenced</span> · {s.source}</div> : null}
        </section>
      ))}
    </Page>
  )
}

export default function DiseaseRoute() {
  const { id = '' } = useParams()
  return diseases.some((d) => d.id === id) ? <SampleDisease /> : <DbDisease id={id} />
}
