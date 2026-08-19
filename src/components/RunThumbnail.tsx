import type { Run } from '../content/schema'

export function RunThumbnail({ run }: { run: Run }) {
  const { thumbnail } = run
  return (
    <div
      className={`run-thumbnail run-thumbnail--${thumbnail.motif}`}
      role="img"
      aria-label={thumbnail.alt}
      style={{
        '--thumb-surface': thumbnail.surface,
        '--thumb-ink': thumbnail.ink,
        '--thumb-accent': thumbnail.accent,
      } as React.CSSProperties}
    >
      <div className="thumbnail-window-bar">
        <span />
        <span />
        <span />
        <b>{run.provenance === 'illustrative' ? 'illustrative preview' : 'artifact preview'}</b>
      </div>
      <div className="thumbnail-stage" aria-hidden="true">
        {thumbnail.motif === 'maze' && (
          <>
            <span className="maze-path maze-path--one" />
            <span className="maze-path maze-path--two" />
            <span className="maze-node maze-node--one" />
            <span className="maze-node maze-node--two" />
            <span className="maze-node maze-node--three" />
          </>
        )}
        {thumbnail.motif === 'routes' && (
          <>
            <span className="route-line route-line--one" />
            <span className="route-line route-line--two" />
            <span className="route-dot route-dot--one" />
            <span className="route-dot route-dot--two" />
            <span className="route-dot route-dot--three" />
          </>
        )}
        {thumbnail.motif === 'blocks' && (
          <>
            <span className="data-block data-block--one" />
            <span className="data-block data-block--two" />
            <span className="data-block data-block--three" />
            <span className="data-rule" />
          </>
        )}
        <small>{thumbnail.label}</small>
      </div>
    </div>
  )
}
