import { useRef, useState } from 'react'
import { CircleHelp, Moon, Sun, X } from 'lucide-react'
import Shortener from './Shortener.jsx'
import { RecentLinks } from './Links.jsx'

function Header({ dark, onToggleTheme }) {
  const dialog = useRef(null)
  const themeLabel = dark ? 'Use light theme' : 'Use dark theme'

  return (
    <header>
      <div className="container nav">
        <a href="/" className="brand">
          <img src="/mark.svg" alt="" width="39" height="38" />
          LinkForge
        </a>
        <button className="help" onClick={() => dialog.current.showModal()} aria-haspopup="dialog">
          <CircleHelp size={18} /> How it works
        </button>
        <span className="separator" />
        <button className="icon-button" onClick={onToggleTheme} aria-label={themeLabel} title={themeLabel}>
          {dark ? <Sun /> : <Moon />}
        </button>
      </div>

      <dialog ref={dialog} aria-labelledby="help-title" onClick={event => {
        if (event.target === event.currentTarget) dialog.current.close()
      }}>
        <div className="instructions">
          <button className="icon-button" aria-label="Close" onClick={() => dialog.current.close()}>
            <X />
          </button>
          <h2 id="help-title">How it works</h2>
          <ol>
            <li><strong>Paste a long URL.</strong> Include the full address starting with https:// or http://.</li>
            <li><strong>Choose a custom alias</strong> or let LinkForge generate a unique code when you select Shorten link.</li>
            <li><strong>Copy and share.</strong> Each visit redirects to your original URL and updates the click count in Recent links.</li>
          </ol>
          <p>Everyone using this server can see recent links. Links expire when the server restarts.</p>
        </div>
      </dialog>
    </header>
  )
}

function savedTheme() {
  try {
    return localStorage.getItem('linkforge-theme') === 'dark'
  } catch {
    return false
  }
}

export default function App() {
  const [dark, setDark] = useState(savedTheme)
  const [latest, setLatest] = useState(null)

  function toggleTheme() {
    setDark(!dark)
    try {
      localStorage.setItem('linkforge-theme', dark ? 'light' : 'dark')
    } catch {
      // The switch still works when browser storage is disabled.
    }
  }

  return (
    <div className="app" data-theme={dark ? 'dark' : 'light'}>
      <Header dark={dark} onToggleTheme={toggleTheme} />
      <main className="container">
        <section className="hero">
          <div>
            <h1>Long links,<br />made <span>short.</span></h1>
            <p>Create short, memorable links and track every click.</p>
          </div>
          <img className="hero-illustration" src="/link-press.svg" alt="" width="460" height="260" />
        </section>
        <Shortener onCreate={setLatest} />
        <RecentLinks latest={latest} />
      </main>
    </div>
  )
}
