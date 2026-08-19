import { content } from './load'
import { sortRunsNewestFirst, validateContent, type Category, type Run } from './schema'

function cloneContent() {
  return structuredClone(content) as { categories: Category[]; runs: Run[] }
}

describe('gallery content', () => {
  it('loads all seeded categories and runs through the schema', () => {
    expect(content.categories.length).toBeGreaterThan(0)
    expect(content.runs.length).toBeGreaterThan(0)
    expect(() => validateContent(content.categories, content.runs)).not.toThrow()
  })

  it('orders every run newest first with an ID tie-break', () => {
    const sorted = sortRunsNewestFirst(content.runs)
    for (let index = 1; index < sorted.length; index += 1) {
      const previous = sorted[index - 1]
      const current = sorted[index]
      expect(Date.parse(previous.completedAt)).toBeGreaterThanOrEqual(Date.parse(current.completedAt))
      if (previous.completedAt === current.completedAt) expect(previous.id.localeCompare(current.id)).toBeLessThan(0)
    }
  })

  it('requires every run result to cover its referenced brief exactly', () => {
    const copy = cloneContent()
    copy.runs[0].results.pop()
    expect(() => validateContent(copy.categories, copy.runs)).toThrow(/results do not exactly cover/)
  })

  it('requires paired runs to share one category and brief version', () => {
    const copy = cloneContent()
    const member = copy.runs.find((run) => run.id === 'pulse-grid-control')!
    member.briefVersion = 'v1.0.0'
    member.results = member.results.filter((result) => result.criterionId !== 'motion')
    expect(() => validateContent(copy.categories, copy.runs)).toThrow(/members must share a category and brief version/)
  })

  it('requires exactly one faff and one one-shot run per pair', () => {
    const copy = cloneContent()
    copy.runs.find((run) => run.id === 'pulse-grid-control')!.pairId = 'relay-v2'
    expect(() => validateContent(copy.categories, copy.runs)).toThrow(/must contain exactly one faff run and one one-shot run/)
  })

  it('does not mix illustrative and recorded members in a pair', () => {
    const copy = cloneContent()
    copy.runs.find((run) => run.id === 'pulse-grid-control')!.provenance = 'recorded'
    expect(() => validateContent(copy.categories, copy.runs)).toThrow(/members must share provenance/)
  })

  it('forbids faff config on a raw one-shot', () => {
    const copy = cloneContent()
    const oneShot = copy.runs.find((run) => run.mode === 'one-shot')!
    oneShot.faff = { version: '0.18.0', config: 'budget:\n  tokens: 1' }
    expect(() => validateContent(copy.categories, copy.runs)).toThrow(/one-shot with faff details/)
  })

  it('requires an explicit known or unknown cost for every run', () => {
    for (const run of content.runs) {
      expect(run.cost.kind === 'unknown' || (run.cost.kind === 'known' && /^[A-Z]{3}$/.test(run.cost.currency))).toBe(true)
    }
  })

  it('rejects malformed currency codes before formatting', () => {
    const copy = cloneContent()
    const knownCost = copy.runs.find((run) => run.cost.kind === 'known')!
    knownCost.cost = { kind: 'known', amount: 1, currency: '1$!' }
    expect(() => validateContent(copy.categories, copy.runs)).toThrow()
  })

  it('accepts only HTTP and HTTPS run links', () => {
    const copy = cloneContent()
    copy.runs[0].repositoryUrl = 'data:text/html,fixture'
    expect(() => validateContent(copy.categories, copy.runs)).toThrow(/URL must use HTTP or HTTPS/)
  })

  it('requires at least one category for the router', () => {
    expect(() => validateContent([], [])).toThrow(/At least one category is required/)
  })
})
