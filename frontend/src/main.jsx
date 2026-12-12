import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, Check, Clipboard, FileText, Globe2, LoaderCircle, Sparkles } from 'lucide-react'
import './style.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

function App() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setResult(null)
    setCopied(false)
    let parsed
    try {
      parsed = new URL(url.trim())
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error()
    } catch {
      setError('Enter a valid webpage URL starting with https:// or http://')
      return
    }
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/api/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: parsed.href }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Something went wrong. Please try again.')
      setResult(data)
    } catch (err) {
      setError(err.message || 'Unable to connect to the backend. Is the API running?')
    } finally {
      setLoading(false)
    }
  }

  async function copySummary() {
    if (!result?.summary) return
    await navigator.clipboard.writeText(result.summary)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <main className="page-shell">
      <nav className="topbar"><a className="brand" href="#top"><span className="brand-icon"><Sparkles size={18} /></span> briefly<span className="brand-dot">.</span></a><span className="top-note">AI-powered reading assistant</span></nav>
      <section className="hero" id="top">
        <div className="eyebrow"><span className="eyebrow-line" /> LESS SCROLLING, MORE KNOWING</div>
        <h1>Read less.<br /><span>Understand more.</span></h1>
        <p className="hero-copy">Drop in any webpage. Get the important ideas, without the endless scrolling.</p>
        <form className="url-form" onSubmit={handleSubmit}>
          <div className="input-wrap"><Globe2 size={19} /><input aria-label="Webpage URL" type="url" placeholder="Paste a webpage URL..." value={url} onChange={e => setUrl(e.target.value)} disabled={loading} /></div>
          <button className="submit-btn" type="submit" disabled={loading || !url.trim()}>{loading ? <><LoaderCircle className="spin" size={17} /> Summarizing</> : <>Summarize <ArrowUpRight size={17} /></>}</button>
        </form>
        {error && <div className="error-message" role="alert">{error}</div>}
        {loading && <div className="loading-note"><span className="loading-pulse" /> Fetching page and generating your summary. This may take a few seconds...</div>}
        <div className="trust-row"><span><Check size={14} /> Simple to use</span><span><Check size={14} /> AI-generated insights</span><span><Check size={14} /> No account needed</span></div>
      </section>
      {result && <section className="result-card" aria-live="polite">
        <div className="result-top"><div className="result-label"><span className="result-icon"><FileText size={17} /></span><div><div className="result-kicker">YOUR SUMMARY</div><h2>{result.title || 'Webpage summary'}</h2></div></div><button className="copy-btn" onClick={copySummary}>{copied ? <Check size={15} /> : <Clipboard size={15} />}{copied ? 'Copied' : 'Copy'}</button></div>
        <a className="source-link" href={result.url} target="_blank" rel="noreferrer">{result.url} <ArrowUpRight size={13} /></a>
        <div className="summary-text">{result.summary}</div>
        <div className="result-foot"><Sparkles size={14} /> Summary generated with Gemini</div>
      </section>}
      {!result && !loading && <section className="how-section"><div className="section-heading">A clearer way to catch up</div><div className="steps"><div className="step"><span className="step-number">01</span><h3>Paste a link</h3><p>Choose an article, blog post, or information page.</p></div><div className="step"><span className="step-number">02</span><h3>Let AI read</h3><p>We extract the main text and process it with Gemini.</p></div><div className="step"><span className="step-number">03</span><h3>Get the gist</h3><p>Read a concise overview and the key takeaways.</p></div></div></section>}
      <footer>Built to make the web a little easier to read. <span>briefly © 2026</span></footer>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)
