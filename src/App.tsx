import { useState } from 'react'
import CaseForm from './CaseForm'
import { assessCase, type CaseInput, type CaseResult } from './case'

export default function App() {
  const [result, setResult] = useState<CaseResult>()

  function check(input: CaseInput) {
    setResult(assessCase(input))
  }

  return (
    <div className="web-view">
      <header className="masthead">
        <div className="shell">
          <span className="wordmark">Pehle Kya<span>?</span></span>
          <span className="masthead-note">Document correction planner</span>
        </div>
      </header>
      <main className="shell layout">
        <aside className="intro">
          <h1>Which record<br />comes <em>first?</em></h1>
          <p>Compare the details on your records and check whether there’s a verified order to fix them.</p>
          <div className="margin-note">
            <h2>What this covers</h2>
            <p>An ordinary Aadhaar surname spelling correction using a matching, valid Indian passport. You can also compare all five records.</p>
          </div>
          <div className="margin-note">
            <h2>Private on this page</h2>
            <p>Your entries stay in this browser tab. Enter names and dates only. Leave document and account numbers out.</p>
          </div>
        </aside>
        <div className="worksheet">
          <CaseForm onCheck={check} onEdit={() => setResult(undefined)} />
          <div role="status">
            {result && <p className="hint">Records checked.</p>}
          </div>
        </div>
      </main>
      <footer className="shell footer">Pehle Kya? <span aria-hidden="true">/</span> Document correction planner for India</footer>
    </div>
  )
}
