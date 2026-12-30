import { useState } from 'react'
import {
  ArrowRight, ChevronDown, CircleAlert, CircleCheck, Link, LoaderCircle, PencilLine, X,
} from 'lucide-react'
import { request } from './api.js'
import { CopyButton, ShortLink } from './Links.jsx'

export default function Shortener({ onCreate }) {
  const [custom, setCustom] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    const url = values.get('url').trim()
    const alias = values.get('alias')?.trim() || undefined
    setError('')
    setResult(null)

    if (!/^https?:\/\//i.test(url) || !form.elements.url.validity.valid) {
      setError('Enter a full URL starting with https:// or http://.')
      form.elements.url.focus()
      return
    }

    setPending(true)
    try {
      const link = await request('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, alias }),
      })
      form.reset()
      setCustom(false)
      setResult(link)
      onCreate(link)
    } catch (err) {
      setError(err.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className="shortener" noValidate onSubmit={submit} aria-label="Shorten a URL"
      onInput={() => { setError(''); setResult(null) }}
    >
      <div className="fields">
        <label className="url-field">
          <Link size={23} />
          <input
            type="url" name="url" placeholder="Paste your long URL here"
            aria-label="Long URL" required disabled={pending}
            spellCheck="false" autoComplete="off"
          />
        </label>
        <button type="submit" className="primary" disabled={pending}>
          {pending ? <>Shortening <LoaderCircle className="spin" /></> : <>Shorten link <ArrowRight /></>}
        </button>
      </div>
      <button
        className="alias-toggle" type="button" disabled={pending}
        aria-expanded={custom} aria-controls="alias-options"
        onClick={() => { setCustom(!custom); setError(''); setResult(null) }}
      >
        <PencilLine size={16} /> Custom alias <ChevronDown size={16} />
      </button>
      <div id="alias-options" hidden={!custom}>
        {custom && (
          <>
            <label className="alias-field">
              /
              <input
                name="alias" autoFocus placeholder="my-link" disabled={pending}
                aria-label="Custom alias" aria-describedby="alias-hint" spellCheck="false"
                autoComplete="off" autoCapitalize="none"
              />
            </label>
            <p id="alias-hint">Use 3–32 letters, numbers, hyphens or underscores. Leave blank for a random code.</p>
          </>
        )}
      </div>
      {error && <p className="error" role="alert"><CircleAlert size={18} /> {error}</p>}
      {result && (
        <div className="result">
          <span role="status"><CircleCheck size={20} /> Link created</span>
          <ShortLink link={result} />
          <CopyButton url={result.shortUrl} />
          <button type="button" className="icon-button" aria-label="Dismiss result" onClick={() => setResult(null)}>
            <X />
          </button>
        </div>
      )}
    </form>
  )
}
