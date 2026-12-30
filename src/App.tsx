import { useState } from 'react'
import CaseForm from './ui/CaseForm'
import { assessCase, type CaseInput, type CaseResult } from './planner/case'
import Results from './ui/Results'

function SponsorButton() {
  const [show, setShow] = useState(false)
  if (!show) {
    return (
      <button className="text-button" onClick={() => setShow(true)}>
        ♡ Show GitHub Sponsor button
      </button>
    )
  }
  return (
    <iframe
      src="https://github.com/sponsors/Rajput-xv/button"
      title="Sponsor Rajput-xv"
      referrerPolicy="no-referrer"
      height="32"
      width="114"
      style={{ border: 0, borderRadius: 6 }}
    />
  )
}

export default function App() {
  const [report, setReport] = useState<{ result: CaseResult; input: CaseInput }>()

  function check(input: CaseInput) {
    setReport({ result: assessCase(input), input })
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
          <h1>Which record<br /> comes <em>first?</em></h1>
          <p>Compare the details on your records and check whether there’s a verified order to fix them.</p>
          <div className="margin-note">
            <h2>What this covers</h2>
            <p>An ordinary Aadhaar surname spelling correction using a matching, valid Indian passport. You can also compare all five records.</p>
          </div>
          <div className="margin-note">
            <h2>Private on this page</h2>
            <p>Your entries stay in this browser tab. Leave document and account numbers out.</p>
          </div>
        </aside>
        <div className="worksheet">
          <CaseForm onCheck={check} onEdit={() => setReport(undefined)} />
          {report && <Results result={report.result} input={report.input} />}
        </div>
      </main>
      <footer className="shell footer">
        <div>Pehle Kya? <span aria-hidden="true">/</span> Built by Yash Verma</div>
        <SponsorButton />
      </footer>
    </div>
  )
}
