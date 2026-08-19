import { useMemo, useState } from 'react'
import { FlaskConical, GitCompareArrows } from 'lucide-react'
import { Navigate, useParams } from 'react-router-dom'
import { BriefPanel } from '../components/BriefPanel'
import { CategoryTabs } from '../components/CategoryTabs'
import { FilterBar, type OutcomeFilter } from '../components/FilterBar'
import { RunCard } from '../components/RunCard'
import type { Content, RunMode } from '../content/schema'
import { getBrief } from '../content/schema'

export function CategoryView({ content }: { content: Content }) {
  const { categoryId } = useParams()
  const category = content.categories.find((candidate) => candidate.id === categoryId)
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState<'all' | RunMode>('all')
  const [outcome, setOutcome] = useState<OutcomeFilter>('all')

  const categoryRuns = useMemo(
    () => content.runs.filter((run) => run.categoryId === categoryId),
    [categoryId, content.runs],
  )

  const visibleRuns = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('en-CA')
    return categoryRuns.filter((run) => {
      const searchText = [run.name, run.harness, ...run.models.flatMap((model) => [model.name, model.role])].join(' ').toLocaleLowerCase('en-CA')
      const matchesQuery = !normalizedQuery || searchText.includes(normalizedQuery)
      const matchesMode = mode === 'all' || run.mode === mode
      const hasFailures = run.results.some((result) => result.status === 'fail')
      const matchesOutcome = outcome === 'all' || (outcome === 'passed' ? !hasFailures : hasFailures)
      return matchesQuery && matchesMode && matchesOutcome
    })
  }, [categoryRuns, mode, outcome, query])

  if (!category) return <Navigate to={`/category/${content.categories[0].id}`} replace />

  const runPairIds = new Set(content.runs.flatMap((run) => run.pairId ? [run.pairId] : []))
  const allPassed = content.runs.filter((run) => run.results.every((result) => result.status === 'pass')).length
  const illustrativeRuns = content.runs.filter((run) => run.provenance === 'illustrative').length

  return (
    <>
      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow"><FlaskConical size={15} aria-hidden="true" /> Open comparison gallery</p>
          <h1>Same brief.<br /><em>Different process.</em></h1>
          <p>Raw one-shots and faff L4 runs, paired against the same versioned task. Inspect the work, the config, and every criterion.</p>
        </div>
        <div className="hero__instrument" aria-label={`${content.runs.length} runs across ${content.categories.length} categories`}>
          <div className="instrument-scale" aria-hidden="true">
            {Array.from({ length: 21 }).map((_, index) => <i key={index} />)}
          </div>
          <div className="instrument-readout">
            <div><strong>{content.runs.length.toString().padStart(2, '0')}</strong><span>gallery runs</span></div>
            <div><strong>{runPairIds.size.toString().padStart(2, '0')}</strong><span>pairs</span></div>
            <div><strong>{allPassed.toString().padStart(2, '0')}</strong><span>all-pass here</span></div>
          </div>
          <p><GitCompareArrows size={15} aria-hidden="true" /> {illustrativeRuns.toString().padStart(2, '0')} illustrative fixtures · not measured claims</p>
        </div>
      </section>

      <CategoryTabs categories={content.categories} />

      <div className="category-intro">
        <div>
          <p className="eyebrow">{category.eyebrow}</p>
          <h2>{category.tabLabel}</h2>
        </div>
        <p>{category.description}</p>
      </div>

      <BriefPanel key={category.id} category={category} />

      <FilterBar
        query={query}
        setQuery={setQuery}
        mode={mode}
        setMode={setMode}
        outcome={outcome}
        setOutcome={setOutcome}
        visibleCount={visibleRuns.length}
        totalCount={categoryRuns.length}
      />

      <section className="run-section" aria-labelledby="run-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Newest first</p>
            <h2 id="run-heading">Recorded runs</h2>
          </div>
          <p>Each card records the brief version used for its evaluation.</p>
        </div>

        {visibleRuns.length ? (
          <div className="run-grid">
            {visibleRuns.map((run) => (
              <RunCard
                key={run.id}
                run={run}
                brief={getBrief(category, run.briefVersion)}
                paired={Boolean(run.pairId)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <FlaskConical aria-hidden="true" />
            <h3>No runs match</h3>
            <p>Change the search or clear the active filters.</p>
          </div>
        )}
      </section>
    </>
  )
}
