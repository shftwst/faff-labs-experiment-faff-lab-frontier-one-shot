import { Search, SlidersHorizontal, X } from 'lucide-react'
import type { RunMode } from '../content/schema'

export type OutcomeFilter = 'all' | 'passed' | 'mixed'

interface FilterBarProps {
  query: string
  setQuery: (query: string) => void
  mode: 'all' | RunMode
  setMode: (mode: 'all' | RunMode) => void
  outcome: OutcomeFilter
  setOutcome: (outcome: OutcomeFilter) => void
  visibleCount: number
  totalCount: number
}

export function FilterBar({ query, setQuery, mode, setMode, outcome, setOutcome, visibleCount, totalCount }: FilterBarProps) {
  const hasFilters = query || mode !== 'all' || outcome !== 'all'
  const clear = () => {
    setQuery('')
    setMode('all')
    setOutcome('all')
  }

  return (
    <section className="filter-bar" aria-label="Run search and filters">
      <label className="search-field">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">Search runs</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search runs, models, harnesses…" />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={15} aria-hidden="true" /></button>}
      </label>

      <div className="filter-controls">
        <span className="filter-controls__label"><SlidersHorizontal size={15} aria-hidden="true" /> Filter</span>
        <div className="segmented-control" aria-label="Build process filter">
          {(['all', 'faff', 'one-shot'] as const).map((value) => (
            <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>
              {value === 'all' ? 'All processes' : value === 'faff' ? 'faff L4' : 'One-shot'}
            </button>
          ))}
        </div>
        <label className="select-filter">
          <span className="sr-only">Result filter</span>
          <select value={outcome} onChange={(event) => setOutcome(event.target.value as OutcomeFilter)}>
            <option value="all">Any result</option>
            <option value="passed">All passed</option>
            <option value="mixed">Has failures</option>
          </select>
        </label>
      </div>

      <div className="filter-count" aria-live="polite">
        <span>{visibleCount} of {totalCount} runs</span>
        {hasFilters && <button type="button" onClick={clear}>Clear filters</button>}
      </div>
    </section>
  )
}
