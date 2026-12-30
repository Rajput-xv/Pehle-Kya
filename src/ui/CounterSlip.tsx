import { useCopy } from './language'
import { useState } from 'react'
import type { Move } from '../planner/solver'

export default function CounterSlip({ move, printedName, correctName }: {
  move: Move
  printedName: string
  correctName: string
}) {
  const t = useCopy()
  const [open, setOpen] = useState(false)
  const sources = [move.rule, ...move.rule.prerequisites]

  async function printSlip() {
    await document.fonts.ready
    window.print()
  }

  return (
    <div className="slip-panel">
      <div className="actions slip-controls">
        <button type="button" className="primary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? t.close : t.open}
        </button>
        {open && <button type="button" className="text-button" onClick={printSlip}>{t.print}</button>}
      </div>
      {open && (
        <article lang="en" className="counter-slip" aria-labelledby="slip-title">
          <header>
            <p className="slip-brand">Pehle Kya?</p>
            <h3 id="slip-title">Counter Slip <span lang="hi">काउंटर पर्ची</span></h3>
          </header>
          <div className="slip-languages">
            <div>
              <h4>Aadhaar surname spelling correction</h4>
              <p>Please correct the English spelling of my surname in Aadhaar to match my passport. Both spellings have the same pronunciation.</p>
              <p><strong>{t.office}</strong><br />{move.rule.office}</p>
              <p><strong>Presented for verification</strong><br />Original, currently valid Indian passport as proof of identity, and my Aadhaar.</p>
            </div>
            <div lang="hi">
              <h4>आधार में उपनाम की वर्तनी में सुधार</h4>
              <p>कृपया आधार में मेरे उपनाम की अंग्रेज़ी वर्तनी मेरे पासपोर्ट के अनुसार ठीक करें। दोनों वर्तनियों का उच्चारण एक जैसा है।</p>
              <p><strong>कार्यालय</strong><br />आधार नामांकन केंद्र या आधार सेवा केंद्र</p>
              <p><strong>सत्यापन के लिए प्रस्तुत दस्तावेज़</strong><br />पहचान के प्रमाण के रूप में मूल, वैध भारतीय पासपोर्ट और मेरा आधार।</p>
            </div>
          </div>
          <dl className="slip-names">
            <dt>Printed in Aadhaar <span lang="hi">आधार में दर्ज नाम</span></dt>
            <dd>{printedName}</dd>
            <dt>Correct as on passport <span lang="hi">पासपोर्ट के अनुसार सही नाम</span></dt>
            <dd>{correctName}</dd>
          </dl>
          <h4 className="slip-citation-heading">Official references <span lang="hi">आधिकारिक संदर्भ</span></h4>
          <p className="slip-rule">
            UIDAI accepts proof of identity for a minor English spelling correction with similar pronunciation. A valid Indian passport is listed as proof of identity.
          </p>
          <p className="slip-rule" lang="hi">
            यूआईडीएआई समान उच्चारण वाले छोटे अंग्रेज़ी वर्तनी सुधार के लिए पहचान का प्रमाण स्वीकार करता है। वैध भारतीय पासपोर्ट पहचान के प्रमाण की सूची में है।
          </p>
          <ul className="slip-references">
            {sources.map(source => (
              <li key={source.source_url}>
                <strong>{source.citation}</strong>
                {source.status === 'VERIFIED' && <span> · Checked <time dateTime={source.checked_on}>{source.checked_on}</time></span>}
                <a href={source.source_url} target="_blank" rel="noopener noreferrer">{source.source_url}</a>
              </li>
            ))}
          </ul>
        </article>
      )}
    </div>
  )
}
