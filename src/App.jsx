import React, { useEffect, useRef, useState } from 'react'
import {
  getAllProfiles,
  saveProfile,
  deleteProfile,
  getActiveProfileId,
  setActiveProfileId,
  downloadBackup,
  importAll,
} from './db.js'
import SetupWizard from './components/SetupWizard.jsx'
import PlanView from './components/PlanView.jsx'
import LogView from './components/LogView.jsx'
import LibraryView from './components/LibraryView.jsx'

function newProfile() {
  return { id: crypto.randomUUID(), name: '', setupComplete: false, createdAt: new Date().toISOString() }
}

export default function App() {
  const [profiles, setProfiles] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [tab, setTab] = useState('plan')
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const fileRef = useRef(null)

  useEffect(() => {
    ;(async () => {
      const all = await getAllProfiles()
      const active = await getActiveProfileId()
      setProfiles(all)
      setActiveId(active && all.some((p) => p.id === active) ? active : all[0]?.id || null)
      setLoading(false)
    })()
  }, [])

  const active = profiles.find((p) => p.id === activeId) || null

  async function persist(profile) {
    await saveProfile(profile)
    setProfiles((prev) => {
      const exists = prev.some((p) => p.id === profile.id)
      return exists ? prev.map((p) => (p.id === profile.id ? profile : p)) : [...prev, profile]
    })
  }

  async function selectProfile(id) {
    setActiveId(id)
    setEditing(false)
    setTab('plan')
    await setActiveProfileId(id)
  }

  async function createProfile() {
    const p = newProfile()
    await persist(p)
    await selectProfile(p.id)
  }

  async function onSetupComplete(profile) {
    await persist(profile)
    setEditing(false)
    setTab('plan')
  }

  async function removeActive() {
    if (!active) return
    if (!confirm(`Delete ${active.name || 'this profile'} and all its data? This cannot be undone.`)) return
    await deleteProfile(active.id)
    const remaining = profiles.filter((p) => p.id !== active.id)
    setProfiles(remaining)
    await selectProfile(remaining[0]?.id || null)
  }

  async function onImportFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      const count = await importAll(data, { replace: false })
      const all = await getAllProfiles()
      setProfiles(all)
      const active = await getActiveProfileId()
      setActiveId(active || all[0]?.id || null)
      alert(`Imported ${count} profile(s).`)
    } catch (err) {
      alert(`Import failed: ${err.message}`)
    } finally {
      e.target.value = ''
    }
  }

  if (loading) return <div className="app"><p className="empty">Loading…</p></div>

  // No profiles yet → welcome screen.
  if (profiles.length === 0) {
    return (
      <div className="app">
        <header className="topbar">
          <div className="topbar-inner">
            <div className="brand">Personal<span>Trainer</span></div>
          </div>
        </header>
        <div className="card">
          <h2>Welcome</h2>
          <p className="sub">
            A private personal trainer that runs entirely on this device — your data never leaves your browser. Set up a
            profile to get a calorie target and a workout plan tailored to your goals and your joints.
          </p>
          <button className="btn" onClick={createProfile}>
            Create a profile
          </button>
          <p className="sub" style={{ marginTop: 16 }}>
            Have a backup file?{' '}
            <button className="btn ghost" onClick={() => fileRef.current?.click()}>
              Restore from backup
            </button>
          </p>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={onImportFile} />
        </div>
      </div>
    )
  }

  const needsSetup = active && !active.setupComplete

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">Personal<span>Trainer</span></div>
          <select className="profile-select" value={activeId || ''} onChange={(e) => selectProfile(e.target.value)}>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name || 'Unnamed'}
              </option>
            ))}
          </select>
          <button className="btn ghost" onClick={createProfile}>
            + New
          </button>
          {!needsSetup && (
            <nav className="tabs">
              {[
                ['plan', 'Plan'],
                ['log', 'Log'],
                ['library', 'Library'],
                ['settings', 'Settings'],
              ].map(([id, label]) => (
                <button key={id} className={`tab${tab === id ? ' active' : ''}`} onClick={() => setTab(id)}>
                  {label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      {needsSetup || editing ? (
        <SetupWizard
          initial={active.setupComplete ? active : { ...active }}
          onComplete={onSetupComplete}
          onCancel={() => (active.setupComplete ? setEditing(false) : removeActive())}
        />
      ) : (
        <>
          {tab === 'plan' && <PlanView profile={active} onEdit={() => setEditing(true)} />}
          {tab === 'log' && <LogView profile={active} onChange={persist} />}
          {tab === 'library' && <LibraryView profile={active} />}
          {tab === 'settings' && (
            <div className="card">
              <h2>Settings & backup</h2>
              <p className="sub">
                All data lives in this browser. Back it up regularly — clearing browser data will erase it. The backup
                file also lets you move profiles to another computer.
              </p>
              <div className="btn-row" style={{ justifyContent: 'flex-start', flexWrap: 'wrap' }}>
                <button className="btn" onClick={downloadBackup}>
                  Download backup (.json)
                </button>
                <button className="btn secondary" onClick={() => fileRef.current?.click()}>
                  Restore / import
                </button>
                <button className="btn secondary" onClick={() => setEditing(true)}>
                  Edit this profile
                </button>
                <button className="btn danger" onClick={removeActive}>
                  Delete this profile
                </button>
              </div>
              <input ref={fileRef} type="file" accept="application/json" hidden onChange={onImportFile} />
              <p className="disclaimer" style={{ textAlign: 'left', marginTop: 20 }}>
                PersonalTrainer is an educational tool and is not a substitute for professional medical, nutritional, or
                fitness advice. Consult a qualified provider before starting any new program — especially if you marked
                a health condition during setup.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
