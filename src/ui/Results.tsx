import { useEffect, useRef } from 'react'
import { documentIds, documents, type CaseInput, type CaseResult } from '../planner/case'
import CounterSlip from './CounterSlip'
import { aadhaarNameRule, type Evidence } from '../planner/rules'
import type { Move, SearchState } from '../planner/solver'

export function OfficialSource({ source }: { source: Evidence }) {
  return (
    <>
      <a href={source.source_url} target="_blank" rel="noopener noreferrer">{source.citation}</a>
      {source.status === 'VERIFIED' && <span className="checked">Checked <time dateTime={source.checked_on}>{source.checked_on}</time></span>}
    </>
  )
}

function Comparison({ state }: { state: SearchState }) {
  return (
    <table className="comparison">
      <caption>Details as entered</caption>
      <thead><tr><th scope="col">Record</th><th scope="col">Name</th><th scope="col">Date of birth</th></tr></thead>
      <tbody>
        {documentIds.filter(id => Object.hasOwn(state.matching, id)).map(id => (
          <tr key={id}>
            <th scope="row">{documents[id]}</th>
            <td>{state.matching[id].includes('name') ? 'Matches' : 'Differs'}</td>
            <td>{state.matching[id].includes('dob') ? 'Matches' : 'Differs'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Step({ move }: { move: Move }) {
  const { rule, before } = move
  const lastUpdate = rule.limit?.maximum === 2 && before.used[rule.limit.key] === 1
  return (
    <li className="step">
      <h3>Correct the spelling on Aadhaar</h3>
      <dl>
        <dt>Office</dt><dd>{rule.office}</dd>
        <dt>Carry</dt><dd><ul>{rule.carry.map(item => <li key={item}>{item}</li>)}</ul></dd>
      </dl>
      {lastUpdate && <p className="warning">You have one name update left. Check the spelling before you submit.</p>}
      <ul className="sources" aria-label="Official sources">
        {[rule, ...rule.prerequisites].map(source => (
          <li key={source.source_url}><OfficialSource source={source} /></li>
        ))}
      </ul>
    </li>
  )
}

export default function Results({ result, input }: { result: CaseResult; input: CaseInput }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [result])
  const { outcome, state } = result
  const slipMove = outcome.kind === 'path' ? outcome.moves.find(move => move.rule.id === aadhaarNameRule.id) : undefined

  function content() {
    switch (outcome.kind) {
      case 'already-correct':
        return <p>All the records you entered match. You have zero corrections to make.</p>
      case 'incomplete':
      case 'blocked':
        return <p>{outcome.message}</p>
      case 'limit':
        return (
          <>
            <p>You’ve used both ordinary Aadhaar name updates. Call UIDAI on {outcome.contact.phone} for guidance on exception review by the {outcome.contact.office}.</p>
            <ul className="sources">
              {aadhaarNameRule.prerequisites.filter(source => source.citation.includes('Handbook')).map(source => (
                <li key={source.source_url}><OfficialSource source={source} /></li>
              ))}
            </ul>
          </>
        )
      case 'missing-evidence':
        return (
          <>
            <p>There’s no verified order for every correction you entered. Please share the relevant official text and URL with the project maintainer if you have them.</p>
            <ul className="sources">
              {outcome.evidence.map(source => (
                <li key={source.source_url}><OfficialSource source={source} /><p>{source.evidence_needed}</p></li>
              ))}
            </ul>
          </>
        )
      case 'unreachable':
        return <p>No order works within the checked rules and the evidence you entered.</p>
      case 'path':
        return (
          <>
            <p>{outcome.moves.length === 1 ? 'One visit is enough under the checked rules.' : `${outcome.moves.length} visits under the checked rules.`}</p>
            <ol className="steps">{outcome.moves.map(move => <Step key={move.rule.id} move={move} />)}</ol>
          </>
        )
    }
  }

  return (
    <section className="results" aria-labelledby="result-heading">
      <h2 id="result-heading" tabIndex={-1} ref={heading}>Your correction order</h2>
      {content()}
      {state && <Comparison state={state} />}
      {slipMove && input.printed.aadhaar && (
        <CounterSlip move={slipMove} printedName={input.printed.aadhaar.name} correctName={input.intended.name} />
      )}
    </section>
  )
}
