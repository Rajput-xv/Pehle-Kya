import { Language, useCopy, evidenceHint } from './language'
import { useContext, useEffect, useRef } from 'react'
import { documentIds, type CaseInput, type CaseResult } from '../planner/case'
import CounterSlip from './CounterSlip'
import { aadhaarNameRule, type Evidence } from '../planner/rules'
import type { Move, SearchState } from '../planner/solver'

export function OfficialSource({ source }: { source: Evidence }) {
  const t = useCopy()
  return (
    <>
      <a lang="en" href={source.source_url} target="_blank" rel="noopener noreferrer">{source.citation}</a>
      {source.status === 'VERIFIED' && <span className="checked">{t.checked} <time dateTime={source.checked_on}>{source.checked_on}</time></span>}
    </>
  )
}

function Comparison({ state }: { state: SearchState }) {
  const t = useCopy()
  return (
    <table className="comparison">
      <caption>{t.details}</caption>
      <thead><tr><th scope="col">{t.record}</th><th scope="col">{t.name}</th><th scope="col">{t.dob}</th></tr></thead>
      <tbody>
        {documentIds.filter(id => Object.hasOwn(state.matching, id)).map(id => (
          <tr key={id}>
            <th scope="row">{t.documents[id]}</th>
            <td>{state.matching[id].includes('name') ? t.matches : t.differs}</td>
            <td>{state.matching[id].includes('dob') ? t.matches : t.differs}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Step({ move }: { move: Move }) {
  const t = useCopy()
  const hindi = useContext(Language) === 'hi'
  const { rule, before } = move
  const lastUpdate = rule.limit?.maximum === 2 && before.used[rule.limit.key] === 1
  return (
    <li className="step">
      <h3>{t.step}</h3>
      <dl>
        <dt>{t.office}</dt><dd>{hindi ? 'आधार नामांकन केंद्र या आधार सेवा केंद्र' : rule.office}</dd>
        <dt>{t.carry}</dt><dd><ul>{(hindi ? ['सही नाम वाला मूल और वैध भारतीय पासपोर्ट', 'अपना आधार'] : rule.carry).map(item => <li key={item}>{item}</li>)}</ul></dd>
      </dl>
      {lastUpdate && <p className="warning">{t.last}</p>}
      <ul className="sources" aria-label={t.sources}>
        {[rule, ...rule.prerequisites].map(source => (
          <li key={source.source_url}><OfficialSource source={source} /></li>
        ))}
      </ul>
    </li>
  )
}

export default function Results({ result, input }: { result: CaseResult; input: CaseInput }) {
  const t = useCopy()
  const hindi = useContext(Language) === 'hi'
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [result])
  const { outcome, state, independentMove } = result
  const slipMove = outcome.kind === 'path' ? outcome.moves.find(move => move.rule.id === aadhaarNameRule.id) : independentMove
  const title = {
    'already-correct': t.matched,
    incomplete: t.incomplete,
    blocked: t.blocked,
    limit: t.limit,
    'missing-evidence': independentMove ? t.partial : t.pending,
    unreachable: t.pending,
    path: t.order,
  }[outcome.kind]

  function content() {
    switch (outcome.kind) {
      case 'already-correct':
        return <p>{t.done}</p>
      case 'incomplete':
      case 'blocked':
        if (outcome.message === 'record') {
          const label = outcome.record === 'intended' ? t.correct : t.documents[outcome.record]
          return <p><strong>{label}</strong> — {outcome.field === 'dob' ? t.needDob : t.needName}</p>
        }
        return (
          <>
            <p>{t[outcome.message]}</p>
            {outcome.message === 'proof' && <OfficialSource source={aadhaarNameRule} />}
          </>
        )
      case 'limit':
        return (
          <>
            <p>{hindi
              ? <>आधार में नाम बदलने के दोनों सामान्य मौके इस्तेमाल हो चुके हैं। क्षेत्रीय कार्यालय में अपवाद की समीक्षा के बारे में जानने के लिए UIDAI को {outcome.contact.phone} पर कॉल करें।</>
              : <>You’ve used both ordinary Aadhaar name updates. Call UIDAI on {outcome.contact.phone} for guidance on exception review by the {outcome.contact.office}.</>}</p>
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
            {independentMove ? (
              <>
                <p>{t.separate}</p>
                <ol className="steps"><Step move={independentMove} /></ol>
                <h3>{t.pending}</h3>
              </>
            ) : <p>{t.missing}</p>}
            <ul className="sources">
              {outcome.evidence.map(source => (
                <li key={source.source_url}><OfficialSource source={source} /><p>{evidenceHint(source, hindi)}</p></li>
              ))}
            </ul>
            <p className="hint">{t.shareRule}</p>
          </>
        )
      case 'unreachable':
        return <p>{t.unreachable}</p>
      case 'path':
        return (
          <>
            <p>{outcome.moves.length === 1 ? t.once : hindi ? `${outcome.moves.length} बार जाना होगा।` : `${outcome.moves.length} visits under the checked rules.`}</p>
            <ol className="steps">{outcome.moves.map(move => <Step key={move.rule.id} move={move} />)}</ol>
          </>
        )
    }
  }

  return (
    <section className="results" aria-labelledby="result-heading">
      <h2 id="result-heading" tabIndex={-1} ref={heading}>{title}</h2>
      {content()}
      {state && <Comparison state={state} />}
      {slipMove && input.printed.aadhaar && input.printed.passport && (
        <CounterSlip move={slipMove} printedName={input.printed.aadhaar.name.trim()} correctName={input.printed.passport.name.trim()} />
      )}
    </section>
  )
}
