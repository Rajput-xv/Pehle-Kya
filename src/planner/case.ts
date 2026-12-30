import { aadhaarNameRule, rules, type Field } from './rules'
import { isCorrect, shortestPath, type Outcome, type SearchState } from './solver'

export const documents = {
  aadhaar: 'Aadhaar',
  passport: 'Indian passport',
  pan: 'PAN',
  class10: 'Class 10 certificate',
  bank: 'Bank account',
}
export type DocumentId = keyof typeof documents
export const documentIds = Object.keys(documents) as DocumentId[]
export type Details = { name: string; dob: string }

export const confirmations = {
  adultResident: 'I am an adult resident.',
  validOwnOriginalIndianPassport: 'I have my own original Indian passport, and it is currently valid.',
  ordinarySurnameSpellingOnly: 'Only the English spelling of my existing surname changes, and it sounds the same. This is an ordinary correction, with no other name change, operator typo or transliteration error.',
}
export type Confirmation = keyof typeof confirmations
export type CaseInput = {
  intended: Details
  printed: Partial<Record<DocumentId, Details>>
  updates: string
  confirmed: ReadonlySet<Confirmation>
}

type CaseOutcome =
  | Outcome
  | { kind: 'incomplete'; message: string }
  | { kind: 'blocked'; message: string }
  | { kind: 'limit'; contact: NonNullable<typeof aadhaarNameRule.limit_contact> }
export type CaseResult = { outcome: CaseOutcome; state?: SearchState }

function validDetails({ name, dob }: Details, today: string): boolean {
  if (dob > today || !name.trim() || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dob) || dob.startsWith('0000')) return false
  const date = new Date(`${dob}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === dob
}

export function assessCase({ intended, printed, updates, confirmed }: CaseInput,
  today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date()),
): CaseResult {
  const goals = documentIds.filter(id => printed[id] !== undefined)
  if (!validDetails(intended, today) || goals.length === 0 || goals.some(id => !validDetails(printed[id]!, today))) {
    return { outcome: { kind: 'incomplete', message: 'Enter a full name and a complete, valid date for each record you’ve added.' } }
  }

  const matching: Record<string, Field[]> = {}
  for (const id of goals) {
    const details = printed[id]!
    matching[id] = []
    if (details.name === intended.name) matching[id].push('name')
    if (details.dob === intended.dob) matching[id].push('dob')
  }
  const hasCount = /^[0-9]+$/.test(updates) && Number.isSafeInteger(Number(updates))
  const state: SearchState = { matching, used: hasCount ? { aadhaarName: Number(updates) } : {} }
  if (goals.every(id => isCorrect(matching[id]))) {
    return { state, outcome: { kind: 'already-correct' } }
  }

  if (matching.aadhaar?.includes('dob') && !matching.aadhaar.includes('name')) {
    const eighteenthBirthday = String(Number(intended.dob.slice(0, 4)) + 18).padStart(4, '0') + intended.dob.slice(4)
    if (today < eighteenthBirthday) {
      return { state, outcome: { kind: 'blocked', message: 'This spelling check is only for adults.' } }
    }
    if (!isCorrect(matching.passport)) {
      return { state, outcome: { kind: 'blocked', message: 'This Aadhaar check needs an Indian passport with the exact intended name and date of birth.' } }
    }
    // The declaration identifies the surname. This separate check only rules out
    // changes outside the final word, punctuation and case-only differences.
    const ordinaryPattern = /^([a-z]+(?: +[a-z]+)*) +([a-z]+)$/i
    const oldParts = ordinaryPattern.exec(printed.aadhaar!.name.toLowerCase())
    const newParts = ordinaryPattern.exec(intended.name.toLowerCase())
    if (!oldParts || !newParts || oldParts[1] !== newParts[1] || oldParts[2] === newParts[2]) {
      return { state, outcome: { kind: 'blocked', message: 'This check covers English spelling changes in the final word only. The spelling before it must match.' } }
    }
    if (!aadhaarNameRule.conditions.every(condition => confirmed.has(condition as Confirmation))) {
      return { state, outcome: { kind: 'blocked', message: 'Check the three confirmations. This route needs all three.' } }
    }
    if (!hasCount) {
      return { state, outcome: { kind: 'incomplete', message: 'Enter how many counted Aadhaar name updates you’ve already used.' } }
    }
    const { limit, limit_contact: contact } = aadhaarNameRule
    if (limit && contact && Number(updates) + limit.cost > limit.maximum) {
      return { state, outcome: { kind: 'limit', contact } }
    }
  }

  return { state, outcome: shortestPath(state, goals, rules, confirmed) }
}
