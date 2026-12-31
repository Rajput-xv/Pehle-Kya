import { rules as catalog } from './rules'
import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import type { Field, Rule } from './rules'
import { shortestPath, type SearchState } from './solver'

type VerifiedRule = Extract<Rule, { status: 'VERIFIED' }>
const documents = ['first', 'second', 'third', 'fourth'] as const
const fields: readonly Field[] = ['name', 'dob']
const documentId = fc.constantFrom(...documents)
const fieldMask = fc.integer({ min: 0, max: 3 })
const confirmations = new Set(['confirmed'])
const fieldsIn = (mask: number) => fields.filter((_, index) => mask & (1 << index))

function rule(id: string, overrides: Partial<VerifiedRule>): VerifiedRule {
  return {
    id,
    target: 'second',
    proof: 'first',
    fields,
    conditions: [],
    prerequisites: [],
    status: 'VERIFIED',
    checked_on: '2000-01-01',
    source_url: 'https://example.invalid/verified',
    citation: 'Synthetic verified rule',
    office: 'Synthetic office',
    carry: [],
    ...overrides,
  }
}

const gap = {
  status: 'UNVERIFIED',
  checked_on: null,
  source_url: 'https://example.invalid/missing',
  citation: 'Synthetic unavailable rule',
  evidence_needed: 'Current official text',
} as const

const scenarios = fc.record({
  masks: fc.tuple(fieldMask, fieldMask, fieldMask, fieldMask),
  goals: fc.uniqueArray(documentId, { minLength: 1 }),
  used: fc.option(fc.integer({ min: -1, max: 3 }), { nil: undefined }),
  candidates: fc.array(fc.record({
    target: documentId,
    proof: fc.constantFrom(...documents, 'absent'),
    corrects: fc.integer({ min: 1, max: 3 }),
    condition: fc.constantFrom(undefined, 'confirmed', 'unconfirmed'),
    limitCost: fc.integer({ min: 0, max: 2 }),
    hasGap: fc.boolean(),
  }), { maxLength: 12 }),
})
type Scenario = typeof scenarios extends fc.Arbitrary<infer Value> ? Value : never

// Exhaust every legal sequence as bit masks. Each move finishes a new
// document, so recursion is bounded by the number of unfinished documents.
function exhaustiveDistance({ masks, goals, used, candidates }: Scenario): number {
  const goalIndexes = goals.map(id => documents.indexOf(id))

  function visit(current: readonly number[], count: number | undefined): number {
    if (goalIndexes.every(index => current[index] === 3)) return 0

    const distances = candidates.map(candidate => {
      const target = documents.indexOf(candidate.target)
      const proof = documents.findIndex(id => id === candidate.proof)
      const cost = candidate.limitCost
      if (current[target] === 3 || current[proof] !== 3 ||
        (current[target] | candidate.corrects) !== 3 ||
        candidate.condition === 'unconfirmed' || candidate.hasGap ||
        (cost > 0 && (count === undefined || count < 0 || count + cost > 2))) {
        return Infinity
      }
      const next = current.map((mask, index) => index === target ? 3 : mask)
      return 1 + visit(next, cost > 0 ? Number(count) + cost : count)
    })
    return Math.min(...distances)
  }

  return visit(masks, used)
}

