import { useCallback, useState } from 'react'
import { Check, CircleCheck, CircleX, Copy } from 'lucide-react'
import type { BriefVersion, Run } from '../content/schema'
import { Modal } from './Modal'

export function ResultsDialog({ run, brief, open, onClose }: { run: Run; brief: BriefVersion; open: boolean; onClose: () => void }) {
  return (
    <Modal title={`${run.name} results`} eyebrow={`${run.provenance === 'illustrative' ? 'Illustrative' : 'Recorded'} evaluation · ${brief.version}`} open={open} onClose={onClose} wide>
      <div className="evaluation-context">
        <p>Evaluated against <strong>{brief.title}</strong>, {brief.version}.</p>
        <p>{run.provenance === 'illustrative' ? 'Every result below is seeded demonstration data.' : 'Results are recorded from the linked run.'}</p>
      </div>
      <ol className="result-list">
        {brief.acceptanceCriteria.map((criterion) => {
          const result = run.results.find((candidate) => candidate.criterionId === criterion.id)!
          return (
            <li key={criterion.id} className={`result-item result-item--${result.status}`}>
              {result.status === 'pass' ? <CircleCheck aria-hidden="true" /> : <CircleX aria-hidden="true" />}
              <div>
                <div className="result-item__heading">
                  <h3>{criterion.label}</h3>
                  <span>{result.status}</span>
                </div>
                <p>{criterion.description}</p>
                <small>{result.note}</small>
              </div>
            </li>
          )
        })}
      </ol>
    </Modal>
  )
}

export function ConfigDialog({ run, open, onClose }: { run: Run; open: boolean; onClose: () => void }) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const copyConfig = useCallback(async () => {
    if (!run.faff) return
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard is unavailable')
      await navigator.clipboard.writeText(run.faff.config)
      setCopyStatus('copied')
      window.setTimeout(() => setCopyStatus('idle'), 1600)
    } catch {
      setCopyStatus('error')
    }
  }, [run.faff])

  if (!run.faff) return null

  return (
    <Modal title={`${run.name} config`} eyebrow={`faff ${run.faff.version} · ${run.provenance === 'illustrative' ? 'illustrative' : 'recorded'} capture`} open={open} onClose={onClose} wide>
      <div className="config-toolbar">
        <p>Captured <code>.faffrc.yaml</code></p>
        <button className="button button--small" type="button" onClick={copyConfig}>
          {copyStatus === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {copyStatus === 'copied' ? 'Copied' : copyStatus === 'error' ? 'Copy failed' : 'Copy config'}
        </button>
      </div>
      <span className="sr-only" aria-live="polite">{copyStatus === 'copied' ? 'Config copied to clipboard' : copyStatus === 'error' ? 'Config could not be copied' : ''}</span>
      <pre className="config-code"><code>{run.faff.config}</code></pre>
      <p className="config-note">{run.provenance === 'illustrative' ? 'This fixture records configuration only.' : 'This config was captured from the linked run.'} Secrets and environment values are excluded.</p>
    </Modal>
  )
}
