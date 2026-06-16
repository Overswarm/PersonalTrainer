import React, { useState } from 'react'
import { Chip, hyperTag } from './ui.jsx'
import { EXERCISES, MUSCLE_GROUPS } from '../data/exercises.js'
import { MEALS } from '../data/meals.js'

function ExerciseLibrary({ profile }) {
  const [group, setGroup] = useState('all')
  const [safeOnly, setSafeOnly] = useState(!!profile?.parq?.hypermobility)
  const list = EXERCISES.filter((e) => {
    if (group !== 'all' && !e.groups.includes(group)) return false
    if (safeOnly && e.hypermobile === 'avoid') return false
    return true
  })
  return (
    <div className="card">
      <h2>Exercise library</h2>
      <p className="sub">Every move is tagged for joint safety. "Avoid" items are hidden from your plan if you reported hypermobility.</p>
      <div className="filter-bar">
        <Chip selected={group === 'all'} onClick={() => setGroup('all')}>
          All
        </Chip>
        {MUSCLE_GROUPS.map((m) => (
          <Chip key={m.id} selected={group === m.id} onClick={() => setGroup(m.id)}>
            {m.label}
          </Chip>
        ))}
      </div>
      <label className="field" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input type="checkbox" style={{ width: 'auto' }} checked={safeOnly} onChange={(e) => setSafeOnly(e.target.checked)} />
        <span>Hide hypermobility "avoid" exercises</span>
      </label>
      {list.map((e) => (
        <div className="exercise" key={e.id}>
          <div className="ex-head">
            <span className="ex-name">
              {e.name} {hyperTag(e.hypermobile)}
            </span>
            <span className="ex-meta">{e.equipment} · difficulty {e.difficulty}/3</span>
          </div>
          <div className="cues">{e.cues}</div>
          {e.hypermobileNote && <div className="cues" style={{ color: 'var(--warn)' }}>⚠ {e.hypermobileNote}</div>}
          {e.regression && <div className="cues">↓ Easier: {e.regression}</div>}
          {e.progression && <div className="cues">↑ Harder: {e.progression}</div>}
        </div>
      ))}
    </div>
  )
}

function MealLibrary() {
  const [tag, setTag] = useState('all')
  const tags = ['all', 'breakfast', 'lunch', 'dinner', 'snack', 'high-protein', 'quick', 'vegetarian']
  const list = MEALS.filter((m) => tag === 'all' || m.tags.includes(tag))
  return (
    <div className="card">
      <h2>Meal examples</h2>
      <p className="sub">
        These are just reference points — build your own meals to fit your calorie budget. Focus on calories and
        protein. Real, everyday food counts.
      </p>
      <div className="filter-bar">
        {tags.map((t) => (
          <Chip key={t} selected={tag === t} onClick={() => setTag(t)}>
            {t}
          </Chip>
        ))}
      </div>
      <table className="meals">
        <thead>
          <tr>
            <th>Meal</th>
            <th className="num">Calories</th>
            <th className="num">Protein</th>
          </tr>
        </thead>
        <tbody>
          {list.map((m) => (
            <tr key={m.name}>
              <td>{m.name}</td>
              <td className="num">{m.calories}</td>
              <td className="num">{m.protein} g</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function LibraryView({ profile }) {
  const [tab, setTab] = useState('exercises')
  return (
    <>
      <div className="filter-bar">
        <Chip selected={tab === 'exercises'} onClick={() => setTab('exercises')}>
          Exercises
        </Chip>
        <Chip selected={tab === 'meals'} onClick={() => setTab('meals')}>
          Meals
        </Chip>
      </div>
      {tab === 'exercises' ? <ExerciseLibrary profile={profile} /> : <MealLibrary />}
    </>
  )
}
