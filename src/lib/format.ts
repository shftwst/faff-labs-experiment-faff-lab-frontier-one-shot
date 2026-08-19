import type { Run } from '../content/schema'

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-CA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value))
}

export function formatCost(cost: Run['cost']) {
  if (cost.kind === 'unknown') return 'Cost: unknown'
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: cost.currency,
    currencyDisplay: 'code',
  }).format(cost.amount)
}

export function resultSummary(run: Run) {
  const passed = run.results.filter((result) => result.status === 'pass').length
  return { passed, total: run.results.length, failed: run.results.length - passed }
}

export function modeLabel(run: Run) {
  return run.mode === 'faff' ? 'faff L4' : 'raw one-shot'
}
