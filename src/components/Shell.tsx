import { useEffect, useState, type ReactNode } from 'react'
import { ArrowUpRight, Github, Moon, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'

const FAFF_REPOSITORY = 'https://github.com/shftwst/faff'
const LAB_REPOSITORY = 'https://github.com/shftwst/faff-labs-experiment-faff-lab-frontier-one-shot'

type Theme = 'light' | 'dark'

function initialTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function Shell({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('faff-lab-theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#131917' : '#eef1ed')
  }, [theme])

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to gallery</a>
      <header className="site-header">
        <Link className="wordmark" to="/" aria-label="faff-lab home">
          <span className="wordmark__mark" aria-hidden="true"><i /><i /></span>
          <span>faff<span>-lab</span></span>
        </Link>

        <nav className="repository-nav" aria-label="Repository links">
          <a href={FAFF_REPOSITORY} target="_blank" rel="noreferrer">
            <Github size={16} aria-hidden="true" /> faff repo <ArrowUpRight size={13} aria-hidden="true" />
          </a>
          <a href={LAB_REPOSITORY} target="_blank" rel="noreferrer">
            <Github size={16} aria-hidden="true" /> faff-lab repo <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </nav>

        <button
          className="theme-toggle"
          type="button"
          onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          <span>{theme === 'light' ? 'Light' : 'Dark'}</span>
          <i>{theme === 'light' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}</i>
        </button>
      </header>

      <main id="main-content">{children}</main>

      <footer className="site-footer">
        <p><strong>faff-lab</strong> is a public comparison gallery. Seeded runs and evaluations on this site are illustrative.</p>
        <div>
          <a href={FAFF_REPOSITORY} target="_blank" rel="noreferrer">faff repository <ArrowUpRight size={13} aria-hidden="true" /></a>
          <a href={LAB_REPOSITORY} target="_blank" rel="noreferrer">faff-lab repository <ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
      </footer>
    </div>
  )
}
