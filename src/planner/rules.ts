import aadhaarName from '../../rules/aadhaar-name.json'
import unverified from '../../rules/unverified.json'

export type Field = 'name' | 'dob'
export type Evidence = {
  citation: string
  source_url: string
} & (
  | { status: 'VERIFIED'; checked_on: string }
  | { status: 'UNVERIFIED'; checked_on: null; evidence_needed: string }
)

export type Rule = Evidence & {
  id: string
  target: string
  fields: readonly Field[]
} & (
  | {
      status: 'VERIFIED'
      proof: string
      conditions: readonly string[]
      limit?: { key: string; maximum: number; cost: number }
      office: string
      carry: readonly string[]
      prerequisites: readonly Evidence[]
      limit_contact?: { office: string; phone: string }
    }
  | { status: 'UNVERIFIED'; evidence_needed: string }
)

// JSON imports widen literal strings. The catalog test checks the authored data.
export const aadhaarNameRule = aadhaarName as Extract<Rule, { status: 'VERIFIED' }>
export const rules: readonly Rule[] = [aadhaarNameRule, ...unverified as Rule[]]
