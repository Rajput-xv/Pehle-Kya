import type { FormEvent } from 'react'
import { confirmations, documentIds, documents, type CaseInput, type Confirmation } from '../planner/case'

type Props = {
  onCheck: (input: CaseInput) => void
  onEdit: () => void
}

function DetailsFields({ id, title, required = false }: {
  id: string
  title: string
  required?: boolean
}) {
  return (
    <fieldset className="details-fields">
      <legend>{title}</legend>
      <div className="paired">
        <label>
          Full name
          <input name={`${id}-name`} type="text" required={required} maxLength={120} spellCheck={false} />
        </label>
        <label>
          Date of birth
          <input name={`${id}-dob`} type="date" required={required} min="0001-01-01" max="9999-12-31" />
        </label>
      </div>
    </fieldset>
  )
}

export default function CaseForm({ onCheck, onEdit }: Props) {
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
        <h2>What should the records say?</h2>
        <DetailsFields id="intended" title="Correct details" required />
      </section>

      <section className="form-section">
        <h2>What’s printed now?</h2>
        <p className="hint">Copy the English names and dates as printed. Leave a record blank to skip it.</p>
        <DetailsFields id="aadhaar" title={documents.aadhaar} />
        <DetailsFields id="passport" title={documents.passport} />
        <details className="other-records">
          <summary>PAN, Class 10 certificate and bank account</summary>
          <DetailsFields id="pan" title={documents.pan} />
          <DetailsFields id="class10" title={documents.class10} />
          <DetailsFields id="bank" title={documents.bank} />
        </details>
      </section>

      <section className="form-section">
        <h2>Aadhaar spelling check</h2>
        <p className="hint">Fill this section if you’re checking a surname spelling correction in Aadhaar.</p>
        <label className="count-field">
          Counted Aadhaar name updates already used
          <input name="updates" type="text" inputMode="numeric" pattern="[0-9]+" maxLength={16} />
        </label>
        <fieldset className="checks">
          <legend>Confirm all three for this route</legend>
          {(Object.keys(confirmations) as Confirmation[]).map(id => (
            <label key={id}>
              <input type="checkbox" name={id} />
              <span>{confirmations[id]}</span>
            </label>
          ))}
        </fieldset>
      </section>

      <div className="actions">
        <button type="submit" className="primary">Check my records <span aria-hidden="true">→</span></button>
        <button type="reset" className="text-button">Clear entries</button>
      </div>
    </form>
  )
}
