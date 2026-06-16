// Small shared UI primitives used across the app.
import React from 'react'

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="label-text">{label}</span>
      {children}
      {hint && <small className="hint">{hint}</small>}
    </label>
  )
}

export function Chip({ selected, onClick, children }) {
  return (
    <span className={`chip${selected ? ' selected' : ''}`} onClick={onClick} role="button" tabIndex={0}>
      {children}
    </span>
  )
}

// A larger selectable card for single-choice questions with descriptions.
export function OptionCard({ selected, onClick, title, desc }) {
  return (
    <div className={`optcard${selected ? ' selected' : ''}`} onClick={onClick} role="button" tabIndex={0}>
      <div className="opt-title">{title}</div>
      {desc && <div className="opt-desc">{desc}</div>}
    </div>
  )
}

export function Stat({ num, label, accent }) {
  return (
    <div className="stat">
      <div className={`num${accent ? ' accent' : ''}`}>{num}</div>
      <div className="lbl">{label}</div>
    </div>
  )
}

export function hyperTag(level) {
  if (level === 'safe') return <span className="tag safe">joint-safe</span>
  if (level === 'caution') return <span className="tag caution">caution</span>
  if (level === 'avoid') return <span className="tag avoid">avoid</span>
  return null
}
