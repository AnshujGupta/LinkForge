import { useEffect, useState } from 'react'
import { ArrowUpRight, Check, CircleAlert, Copy, MousePointerClick, RefreshCw } from 'lucide-react'
import { request } from './api.js'

export function CopyButton({ url }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      // Outside secure contexts the Clipboard API may be unavailable.
      window.prompt('Select and copy this short link', url)
    }
  }

  return (
    <button type="button" className="copy" onClick={copy} aria-live="polite">
      {copied ? <><Check /> Copied</> : <><Copy /> Copy</>}
    </button>
  )
}

export function ShortLink({ link }) {
  return (
    <a className="short-link" href={link.shortUrl} target="_blank" rel="noopener noreferrer" title={link.shortUrl}>
      <span>{link.shortUrl.replace(/^https?:\/\//, '')}</span>
      <ArrowUpRight size={17} />
    </a>
  )
}

function EmptyState() {
  return (
    <div className="empty">
      <svg width="65" height="48" viewBox="0 0 65 48" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
        <g transform="rotate(-33 32 24)">
          <rect x="6" y="14" width="33" height="20" rx="10" fill="var(--panel)" />
          <rect x="12" y="20" width="21" height="8" rx="4" fill="var(--paper)" />
          <rect x="26" y="14" width="33" height="20" rx="10" fill="var(--accent)" />
          <rect x="32" y="20" width="21" height="8" rx="4" fill="var(--paper)" />
          <path d="M28 34h1a10 10 0 0 0 10-10h-6a4 4 0 0 1-4 4h-1" fill="var(--panel)" />
          <path d="M19 7v-5m-7 7L9 5m36 36v5m7-7 3 4" />
        </g>
      </svg>
      <h3>No links yet</h3>
      <p>Your shortened links will appear here.</p>
    </div>
  )
}

function LinkRow({ link }) {
  return (
    <li>
      <div className="addresses">
        <ShortLink link={link} />
        <p title={link.url}>{link.url}</p>
      </div>
      <span className="clicks">
        <MousePointerClick size={16} /> {link.clicks} {link.clicks === 1 ? 'click' : 'clicks'}
      </span>
      <CopyButton url={link.shortUrl} />
    </li>
  )
}

export function RecentLinks({ latest }) {
  const [links, setLinks] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let controller
    async function refresh() {
      controller?.abort()
      controller = new AbortController()
      const { signal } = controller
      try {
        const data = await request('/api/links', { signal })
        if (!signal.aborted) {
          setLinks(data)
          setError('')
        }
      } catch (err) {
        if (!signal.aborted) setError(err.message)
      }
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      controller.abort()
      window.removeEventListener('focus', refresh)
    }
  }, [latest, reload])

  return (
    <section className="recent" aria-labelledby="recent-heading">
      <div className="recent-heading">
        <h2 id="recent-heading">Recent links</h2>
        {links && <span className="count">{links.length}</span>}
        {(links?.length > 0 || error) && (
          <button className="refresh" onClick={() => setReload(value => value + 1)}>
            <RefreshCw size={15} /> Refresh
          </button>
        )}
      </div>
      {error && <p className="error" role="alert"><CircleAlert size={18} /> {error}</p>}
      {!error && !links && <p role="status">Loading links…</p>}
      {!error && links?.length === 0 && <EmptyState />}
      {links?.length > 0 && (
        <ul>{links.map(link => <LinkRow key={link.code} link={link} />)}</ul>
      )}
    </section>
  )
}