describe('shortestPath', () => {
  it('matches exhaustive search and returns only legal moves in a stable order', () => {
    fc.assert(fc.property(scenarios, scenario => {
      const initial: SearchState = {
        matching: Object.fromEntries(documents.map((id, index) => [id, fieldsIn(scenario.masks[index])])),
        used: scenario.used === undefined ? {} : { shared: scenario.used },
      }
      const rules = scenario.candidates.map((candidate, index) => rule(String(index), {
        target: candidate.target,
        proof: candidate.proof,
        fields: fieldsIn(candidate.corrects),
        conditions: candidate.condition ? [candidate.condition] : [],
        limit: candidate.limitCost ? { key: 'shared', maximum: 2, cost: candidate.limitCost } : undefined,
        prerequisites: candidate.hasGap ? [gap] : [],
      }))
      const outcome = shortestPath(initial, scenario.goals, rules, confirmations)
      expect(shortestPath(initial, scenario.goals, [...rules].reverse(), confirmations)).toEqual(outcome)

      const expected = exhaustiveDistance(scenario)
      if (expected === 0) {
        expect(outcome).toEqual({ kind: 'already-correct' })
        return
      }
      if (expected === Infinity) {
        expect(['missing-evidence', 'unreachable']).toContain(outcome.kind)
        return
      }
      expect(outcome.kind).toBe('path')
      if (outcome.kind !== 'path') return

      expect(outcome.moves).toHaveLength(expected)
      expect(outcome.moves.length).toBeLessThanOrEqual(documents.length)
      let current = initial
      for (const move of outcome.moves) {
        const { target, proof, limit } = move.rule
        expect(move.before).toEqual(current)
        expect(rules).toContain(move.rule)
        expect(move.rule.status).toBe('VERIFIED')
        expect(move.rule.prerequisites.every(source => source.status === 'VERIFIED')).toBe(true)
        expect(move.rule.conditions.every(condition => confirmations.has(condition))).toBe(true)
        expect(new Set(current.matching[proof])).toEqual(new Set(fields))
        expect(current.matching[target]).not.toHaveLength(fields.length)
        expect(new Set([...current.matching[target], ...move.rule.fields])).toEqual(new Set(fields))
        expect(move.after.matching).toEqual({ ...current.matching, [target]: fields })
        if (limit) {
          expect(current.used[limit.key]).toBeGreaterThanOrEqual(0)
          const nextCount = current.used[limit.key] + limit.cost
          expect(nextCount).toBeLessThanOrEqual(limit.maximum)
          expect(move.after.used).toEqual({ ...current.used, [limit.key]: nextCount })
        } else {
          expect(move.after.used).toEqual(current.used)
        }
        current = move.after
      }
      for (const goal of scenario.goals) expect(current.matching[goal]).toEqual(fields)
    }), { numRuns: 500 })
  })

  it('terminates on proof cycles and distinguishes an applicable evidence gap', () => {
    fc.assert(fc.property(fc.subarray([...fields], { maxLength: 1 }), fc.boolean(), (partial, withGap) => {
      const initial = { matching: { first: partial, second: [] }, used: {} }
      const cycle = [rule('a', {}), rule('b', { target: 'first', proof: 'second' })]
      const unverified: Rule = { ...gap, id: 'c', target: 'first', fields }
      expect(shortestPath(initial, ['first'], withGap ? [...cycle, unverified] : cycle, confirmations))
        .toEqual(withGap ? { kind: 'missing-evidence', evidence: [unverified] } : { kind: 'unreachable' })
    }))
  })

  it('breaks equal-length ties by rule ID and counts earlier moves against a shared limit', () => {
    const initial = { matching: { first: fields, second: [], third: [] }, used: { shared: 0 } }
    const limited = { key: 'shared', maximum: 1, cost: 1 }
    const rules = [
      rule('c', { target: 'third', proof: 'second', limit: limited }),
      rule('a', { limit: limited }),
      rule('b', {}),
      rule('d', { target: 'third', proof: 'second' }),
    ]
    const outcome = shortestPath(initial, ['third'], rules, confirmations)
    expect(outcome.kind === 'path' && outcome.moves.map(move => move.rule.id)).toEqual(['a', 'd'])
    expect(shortestPath(initial, ['third'], rules.slice(0, 2), confirmations)).toEqual({ kind: 'unreachable' })
  })
})

it('an unrelated unverified bank rule cannot explain an unreachable PAN goal', () => {
  const bank = catalog.filter(rule => rule.target === 'bank')
  const state = { matching: { pan: [], bank: [] }, used: {} }
  expect(shortestPath(state, ['pan'], bank, new Set()).kind).toBe('unreachable')
})
