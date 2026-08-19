import { useState } from 'react'
import { BookOpenText, ChevronDown, GitCommitHorizontal } from 'lucide-react'
import type { Category } from '../content/schema'
import { formatDate } from '../lib/format'
import { Modal } from './Modal'

export function BriefPanel({ category }: { category: Category }) {
  const versions = [...category.briefVersions].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
  const [selectedVersion, setSelectedVersion] = useState(versions[0].version)
  const [showBrief, setShowBrief] = useState(false)
  const brief = versions.find((candidate) => candidate.version === selectedVersion) ?? versions[0]

  return (
    <section className="brief-panel" aria-labelledby="brief-title">
      <div className="brief-panel__index" aria-hidden="true">
        <BookOpenText size={21} />
        <span>Shared brief</span>
      </div>
      <div className="brief-panel__content">
        <div className="brief-panel__meta">
          {category.provenance === 'illustrative' && <span className="fixture-badge">Illustrative brief</span>}
          <label>
            <span className="sr-only">Brief version</span>
            <GitCommitHorizontal size={14} aria-hidden="true" />
            <select value={selectedVersion} onChange={(event) => setSelectedVersion(event.target.value)}>
              {versions.map((version) => <option value={version.version} key={version.version}>{version.version}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
          <time dateTime={brief.publishedAt}>{formatDate(brief.publishedAt)}</time>
        </div>
        <h2 id="brief-title">{brief.title}</h2>
        <p>{brief.summary}</p>
        <button className="text-button" type="button" onClick={() => setShowBrief(true)}>
          Read brief and {brief.acceptanceCriteria.length} criteria <span aria-hidden="true">↗</span>
        </button>
      </div>

      <Modal title={brief.title} eyebrow={`${category.tabLabel} · ${brief.version}${category.provenance === 'illustrative' ? ' · illustrative' : ''}`} open={showBrief} onClose={() => setShowBrief(false)} wide>
        <div className="brief-copy">
          {brief.brief.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
        <div className="criteria-heading">
          <span>Acceptance criteria</span>
          <small>{brief.acceptanceCriteria.length} checks</small>
        </div>
        <ol className="brief-criteria">
          {brief.acceptanceCriteria.map((criterion, index) => (
            <li key={criterion.id}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <div><h3>{criterion.label}</h3><p>{criterion.description}</p></div>
            </li>
          ))}
        </ol>
      </Modal>
    </section>
  )
}
