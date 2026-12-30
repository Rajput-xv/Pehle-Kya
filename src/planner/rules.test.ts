import { expect, test } from 'vitest'
import { rules } from './rules'

test('the rule catalog identifies its sources and only enables the supported move', () => {
  expect(new Set(rules.map(({ id }) => id)).size).toBe(rules.length)
  expect(rules.filter(({ status }) => status === 'VERIFIED').map(({ id }) => id))
    .toEqual(['aadhaar-name-passport-surname-spelling'])
  const ready = rules.filter(rule => rule.status === 'VERIFIED'
    && rule.prerequisites.every(source => source.status === 'VERIFIED'))
  expect(ready.map(({ id }) => id)).toEqual(['aadhaar-name-passport-surname-spelling'])

  for (const rule of rules) {
    const evidence = rule.status === 'VERIFIED' ? [rule, ...rule.prerequisites] : [rule]
    for (const source of evidence) {
      expect(new URL(source.source_url).protocol).toBe('https:')
      expect(source.citation).not.toBe('')
      if (source.status === 'VERIFIED') {
        expect(source.checked_on).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      } else {
        expect(source.status).toBe('UNVERIFIED')
        expect(source.checked_on).toBeNull()
      }
    }
  }
})
