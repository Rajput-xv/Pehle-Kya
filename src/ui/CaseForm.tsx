import { useCopy } from './language'
import type { FormEvent } from 'react'
import { documentIds, type CaseInput, type Confirmation } from '../planner/case'

type Props = {
  onCheck: (input: CaseInput) => void
  onEdit: () => void
}

function DetailsFields({ id, title, required = false }: {
  id: string
  title: string
  required?: boolean
}) {
  const t = useCopy()
  return (
    <fieldset className="details-fields">
      <legend>{title}</legend>
      <div className="paired">
        <label>
          {t.fullName}
          <input name={`${id}-name`} type="text" required={required} maxLength={120} spellCheck={false} />
        </label>
        <label>
          {t.dob}
          <input name={`${id}-dob`} type="date" required={required} min="0001-01-01" max="9999-12-31" />
        </label>
      </div>
    </fieldset>
  )
}

export default function CaseForm({ onCheck, onEdit }: Props) {
  const t = useCopy()
  const { documents, confirmations } = t

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (key: string) => String(data.get(key) ?? '')
    const details = (id: string) => ({ name: read(`${id}-name`), dob: read(`${id}-dob`) })
    const printed: CaseInput['printed'] = {}
    for (const id of documentIds) {
      const entry = details(id)
      if (entry.name || entry.dob) printed[id] = entry
    }
    const confirmed = new Set((Object.keys(confirmations) as Confirmation[]).filter(id => data.has(id)))
    onCheck({ intended: details('intended'), printed, updates: read('updates'), confirmed })
  }

  return (
    <form className="case-form" autoComplete="off" onSubmit={submit} onInput={onEdit} onReset={onEdit}>
      <section className="form-section">
        <h2>{t.intended}</h2>
        <DetailsFields id="intended" title={t.correct} required />
      </section>

      <section className="form-section">
        <h2>{t.printed}</h2>
        <p className="hint">{t.hint}</p>
        <DetailsFields id="aadhaar" title={documents.aadhaar} />
        <DetailsFields id="passport" title={documents.passport} />
        <details className="other-records">
          <summary>{t.other}</summary>
          <DetailsFields id="pan" title={documents.pan} />
          <DetailsFields id="class10" title={documents.class10} />
          <DetailsFields id="bank" title={documents.bank} />
        </details>
      </section>

      <section className="form-section">
        <h2>{t.check}</h2>
        <p className="hint">{t.when}</p>
        <label className="count-field">
          {t.count}
          <input name="updates" type="text" inputMode="numeric" pattern="[0-9]+" maxLength={16} />
        </label>
        <fieldset className="checks">
          <legend>{t.confirm}</legend>
          {(Object.keys(confirmations) as Confirmation[]).map(id => (
            <label key={id}>
              <input type="checkbox" name={id} />
              <span>{confirmations[id]}</span>
            </label>
          ))}
        </fieldset>
      </section>

      <div className="actions">
        <button type="submit" className="primary">{t.submit} <span aria-hidden="true">→</span></button>
        <button type="reset" className="text-button">{t.clear}</button>
      </div>
    </form>
  )
}
