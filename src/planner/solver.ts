import type { Evidence, Field, Rule } from './rules'

type VerifiedRule = Extract<Rule, { status: 'VERIFIED' }>
type MissingEvidence = Extract<Evidence, { status: 'UNVERIFIED' }>

export type SearchState = {
  matching: Readonly<Record<string, readonly Field[]>>
  used: Readonly<Record<string, number>>
}

export type Move = { rule: VerifiedRule; before: SearchState; after: SearchState }
export type Outcome =
  | { kind: 'already-correct' }
  | { kind: 'path'; moves: Move[] }
  | { kind: 'missing-evidence'; evidence: MissingEvidence[] }
  | { kind: 'unreachable' }

type SearchNode = { state: SearchState; previous?: SearchNode; move?: Move }

const fields: readonly Field[] = ['name', 'dob']
export function isCorrect(matching: readonly Field[] = []): boolean {
  return fields.every(field => matching.includes(field))
}

function stateKey(state: SearchState): string {
  const matching = Object.keys(state.matching).sort()
    .map(id => [id, fields.filter(field => state.matching[id].includes(field))])
  const used = Object.keys(state.used).sort().map(id => [id, state.used[id]])
  return JSON.stringify([matching, used])
}

function reconstruct(node: SearchNode): Move[] {
  const moves: Move[] = []
  for (let cursor = node; cursor.move && cursor.previous; cursor = cursor.previous) {
    moves.push(cursor.move)
  }
  return moves.reverse()
}

export function shortestPath(
  initial: SearchState,
  goals: readonly string[],
  rules: readonly Rule[],
  confirmations: ReadonlySet<string>,
): Outcome {
  const isGoal = (state: SearchState) => goals.every(id => isCorrect(state.matching[id]))
  if (isGoal(initial)) return { kind: 'already-correct' }

  const ordered = [...rules].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  const queue: SearchNode[] = [{ state: initial }]
  const seen = new Set([stateKey(initial)])
  const gapsByTarget = new Map<string, MissingEvidence[]>()
  function remember(target: string, evidence: MissingEvidence[]) {
    gapsByTarget.set(target, [...(gapsByTarget.get(target) ?? []), ...evidence])
  }

  for (let index = 0; index < queue.length; index++) {
    const node = queue[index]
    const { state } = node
    for (const rule of ordered) {
      if (!Object.hasOwn(state.matching, rule.target)) continue
      const matches = state.matching[rule.target]
      if (isCorrect(matches)) continue
      if (!rule.fields.some(field => !matches.includes(field))) continue
      if (rule.status === 'UNVERIFIED') {
        remember(rule.target, [rule])
        continue
      }

      if (rule.target === rule.proof || !isCorrect(state.matching[rule.proof])) continue
      if (!rule.conditions.every(condition => confirmations.has(condition))) continue
      const updatedFields = fields.filter(field => matches.includes(field) || rule.fields.includes(field))
      if (!isCorrect(updatedFields)) continue

      let used = state.used
      if (rule.limit) {
        const { key, cost, maximum } = rule.limit
        const count = used[key]
        if (!Number.isSafeInteger(count) || count < 0 || count + cost > maximum) continue
        used = { ...used, [key]: count + cost }
      }

      const gaps = rule.prerequisites.filter(source => source.status === 'UNVERIFIED')
      if (gaps.length) {
        remember(rule.target, gaps)
        continue
      }

      const next = { matching: { ...state.matching, [rule.target]: updatedFields }, used }
      const key = stateKey(next)
      if (seen.has(key)) continue
      const move = { rule, before: state, after: next }
      const nextNode = { state: next, previous: node, move }
      if (isGoal(next)) return { kind: 'path', moves: reconstruct(nextNode) }
      seen.add(key)
      queue.push(nextNode)
    }
  }

  // Follow only unresolved goals and the proofs they depend on.
  const needed = new Set(goals)
  const missing = new Map<string, MissingEvidence>()
  for (const target of needed) {
    if (queue.some(node => isCorrect(node.state.matching[target]))) continue
    for (const evidence of gapsByTarget.get(target) ?? []) missing.set(evidence.source_url, evidence)
    for (const rule of ordered) {
      if (rule.status === 'VERIFIED' && rule.target === target) needed.add(rule.proof)
    }
  }
  return missing.size
    ? { kind: 'missing-evidence', evidence: [...missing.values()] }
    : { kind: 'unreachable' }
}
