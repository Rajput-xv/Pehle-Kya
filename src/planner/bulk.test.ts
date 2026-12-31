import { describe, expect, test } from 'vitest'
import { assessCase, type CaseInput, type Confirmation, type Details } from './case'

const date = '1990-05-19'
const passportPair = { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } }
const priorDate = '1990-05-18'
const confirmed = new Set<Confirmation>(['adultResident', 'validOwnOriginalIndianPassport', 'ordinarySurnameSpellingOnly'])

function scenario(label: string, name: string, oldName: string, outcome: string, options: {
  id: string
  oldDob?: string
  printed?: CaseInput['printed']
  updates?: string
  confirmed?: ReadonlySet<'adultResident' | 'validOwnOriginalIndianPassport' | 'ordinarySurnameSpellingOnly'>
}): { id: string; label: string; input: CaseInput; expected: string } {
  const intended: Details = { name, dob: date }
  return {
    id: options.id, label,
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
  scenario('PAN spelling discrepancy', 'Aarav Kumar', 'Aarav Kummar', 'missing-evidence', { id: '01' }),
  scenario('initial versus full middle name', 'Aarav K. Kumar', 'Aarav Kumar', 'missing-evidence', { id: '02' }),
  scenario('middle initial omitted', 'Aarav Kumar', 'Aarav R Kumar', 'missing-evidence', { id: '03' }),
  scenario('middle initial printed', 'Aarav R Kumar', 'Aarav Kumar', 'missing-evidence', { id: '04' }),
  scenario('initials only', 'A. R. Kumar', 'Aarav Raj Kumar', 'missing-evidence', { id: '05' }),
  scenario('initials on PAN', 'Aarav Raj Kumar', 'A R Kumar', 'missing-evidence', { id: '06' }),
  scenario('Mohd abbreviation', 'Mohammed Salim', 'Mohd Salim', 'missing-evidence', { id: '07' }),
  scenario('expanded Mohammed', 'Mohd Salim', 'Mohammed Salim', 'missing-evidence', { id: '08' }),
  scenario('Mohammad variant', 'Mohammed Salim', 'Mohammad Salim', 'missing-evidence', { id: '09' }),
  scenario('Mohammed variant', 'Mohammad Salim', 'Mohammed Salim', 'missing-evidence', { id: '10' }),
  scenario('punctuation', 'Mohd. Salim', 'Mohd Salim', 'missing-evidence', { id: '11' }),
  scenario('single name on PAN', 'Salim', 'Mohd Salim', 'missing-evidence', { id: '12' }),
  scenario('single name typo', 'Salim', 'Saleem', 'missing-evidence', { id: '13' }),
  scenario('exact spelling', 'Salim', 'Salim', 'already-correct', { id: '14' }),
  scenario('passport is the only record and is correct', 'Rani', 'unused', 'already-correct', { id: '15', printed: { passport: { name: 'Rani', dob: date } } }),
  scenario('PAN spelling typo', 'Rani Devi', 'Rani Davee', 'missing-evidence', { id: '16' }),
  scenario('surname omitted', 'Rani Devi', 'Rani', 'missing-evidence', { id: '17' }),
  scenario('surname added', 'Rani', 'Rani Devi', 'missing-evidence', { id: '18' }),
  scenario('married surname change', 'Ayesha Khan', 'Ayesha Ali', 'missing-evidence', { id: '19' }),
  scenario('married surname reversed', 'Ayesha Ali', 'Ayesha Khan', 'missing-evidence', { id: '20' }),
  scenario('married surname spelling', 'Neha Sharma', 'Neha Verma', 'missing-evidence', { id: '21' }),
  scenario('married surname change outside spelling route', 'Neha Verma', 'Neha Varma', 'blocked', { id: '22', confirmed: new Set(), printed: { aadhaar: { name: 'Neha Varma', dob: date }, passport: { name: 'Neha Verma', dob: date } } }),
  scenario('surname spelling proof control', 'Mira Sharma', 'Mira Sharrma', 'path', { id: '23', printed: passportPair }),
  scenario('route blocked without confirmations', 'Mira Sharma', 'Mira Sharrma', 'blocked', { id: '24', printed: passportPair, confirmed: new Set() }),
  scenario('one update already used and one remains', 'Mira Sharma', 'Mira Sharrma', 'path', { id: '25', updates: '1', printed: passportPair }),
  scenario('lifetime allowance exhausted', 'Mira Sharma', 'Mira Sharrma', 'limit', { id: '26', updates: '2', printed: passportPair }),
  scenario('Aadhaar full name differs before surname', 'Mira Sharrma', 'Mira Sharrma', 'blocked', { id: '27', printed: { aadhaar: { name: 'Meera Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('no exact passport proof', 'Mira Sharma', 'Mira Sharrma', 'blocked', { id: '28', printed: { aadhaar: { name: 'Mira Sharrma', dob: date }, passport: { name: 'Mira Sharma', dob: priorDate } } }),
  scenario('Aadhaar DOB also differs so special surname check does not apply', 'Mira Sharma', 'Mira Sharrma', 'missing-evidence', { id: '29', printed: { aadhaar: { name: 'Mira Sharrma', dob: priorDate }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('PAN date typo with correct name', 'Mira Sharma', 'Mira Sharma', 'missing-evidence', { id: '30', oldDob: priorDate }),
  scenario('PAN name and date both differ', 'Mira Sharma', 'Mira Sharrma', 'missing-evidence', { id: '31', oldDob: priorDate }),
  scenario('all supplied records already correct', 'Mira Sharma', 'Mira Sharma', 'already-correct', { id: '32', printed: { aadhaar: { name: 'Mira Sharma', dob: date }, pan: { name: 'Mira Sharma', dob: date } } }),
  scenario('one correct and one incorrect record', 'Mira Sharma', 'Mira Sharma', 'missing-evidence', { id: '33', printed: { passport: { name: 'Mira Sharma', dob: date }, pan: { name: 'Mira Sharrma', dob: date } } }),
  scenario('correct date on one record only', 'Mira Sharma', 'Mira Sharma', 'missing-evidence', { id: '34', printed: { bank: { name: 'Mira Sharma', dob: priorDate } } }),
  scenario('invalid date rejected', 'Mira Sharma', 'Mira Sharrma', 'incomplete', { id: '35', printed: { pan: { name: 'Mira Sharrma', dob: '1990-02-30' } } }),
  scenario('impossible leap day rejected', 'Mira Sharma', 'Mira Sharrma', 'incomplete', { id: '36', printed: { pan: { name: 'Mira Sharrma', dob: '1991-02-29' } } }),
  scenario('blank printed name rejected', 'Mira Sharma', ' ', 'incomplete', { id: '37' }),
  scenario('empty date rejected', 'Mira Sharma', 'Mira Sharrma', 'incomplete', { id: '38', printed: { pan: { name: 'Mira Sharrma', dob: '' } } }),
  scenario('missing records rejected', 'Mira Sharma', 'Mira Sharrma', 'incomplete', { id: '39', printed: {} }),
  scenario('unsafe Aadhaar count rejected when needed', 'Mira Sharma', 'Mira Sharrma', 'incomplete', { id: '40', updates: '9007199254740992', printed: passportPair }),
  scenario('nonnumeric Aadhaar count requests count', 'Mira Sharma', 'Mira Sharrma', 'incomplete', { id: '41', updates: 'one', printed: passportPair }),
  scenario('negative count requests count', 'Mira Sharma', 'Mira Sharrma', 'incomplete', { id: '42', updates: '-1', printed: passportPair }),
  scenario('count with leading zeros is accepted', 'Mira Sharma', 'Mira Sharrma', 'path', { id: '43', updates: '01', printed: passportPair }),
  scenario('case-only surname difference is not ordinary spelling route', 'Mira Sharma', 'Mira Sharma', 'blocked', { id: '44', printed: { aadhaar: { name: 'Mira SHARMA', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('punctuation change is not ordinary spelling route', 'Mira Sharma', 'Mira Sharma', 'blocked', { id: '45', printed: { aadhaar: { name: 'Mira-Sharma', dob: date }, passport: { name: 'Mira Sharma', dob: date } } }),
  scenario('two-word given name with surname spelling change', 'Mira Devi Sharma', 'Mira Devi Sharma', 'path', { id: '46', printed: { aadhaar: { name: 'Mira Devi Sharrma', dob: date }, passport: { name: 'Mira Devi Sharma', dob: date } } }),
  scenario('given-name initial change blocks surname route', 'Mira R Devi Sharma', 'Mira R Devi Sharma', 'blocked', { id: '47', printed: { aadhaar: { name: 'Mira Devi Sharrma', dob: date }, passport: { name: 'Mira R Devi Sharma', dob: date } } }),
  scenario('PAN name exact and DOB exact', 'Vijay Kumar', 'Vijay Kumar', 'already-correct', { id: '48' }),
  scenario('DOB-only discrepancy on PAN', 'Fatima Noor', 'Fatima Noor', 'missing-evidence', { id: '49', oldDob: priorDate }),
  scenario('exact Aadhaar and passport positive control', 'Kavita Joshi', 'unused', 'already-correct', { id: '50', printed: { aadhaar: { name: 'Kavita Joshi', dob: date }, passport: { name: 'Kavita Joshi', dob: date } } }),
] as const

describe('50 synthetic assessCase cases', () => {
  test('the matrix contains 50 distinct cases', () => {
    expect(cases).toHaveLength(50)
    expect(new Set(cases.map(({ id }) => id)).size).toBe(50)
    expect(new Set(cases.map(({ input }) => JSON.stringify(input))).size).toBeGreaterThan(40)
  })

  test.each(cases)('$id $label — $expected', ({ input, expected }) => {
    expect(assessCase(input).outcome.kind).toBe(expected)
  })
})
