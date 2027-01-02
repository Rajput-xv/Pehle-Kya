import { expect, test } from 'vitest'
import { assessCase, type CaseInput } from './case'

const intended = { name: 'Mira Sharma', dob: '1990-05-19' }
const input: CaseInput = {
  intended,
  printed: { aadhaar: { ...intended, name: 'Mira Sharrma' }, passport: intended },
  updates: '1',
  confirmed: new Set(['adultResident', 'validOwnOriginalIndianPassport', 'ordinarySurnameSpellingOnly']),
}

test('the confirmed Aadhaar case uses the already-correct passport and consumes one update', () => {
  const { outcome } = assessCase(input)
  expect(outcome.kind).toBe('path')
  if (outcome.kind !== 'path') return
  expect(outcome.moves).toHaveLength(1)
  const [move] = outcome.moves
  expect(move.rule.proof).toBe('passport')
  expect(move.before.matching.passport).toEqual(['name', 'dob'])
  expect(move.after.matching.aadhaar).toEqual(['name', 'dob'])
  expect(move.after.used.aadhaarName).toBe(2)
})

test('the real route stops on missing consent, mismatched proof, or exhausted allowance', () => {
  expect(assessCase({ ...input, confirmed: new Set() }).outcome.kind).toBe('blocked')
  expect(assessCase({ ...input, printed: { ...input.printed, passport: { ...intended, dob: '1991-05-19' } } }).outcome.kind).toBe('blocked')
  expect(assessCase({ ...input, updates: '2' }).outcome.kind).toBe('limit')
})

test('matching records require no moves and an unsupported PAN discrepancy needs evidence', () => {
  expect(assessCase({ ...input, printed: { passport: intended } }).outcome.kind).toBe('already-correct')
  expect(assessCase({ ...input, printed: { pan: { ...intended, name: 'Mira Sharrma' } } }).outcome.kind).toBe('missing-evidence')
})

test.each([['2020-01-01', 'blocked'], ['2099-01-01', 'incomplete']])(
  'an adult declaration cannot override DOB %s', (dob, kind) => {
    const passport = { ...intended, dob }
    const aadhaar = { name: 'Mira Sharrma', dob }
    expect(assessCase({ ...input, intended: passport, printed: { aadhaar, passport } },
      '2026-12-30').outcome.kind).toBe(kind)
  },
)

test('only ask for evidence for the unresolved PAN', () => {
  const pan = { ...intended, name: 'Mira Sharama' }
  const { outcome } = assessCase({ ...input, printed: { ...input.printed, pan } })
  expect(outcome).toMatchObject({ kind: 'missing-evidence', evidence: [{ target: 'pan' }] })
})

const asha = { ...intended, name: 'Asha Sharma' }
const aadhaar = { ...asha, name: 'Asha Sarma' }
const example = { ...input, intended: asha, printed: { aadhaar, passport: asha } }

test('an unresolved PAN leaves the verified Aadhaar move available', () => {
  const result = assessCase({ ...example, printed: { ...example.printed, pan: aadhaar } })
  expect(result).toMatchObject({
    outcome: { kind: 'missing-evidence', evidence: [{ target: 'pan' }] },
    independentMove: { rule: { target: 'aadhaar', proof: 'passport' } },
  })
  expect(assessCase({ ...example, updates: '2', printed: { ...example.printed, pan: aadhaar } }))
    .not.toHaveProperty('independentMove')
})

test.each(['Asha Verma', 'Asha Sharna', 'Anya Sarma'])('rejects %s even after confirmation', name => {
  expect(assessCase({ ...example, printed: { aadhaar: { ...asha, name }, passport: asha } }).outcome.kind)
    .toBe('blocked')
})

test.each(['ASHA SHARMA', ' Asha Sharma ', 'Asha   Sharma'])('compares %s without formatting noise', name => {
  const formatted = { ...asha, name }
  expect(assessCase({ ...example, printed: { aadhaar, passport: formatted } }).outcome.kind).toBe('path')
  expect(assessCase({ ...example, printed: { aadhaar: formatted } }).outcome.kind).toBe('already-correct')
})
