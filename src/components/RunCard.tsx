import { useState } from 'react'
import { ArrowUpRight, CalendarDays, Cpu, ExternalLink, FileCheck2, GitCompareArrows, Github, Settings2, TerminalSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { BriefVersion, Run } from '../content/schema'
import { formatCost, formatDate, modeLabel, resultSummary } from '../lib/format'
import { ConfigDialog, ResultsDialog } from './RunDetails'
import { RunThumbnail } from './RunThumbnail'

export function RunCard({ run, brief, paired = false }: { run: Run; brief: BriefVersion; paired?: boolean }) {
  const [showResults, setShowResults] = useState(false)
  const [showConfig, setShowConfig] = useState(false)
  const summary = resultSummary(run)

  return (
    <article className={`run-card run-card--${run.mode}`} data-testid="run-card" data-run-id={run.id}>
      <RunThumbnail run={run} />
      <div className="run-card__body">
        <div className="badge-row">
          <span className={`mode-badge mode-badge--${run.mode}`}>{modeLabel(run)}</span>
          {run.provenance === 'illustrative' && <span className="fixture-badge">Illustrative</span>}
          {paired && <span className="pair-badge"><GitCompareArrows size={13} aria-hidden="true" /> Paired</span>}
        </div>

        <div className="run-title-row">
          <div>
            <h3>{run.name}</h3>
            <p className="run-date"><CalendarDays size={14} aria-hidden="true" /> {formatDate(run.completedAt)}</p>
          </div>
          <span className={`score-chip${summary.failed ? ' score-chip--mixed' : ''}`} aria-label={`${summary.passed} of ${summary.total} criteria passed`}>
            {summary.passed}/{summary.total} pass
          </span>
        </div>

        <dl className="run-facts">
          <div>
            <dt><Cpu size={14} aria-hidden="true" /> Models</dt>
            <dd>
              {run.models.map((model) => (
                <span key={`${model.role}-${model.name}`}><small>{model.role}</small>{model.name}</span>
              ))}
            </dd>
          </div>
          <div>
            <dt><TerminalSquare size={14} aria-hidden="true" /> Harness</dt>
            <dd>{run.harness}</dd>
          </div>
        </dl>

        <div className="run-ledger">
          <span>{formatCost(run.cost)}</span>
          <span>Brief {run.briefVersion}</span>
          {run.faff && <span>faff {run.faff.version}</span>}
        </div>

        <div className="run-links" aria-label={`${run.name} links`}>
          <a href={run.repositoryUrl} target="_blank" rel="noreferrer"><Github size={15} aria-hidden="true" /> {run.provenance === 'illustrative' ? 'Fixture record' : 'Repository'} <ArrowUpRight size={13} aria-hidden="true" /></a>
          {run.artifactUrl && <a href={run.artifactUrl} target="_blank" rel="noreferrer"><ExternalLink size={15} aria-hidden="true" /> Live artifact <ArrowUpRight size={13} aria-hidden="true" /></a>}
        </div>

        <div className="run-actions">
          <button className="button button--quiet" type="button" onClick={() => setShowResults(true)}>
            <FileCheck2 size={16} aria-hidden="true" /> View results
          </button>
          {run.faff && (
            <button className="button button--quiet" type="button" onClick={() => setShowConfig(true)}>
              <Settings2 size={16} aria-hidden="true" /> View config
            </button>
          )}
          {run.pairId && (
            <Link className="button button--primary run-actions__compare" to={`/compare/${run.pairId}`}>
              Compare pair <GitCompareArrows size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <ResultsDialog run={run} brief={brief} open={showResults} onClose={() => setShowResults(false)} />
      <ConfigDialog run={run} open={showConfig} onClose={() => setShowConfig(false)} />
    </article>
  )
}
