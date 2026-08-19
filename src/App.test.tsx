import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { MemoryRouter } from 'react-router-dom'
import { App } from './App'
import { RunCard } from './components/RunCard'
import { content } from './content/load'
import { getBrief, type Run } from './content/schema'

function renderApp(path = '/category/browser-game') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('faff-lab gallery', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.dataset.theme = 'light'
  })

  it('shows category tabs, a versioned brief, and newest-first runs', () => {
    renderApp()

    const tabs = screen.getByRole('navigation', { name: 'Task categories' })
    expect(within(tabs).getByRole('link', { name: /Playable web game/ })).toHaveClass('active')
    expect(within(tabs).getByRole('link', { name: /URL service/ })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Build a one-screen signal-routing game' })).toBeVisible()
    expect(screen.getByText('v1.1.0')).toBeVisible()

    const cards = screen.getAllByTestId('run-card')
    expect(cards).toHaveLength(3)
    expect(within(cards[0]).getByRole('heading').textContent).toContain('Pulse Grid')
    expect(within(cards[2]).getByRole('heading', { name: 'Circuit Garden' })).toBeVisible()
  })

  it('searches names, models, and harnesses case-insensitively', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.type(screen.getByRole('searchbox', { name: 'Search runs' }), 'FRONTIER-MODEL-X')
    expect(screen.getAllByTestId('run-card')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Circuit Garden' })).toBeVisible()
    expect(screen.getByText('1 of 3 runs')).toBeVisible()
  })

  it('filters by process and evaluation outcome', async () => {
    const user = userEvent.setup()
    renderApp('/category/url-service')

    await user.click(screen.getByRole('button', { name: 'faff L4' }))
    expect(screen.getAllByTestId('run-card')).toHaveLength(2)
    expect(screen.queryByRole('heading', { name: 'Relay · frontier one-shot' })).not.toBeInTheDocument()

    await user.selectOptions(screen.getByRole('combobox', { name: 'Result filter' }), 'passed')
    expect(screen.getAllByTestId('run-card')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Relay · governed build' })).toBeVisible()
  })

  it('shows every criterion result against the run brief version', async () => {
    const user = userEvent.setup()
    renderApp()

    const card = screen.getAllByTestId('run-card')[0]
    await user.click(within(card).getByRole('button', { name: 'View results' }))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText(/Evaluated against/)).toBeVisible()
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(5)
    expect(within(dialog).getByText('Reduced motion')).toBeVisible()
    expect(within(dialog).getAllByText(/pass|fail/).length).toBeGreaterThanOrEqual(5)
  })

  it('contains modal focus and restores it to the trigger', async () => {
    const user = userEvent.setup()
    renderApp()

    const trigger = within(screen.getAllByTestId('run-card')[0]).getByRole('button', { name: 'View results' })
    await user.click(trigger)
    const dialog = screen.getByRole('dialog')
    const close = within(dialog).getByRole('button', { name: 'Close dialog' })
    expect(close).toHaveFocus()
    expect(document.querySelector<HTMLElement>('.site-shell')?.inert).toBe(true)

    await user.tab()
    expect(close).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(document.querySelector<HTMLElement>('.site-shell')?.inert).toBe(false)
  })

  it('reveals and copies config only for a faff run', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
    renderApp()

    const cards = screen.getAllByTestId('run-card')
    const faffCard = cards.find((card) => within(card).queryByText('faff 0.18.0'))!
    const oneShotCard = cards.find((card) => within(card).queryByText('raw one-shot'))!
    expect(within(oneShotCard).queryByRole('button', { name: 'View config' })).not.toBeInTheDocument()

    await user.click(within(faffCard).getByRole('button', { name: 'View config' }))
    expect(screen.getByText('Captured')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Copy config' }))
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('fallback: fail-closed'))
    expect(screen.getByRole('button', { name: 'Copied' })).toBeVisible()
  })

  it('opens a stable side-by-side paired comparison', async () => {
    const user = userEvent.setup()
    renderApp('/category/url-service')

    await user.click(screen.getAllByRole('link', { name: /Compare pair/ })[0])
    expect(screen.getByRole('heading', { name: 'One brief, two build paths.' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Results, side by side' })).toBeVisible()
    expect(screen.getAllByTestId('run-card')).toHaveLength(2)
    expect(screen.getAllByText(/v2\.0\.0/).length).toBeGreaterThan(0)
  })

  it('switches and persists the colour mode', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('faff-lab-theme')).toBe('dark')
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
  })

  it('reports a clipboard failure without throwing', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
    renderApp()

    const faffCard = screen.getAllByTestId('run-card').find((card) => within(card).queryByText('faff 0.18.0'))!
    await user.click(within(faffCard).getByRole('button', { name: 'View config' }))
    await user.click(screen.getByRole('button', { name: 'Copy config' }))
    expect(screen.getByRole('button', { name: 'Copy failed' })).toBeVisible()
    expect(screen.getByText('Config could not be copied')).toBeInTheDocument()
  })

  it('marks fixture content and has no visitor run-creation control', () => {
    renderApp()
    expect(screen.getAllByText('Illustrative').length).toBeGreaterThan(0)
    expect(screen.getByText('Illustrative brief')).toBeVisible()
    expect(screen.queryByRole('button', { name: /add run/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /build/i })).not.toBeInTheDocument()
  })

  it('renders a recorded run without fixture labels', () => {
    const source = content.runs.find((run) => run.id === 'pulse-grid-faff')!
    const recorded = { ...source, id: 'recorded-run', name: 'Recorded run', pairId: undefined, provenance: 'recorded' as const } satisfies Run
    const category = content.categories.find((candidate) => candidate.id === recorded.categoryId)!

    render(
      <MemoryRouter>
        <RunCard run={recorded} brief={getBrief(category, recorded.briefVersion)} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Recorded run' })).toBeVisible()
    expect(screen.getByRole('link', { name: /Repository/ })).toBeVisible()
    expect(screen.queryByText('Illustrative')).not.toBeInTheDocument()
    expect(screen.queryByText('Fixture record')).not.toBeInTheDocument()
  })

  it('keeps visitor-facing faff references lowercase', () => {
    renderApp()
    expect(document.body.textContent).not.toMatch(/\bFAFF\b/)
  })

  it('has no detectable structural accessibility violations', async () => {
    renderApp()
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
  })
})
