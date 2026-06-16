import React, { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { Stat } from './ui.jsx'

const today = () => new Date().toISOString().slice(0, 10)

// Count consecutive days (ending today or yesterday) with a logged workout.
function workoutStreak(log = []) {
  const days = new Set(log.map((w) => w.date))
  let streak = 0
  const d = new Date()
  // Allow today to be missing without breaking the streak.
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1)
  while (days.has(d.toISOString().slice(0, 10))) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  return streak
}

export default function LogView({ profile, onChange }) {
  const [weight, setWeight] = useState('')
  const weightLog = profile.weightLog || []
  const workoutLog = profile.workoutLog || []

  function addWeight() {
    const lb = Number(weight)
    if (!lb) return
    const date = today()
    const filtered = weightLog.filter((w) => w.date !== date)
    const nextLog = [...filtered, { date, lb }].sort((a, b) => a.date.localeCompare(b.date))
    // Logging a weigh-in updates the current weight so the plan adapts.
    onChange({ ...profile, weightLog: nextLog, weightLb: lb })
    setWeight('')
  }

  function logWorkoutToday() {
    const date = today()
    if (workoutLog.some((w) => w.date === date)) return
    onChange({ ...profile, workoutLog: [...workoutLog, { date }] })
  }

  function undoWorkoutToday() {
    onChange({ ...profile, workoutLog: workoutLog.filter((w) => w.date !== today()) })
  }

  const didToday = workoutLog.some((w) => w.date === today())
  const chartData = weightLog.map((w) => ({ date: w.date.slice(5), lb: w.lb }))
  const start = weightLog[0]?.lb
  const latest = weightLog[weightLog.length - 1]?.lb
  const change = start != null && latest != null ? +(latest - start).toFixed(1) : null

  return (
    <>
      <div className="card">
        <h2>Daily log</h2>
        <p className="sub">Logging is what makes the plan adapt. Weigh in at the same time of day (mornings are best).</p>
        <div className="stat-grid">
          <Stat num={workoutStreak(workoutLog) || 0} label="Workout streak (days)" accent />
          <Stat num={workoutLog.length} label="Workouts logged" />
          <Stat num={latest != null ? `${latest} lb` : '—'} label="Latest weigh-in" />
          <Stat num={change != null ? `${change > 0 ? '+' : ''}${change} lb` : '—'} label="Change since start" />
        </div>
      </div>

      <div className="card">
        <h3>Log a weigh-in (today)</h3>
        <div className="log-row">
          <input
            className="inline-input"
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="lb"
          />
          <button className="btn" onClick={addWeight}>
            Save weight
          </button>
          <span className="grow muted">Updates your plan's calorie target automatically.</span>
        </div>

        {chartData.length >= 2 ? (
          <div style={{ height: 240, marginTop: 16 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <XAxis dataKey="date" stroke="#9aa7b4" fontSize={12} />
                <YAxis domain={['auto', 'auto']} stroke="#9aa7b4" fontSize={12} />
                <Tooltip contentStyle={{ background: '#1a212b', border: '1px solid #2c3744', borderRadius: 8 }} />
                <ReferenceLine y={profile.goalWeightLb} stroke="#4ade80" strokeDasharray="4 4" label={{ value: 'goal', fill: '#4ade80', fontSize: 11 }} />
                <Line type="monotone" dataKey="lb" stroke="#38bdf8" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="empty">Log a couple of weigh-ins to see your trend toward your goal.</p>
        )}
      </div>

      <div className="card">
        <h3>Today's workout</h3>
        {didToday ? (
          <div className="log-row">
            <span className="grow">✅ Logged for today — nice work.</span>
            <button className="btn ghost" onClick={undoWorkoutToday}>
              Undo
            </button>
          </div>
        ) : (
          <div className="log-row">
            <span className="grow muted">Did you complete a session today?</span>
            <button className="btn" onClick={logWorkoutToday}>
              Mark done
            </button>
          </div>
        )}
      </div>
    </>
  )
}
