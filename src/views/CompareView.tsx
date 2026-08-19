import { ArrowLeft, CircleCheck, CircleX, GitCompareArrows } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { RunCard } from '../components/RunCard'
import type { Content } from '../content/schema'
import { getBrief } from '../content/schema'
import { formatCost, modeLabel } from '../lib/format'

export function CompareView({ content }: { content: Content }) {
  const { pairId } = useParams()
  const pair = content.runs.filter((run) => run.pairId === pairId)
  if (pair.length !== 2) return <Navigate to="/" replace />

  const [left, right] = [...pair].sort((a, b) => a.mode === 'faff' ? -1 : b.mode === 'faff' ? 1 : 0)
  const category = content.categories.find((candidate) => candidate.id === left.categoryId)!
  const brief = getBrief(category, left.briefVersion)

  return (
    <section className="compare-view">
      <Link className="back-link" to={`/category/${category.id}`}><ArrowLeft size={16} aria-hidden="true" /> Back to {category.tabLabel}</Link>

      <header className="compare-header">
        <div>
          <p className="eyebrow"><GitCompareArrows size={15} aria-hidden="true" /> Paired comparison{pair.every((run) => run.provenance === 'illustrative') ? ' · illustrative' : ''}</p>
          <h1>One brief, two build paths.</h1>
          <p>{brief.title} · {brief.version}</p>
        </div>
        <div className="pair-identity">
          <span>{left.name}</span>
          <i aria-hidden="true" />
          <span>{right.name}</span>
        </div>
      </header>

      <div className="comparison-rail" aria-hidden="true">
        <span>governed</span><i /><b>same brief</b><i /><span>control</span>
      </div>

      <div className="pair-cards">
        <RunCard run={left} brief={brief} paired />
        <RunCard run={right} brief={brief} paired />
      </div>

      <section className="comparison-ledger" aria-labelledby="ledger-heading">
        <div className="section-heading">
          <div><p className="eyebrow">Criterion ledger</p><h2 id="ledger-heading">Results, side by side</h2></div>
          <p>{pair.every((run) => run.provenance === 'illustrative') ? 'Illustrative' : 'Recorded'} results are evaluated against {brief.version} only.</p>
        </div>

        <div className="comparison-facts" aria-label="Run facts">
          <div><span>Process</span><strong>{modeLabel(left)}</strong><strong>{modeLabel(right)}</strong></div>
          <div><span>Harness</span><strong>{left.harness}</strong><strong>{right.harness}</strong></div>
          <div><span>Cost</span><strong>{formatCost(left.cost)}</strong><strong>{formatCost(right.cost)}</strong></div>
          <div><span>Models</span><strong>{left.models.map((model) => model.name).join(' · ')}</strong><strong>{right.models.map((model) => model.name).join(' · ')}</strong></div>
        </div>

        <ol className="comparison-results">
          {brief.acceptanceCriteria.map((criterion, index) => {
            const leftResult = left.results.find((result) => result.criterionId === criterion.id)!
            const rightResult = right.results.find((result) => result.criterionId === criterion.id)!
            return (
              <li key={criterion.id}>
                <div className="criterion-label"><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{criterion.label}</h3><p>{criterion.description}</p></div></div>
                <ResultCell result={leftResult} label={`${left.name} · ${modeLabel(left)}`} />
                <ResultCell result={rightResult} label={`${right.name} · ${modeLabel(right)}`} />
              </li>
            )
          })}
        </ol>
      </section>
    </section>
  )
}

function ResultCell({ result, label }: { result: { status: 'pass' | 'fail'; note: string }; label: string }) {
  return (
    <div className={`comparison-result comparison-result--${result.status}`}>
      <small className="comparison-result__owner">{label}</small>
      <span>{result.status === 'pass' ? <CircleCheck size={17} aria-hidden="true" /> : <CircleX size={17} aria-hidden="true" />}{result.status}</span>
      <p>{result.note}</p>
    </div>
  )
}
