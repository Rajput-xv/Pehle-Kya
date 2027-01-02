import { aadhaarNameRule, rules, type Field } from './rules'
import { isCorrect, shortestPath, type Move, type Outcome, type SearchState } from './solver'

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
  | { kind: 'incomplete'; message: 'record'; record: DocumentId | 'intended'; field: Field }
  | { kind: 'incomplete' | 'blocked'; message: 'invalid' | 'adult' | 'proof' | 'surname' | 'consent' | 'used' }
  | { kind: 'limit'; contact: NonNullable<typeof aadhaarNameRule.limit_contact> }
export type CaseResult = { outcome: CaseOutcome; state?: SearchState; independentMove?: Move }

function compareName(name: string) {
  return name.trim().replace(/\s+/g, ' ').toLowerCase()
}

// A narrow app guard, not a UIDAI test of pronunciation. Still require confirmation.
function minorSpelling(before: string, after: string) {
  const parts = /^([a-z]+(?: [a-z]+)*) ([a-z]+)$/
  const oldName = parts.exec(compareName(before))
  const newName = parts.exec(compareName(after))
  if (!oldName || !newName || oldName[1] !== newName[1]) return false
  const [short, long] = [oldName[2], newName[2]].sort((a, b) => a.length - b.length)
  if (short.length < 4 || long.length !== short.length + 1) return false
  // Permit one doubled letter, s/sh or a/ay. Leave other changes for manual review.
  for (let i = 1; i < long.length; i++) {
    if (long.slice(0, i) + long.slice(i + 1) !== short) continue
    const pair = long.slice(i - 1, i + 1)
    if (pair[0] === pair[1] || pair === 'sh' || pair === 'ay') return true
  }
  return false
}

function validDetails({ name, dob }: Details, today: string): boolean {
  if (dob > today || !name.trim() || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dob) || dob.startsWith('0000')) return false
  const date = new Date(`${dob}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === dob
}

export function assessCase({ intended, printed, updates, confirmed }: CaseInput,
  today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date()),
): CaseResult {
  const goals = documentIds.filter(id => printed[id] !== undefined)
  for (const record of ['intended' as const, ...goals]) {
    const details = record === 'intended' ? intended : printed[record]!
    if (!validDetails(details, today)) {
      const field = details.name.trim() ? 'dob' : 'name'
      return { outcome: { kind: 'incomplete', message: 'record', record, field } }
    }
  }
  if (!goals.length) {
    return { outcome: { kind: 'incomplete', message: 'invalid' } }
  }

  const matching: Record<string, Field[]> = {}
  for (const id of goals) {
    const details = printed[id]!
    matching[id] = []
    if (compareName(details.name) === compareName(intended.name)) matching[id].push('name')
    if (details.dob === intended.dob) matching[id].push('dob')
  }
  const hasCount = /^[0-9]+$/.test(updates) && Number.isSafeInteger(Number(updates))
  const state: SearchState = { matching, used: hasCount ? { aadhaarName: Number(updates) } : {} }
  if (goals.every(id => isCorrect(matching[id]))) {
    return { state, outcome: { kind: 'already-correct' } }
  }

  const surnameOnly = matching.aadhaar?.includes('dob') && !matching.aadhaar.includes('name')
  if (surnameOnly) {
    const eighteenthBirthday = String(Number(intended.dob.slice(0, 4)) + 18).padStart(4, '0') + intended.dob.slice(4)
    if (today < eighteenthBirthday) {
      return { state, outcome: { kind: 'blocked', message: 'adult' } }
    }
    if (!isCorrect(matching.passport)) {
      return { state, outcome: { kind: 'blocked', message: 'proof' } }
    }
    if (!minorSpelling(printed.aadhaar!.name, intended.name)) {
      return { state, outcome: { kind: 'blocked', message: 'surname' } }
    }
    if (!aadhaarNameRule.conditions.every(condition => confirmed.has(condition as Confirmation))) {
      return { state, outcome: { kind: 'blocked', message: 'consent' } }
    }
    if (!hasCount) {
      return { state, outcome: { kind: 'incomplete', message: 'used' } }
    }
    const { limit, limit_contact: contact } = aadhaarNameRule
    if (limit && contact && Number(updates) + limit.cost > limit.maximum) {
      return { state, outcome: { kind: 'limit', contact } }
    }
  }

  const outcome = shortestPath(state, goals, rules, confirmed)
  if (outcome.kind === 'missing-evidence' && surnameOnly) {
    // Never present an arbitrary prefix of an incomplete search as a full order.
    const single = shortestPath(state, ['aadhaar'], [aadhaarNameRule], confirmed)
    if (single.kind === 'path') return { state, outcome, independentMove: single.moves[0] }
  }
  return { state, outcome }
}
