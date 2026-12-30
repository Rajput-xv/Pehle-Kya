import { describe, expect, test } from 'vitest'
import { assessCase, type CaseInput, type Confirmation, type Details } from './case'

const date = '1990-05-19'
const priorDate = '1990-05-18'
const confirmed = new Set<Confirmation>(['adultResident', 'validOwnOriginalIndianPassport', 'ordinarySurnameSpellingOnly'])

function scenario(name: string, oldName: string, outcome: string, options: {
  id: string
  oldDob?: string
  printed?: CaseInput['printed']
  updates?: string
  confirmed?: ReadonlySet<'adultResident' | 'validOwnOriginalIndianPassport' | 'ordinarySurnameSpellingOnly'>
}): { id: string; input: CaseInput; expected: string } {
  const intended: Details = { name: name.split(';')[0].trim(), dob: date }
  return {
    id: options.id,
    input: {
      intended,
      printed: options.printed ?? { pan: { name: oldName, dob: options.oldDob ?? date } },
      updates: options.updates ?? '0',
      confirmed: options.confirmed ?? confirmed,
    },
    expected: outcome,
  }
}

const cases = [
  scenario('Aarav Kumar; PAN spelling discrepancy', 'Aarav Kummar', 'missing-evidence', { id: '01' }),
  scenario('Aarav K. Kumar; initial versus full middle name', 'Aarav Kumar', 'missing-evidence', { id: '02' }),
  scenario('Aarav Kumar; middle initial omitted', 'Aarav R Kumar', 'missing-evidence', { id: '03' }),
  scenario('Aarav R Kumar; middle initial printed', 'Aarav Kumar', 'missing-evidence', { id: '04' }),
  scenario('A. R. Kumar; initials only', 'Aarav Raj Kumar', 'missing-evidence', { id: '05' }),
  scenario('Aarav Raj Kumar; initials on PAN', 'A R Kumar', 'missing-evidence', { id: '06' }),
  scenario('Mohammed Salim; Mohd abbreviation', 'Mohd Salim', 'missing-evidence', { id: '07' }),
  scenario('Mohd Salim; expanded Mohammed', 'Mohammed Salim', 'missing-evidence', { id: '08' }),
  scenario('Mohammed Salim; Mohammad variant', 'Mohammad Salim', 'missing-evidence', { id: '09' }),
  scenario('Mohammad Salim; Mohammed variant', 'Mohammed Salim', 'missing-evidence', { id: '10' }),
  scenario('Mohd. Salim; punctuation', 'Mohd Salim', 'missing-evidence', { id: '11' }),
  scenario('Salim; single name on PAN', 'Mohd Salim', 'missing-evidence', { id: '12' }),
  scenario('Salim; single name typo', 'Saleem', 'missing-evidence', { id: '13' }),
  scenario('Salim; exact spelling', 'Salim', 'already-correct', { id: '14' }),
  scenario('Rani; passport is the only record and is correct', 'unused', 'already-correct', { id: '15', printed: { passport: { name: 'Rani', dob: date } } }),
  scenario('Rani Devi; PAN spelling typo', 'Rani Davee', 'missing-evidence', { id: '16' }),
  scenario('Rani Devi; surname omitted', 'Rani', 'missing-evidence', { id: '17' }),
  scenario('Rani; surname added', 'Rani Devi', 'missing-evidence', { id: '18' }),
  scenario('Ayesha Khan; married surname change', 'Ayesha Ali', 'missing-evidence', { id: '19' }),
  scenario('Ayesha Ali; married surname reversed', 'Ayesha Khan', 'missing-evidence', { id: '20' }),
  scenario('Neha Sharma; married surname spelling', 'Neha Verma', 'missing-evidence', { id: '21' }),
  scenario('Neha Verma; married surname change outside spelling route', 'Neha Varma', 'blocked', { id: '22', confirmed: new Set(), printed: { aadhaar: { name: 'Neha Varma', dob: date }, passport: { name: 'Neha Verma', dob: date } } }),
  scenario('Mira Sharma; surname spelling proof control', 'Mira Sharrma', 'path', { id: '23', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; route blocked without confirmations', 'Mira Sharrma', 'blocked', { id: '24', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } }, confirmed: new Set() }),
  scenario('Mira Sharma; one update already used and one remains', 'Mira Sharrma', 'path', { id: '25', updates: '1', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; lifetime allowance exhausted', 'Mira Sharrma', 'limit', { id: '26', updates: '2', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharrma; Aadhaar full name differs before surname', 'Mira Sharrma', 'blocked', { id: '27', printed: { aadhaar: { name: 'Meera Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; no exact passport proof', 'Mira Sharrma', 'blocked', { id: '28', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: priorDate } } }),
  scenario('Mira Sharma; Aadhaar DOB also differs so special surname check does not apply', 'Mira Sharrma', 'missing-evidence', { id: '29', printed: { aadhaar: { name: 'Mira Sharrma', dob: priorDate }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; PAN date typo with correct name', 'Mira Sharma', 'missing-evidence', { id: '30', oldDob: priorDate }),
  scenario('Mira Sharma; PAN name and date both differ', 'Mira Sharrma', 'missing-evidence', { id: '31', oldDob: priorDate }),
  scenario('Mira Sharma; all supplied records already correct', 'Mira Sharma', 'already-correct', { id: '32', printed: { aadhaar: { name: 'Mira Sharma', dob: date }, pan: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; one correct and one incorrect record', 'Mira Sharma', 'missing-evidence', { id: '33', printed: { passport: { name: 'Mira Sharma', dob: date }, pan: { name: 'Mira Sharrma', dob: date } } }),
  scenario('Mira Sharma; correct date on one record only', 'Mira Sharma', 'missing-evidence', { id: '34', printed: { pan: { name: 'Mira Sharma', dob: priorDate } } }),
  scenario('Mira Sharma; invalid date rejected', 'Mira Sharrma', 'incomplete', { id: '35', printed: { pan: { name: 'Mira Sharrma', dob: '1990-02-30' } } }),
  scenario('Mira Sharma; impossible leap day rejected', 'Mira Sharrma', 'incomplete', { id: '36', printed: { pan: { name: 'Mira Sharrma', dob: '1991-02-29' } } }),
  scenario('Mira Sharma; blank printed name rejected', ' ', 'incomplete', { id: '37' }),
  scenario('Mira Sharma; empty date rejected', 'Mira Sharrma', 'incomplete', { id: '38', printed: { pan: { name: 'Mira Sharrma', dob: '' } } }),
  scenario('Mira Sharma; missing records rejected', 'Mira Sharrma', 'incomplete', { id: '39', printed: {} }),
  scenario('Mira Sharma; unsafe Aadhaar count rejected when needed', 'Mira Sharrma', 'incomplete', { id: '40', updates: '9007199254740992', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; nonnumeric Aadhaar count requests count', 'Mira Sharrma', 'incomplete', { id: '41', updates: 'one', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; negative count requests count', 'Mira Sharrma', 'incomplete', { id: '42', updates: '-1', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; count with leading zeros is accepted', 'Mira Sharrma', 'path', { id: '43', updates: '01', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; case-only surname difference is not ordinary spelling route', 'Mira Sharma', 'blocked', { id: '44', printed: { aadhaar: { name: 'Mira SHARMA', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Sharma; punctuation change is not ordinary spelling route', 'Mira Sharma', 'blocked', { id: '45', printed: { aadhaar: { name: 'Mira-Sharma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('Mira Devi Sharma; two-word given name with surname spelling change', 'Mira Devi Sharma', 'path', { id: '46', printed: { aadhaar: { name: 'Mira Devi Sharrma', dob: date }, passport: { name: 'Mira Devi Sharma', dob: date } } }),
  scenario('Mira R Devi Sharma; given-name initial change blocks surname route', 'Mira R Devi Sharma', 'blocked', { id: '47', printed: { aadhaar: { name: 'Mira Devi Sharrma', dob: date }, passport: { name: 'Mira R Devi Sharma', dob: date } } }),
  scenario('Vijay Kumar; PAN name exact and DOB exact', 'Vijay Kumar', 'already-correct', { id: '48' }),
  scenario('Fatima Noor; DOB-only discrepancy on PAN', 'Fatima Noor', 'missing-evidence', { id: '49', oldDob: priorDate }),
  scenario('Kavita Joshi; exact Aadhaar and passport positive control', 'unused', 'already-correct', { id: '50', printed: { aadhaar: { name: 'Kavita Joshi', dob: date }, passport: { name: 'Kavita Joshi', dob: date } } }),
] as const

describe('50 synthetic assessCase cases', () => {
  test('the matrix contains 50 distinct cases', () => {
    expect(cases).toHaveLength(50)
    expect(new Set(cases.map(({ id }) => id)).size).toBe(50)
    expect(new Set(cases.map(({ input }) => JSON.stringify(input))).size).toBeGreaterThan(40)
  })

  test.each(cases)('$id $input.intended.name — $expected', ({ input, expected }) => {
    expect(assessCase(input).outcome.kind).toBe(expected)
  })
})
