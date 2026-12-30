import { useEffect, useState } from 'react'
import { Language, useCopy } from './ui/language'
import CaseForm from './ui/CaseForm'
import { assessCase, type CaseInput, type CaseResult } from './planner/case'
import Results from './ui/Results'

function SponsorButton() {
  const t = useCopy()
  const [show, setShow] = useState(false)
  if (!show) {
    return (
      <button className="text-button" onClick={() => setShow(true)}>
        ♡ {t.sponsor}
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
  const [language, setLanguage] = useState<'en' | 'hi'>('en')
  useEffect(() => {
    document.documentElement.lang = language === 'hi' ? 'hi-IN' : 'en-IN'
  }, [language])

  return (
    <Language.Provider value={language}>
      <header className="masthead">
        <div className="shell">
          <span className="wordmark" lang="en">Pehle Kya<span>?</span></span>
          <div className="languages" role="group" aria-label={language === 'hi' ? 'भाषा' : 'Language'}>
            <button lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English</button>
            <button lang="hi" aria-pressed={language === 'hi'} onClick={() => setLanguage('hi')}>हिन्दी</button>
          </div>
        </div>
      </header>
      <Worksheet hindi={language === 'hi'} />
    </Language.Provider>
  )
}

function Worksheet({ hindi }: { hindi: boolean }) {
  const t = useCopy()
  const [report, setReport] = useState<{ result: CaseResult; input: CaseInput }>()

  function check(input: CaseInput) {
    setReport({ result: assessCase(input), input })
  }

  return (
    <div className="web-view">
      <main className="shell layout">
        <aside className="intro">
          <h1>{hindi ? <>पहले क्या<br /> <em>ठीक कराएँ?</em></> : <>Which record<br /> comes <em>first?</em></>}</h1>
          <p>{t.intro}</p>
          <div className="margin-note">
            <h2>{t.scope}</h2>
            <p>{t.coverage}</p>
          </div>
          <div className="margin-note">
            <h2>{t.privacy}</h2>
            <p>{t.privateNote}</p>
          </div>
        </aside>
        <div className="worksheet">
          <CaseForm onCheck={check} onEdit={() => setReport(undefined)} />
          {report && <Results result={report.result} input={report.input} />}
        </div>
      </main>
      <footer className="shell footer">
        <div>Pehle Kya? <span aria-hidden="true">/</span> {t.author}</div>
        <SponsorButton />
      </footer>
    </div>
  )
}
