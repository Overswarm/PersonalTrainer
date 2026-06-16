import React from 'react'
import { Stat, hyperTag } from './ui.jsx'
import { generateWorkoutPlan, generateNutritionPlan } from '../engine/plan.js'
import { healthyWeightRange, bmi, projectedGoalDate } from '../engine/calc.js'
import { EXERCISE_BY_ID } from '../data/exercises.js'

function fmtDate(d) {
  if (!d) return '—'
  return d.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
}

export default function PlanView({ profile, onEdit }) {
  const nutrition = generateNutritionPlan(profile)
  const workout = generateWorkoutPlan(profile)
  const healthy = healthyWeightRange(profile)
  const currentBmi = bmi(profile)
  const goalDate =
    nutrition.weeklyRateLb > 0 ? projectedGoalDate(nutrition.weeklyRateLb, profile.weightLb, profile.goalWeightLb) : null

  const inHealthyRange = profile.weightLb >= healthy.lowLb && profile.weightLb <= healthy.highLb

  return (
    <>
      <div className="card">
        <h2>{profile.name}'s plan</h2>
        <p className="sub">
          Targets recalculate from your current weight — re-open this after logging weigh-ins to keep it honest.
        </p>
        <div className="stat-grid">
          <Stat num={`${profile.weightLb} lb`} label="Current weight" />
          <Stat num={`${profile.goalWeightLb} lb`} label="Goal weight" accent />
          <Stat num={`${healthy.lowLb}–${healthy.highLb} lb`} label="Healthy range (BMI)" />
          <Stat num={currentBmi} label="Current BMI" />
        </div>
        {!inHealthyRange && profile.goalWeightLb < healthy.lowLb && (
          <div className="note warn">
            Heads up: your goal weight is below the healthy BMI range for your height. Consider aiming for the range
            above. (BMI is a rough guide and ignores muscle.)
          </div>
        )}
      </div>

      <div className="card">
        <h2>Nutrition</h2>
        <div className="stat-grid">
          <Stat num={nutrition.maintenance} label="Maintenance calories/day" />
          <Stat num={nutrition.targetIntake} label="Target calories/day" accent />
          <Stat num={`${nutrition.proteinGrams} g`} label="Protein/day (keeps muscle)" />
          <Stat
            num={nutrition.mode === 'lose' ? `${nutrition.weeklyRateLb} lb/wk` : nutrition.mode === 'gain' ? `+${nutrition.weeklyRateLb} lb/wk` : 'maintain'}
            label="Projected rate"
          />
        </div>
        <div className="note">{nutrition.note}</div>
        {nutrition.floorApplied && (
          <div className="note warn">
            Your target was raised to a safe minimum calorie floor. Eating less than this is counterproductive and
            unsafe — the workouts will do the rest.
          </div>
        )}
        {goalDate && (
          <p className="sub" style={{ marginTop: 8 }}>
            At this pace you'd reach your goal around <strong>{fmtDate(goalDate)}</strong>.
          </p>
        )}

        <h3 style={{ marginTop: 18 }}>Suggested meal sizes</h3>
        <p className="sub">Build your own meals to fit these — see the Meals tab for examples. Aim to spread protein across the day.</p>
        <table className="meals">
          <thead>
            <tr>
              <th>Meal</th>
              <th className="num">Calories</th>
            </tr>
          </thead>
          <tbody>
            {nutrition.meals.map((m) => (
              <tr key={m.name}>
                <td>{m.name}</td>
                <td className="num">{m.calories}</td>
              </tr>
            ))}
            {nutrition.extrasCalories > 0 && (
              <tr>
                <td>Snacks / drinks ({nutrition.extrasCount})</td>
                <td className="num">{nutrition.extrasCalories}</td>
              </tr>
            )}
            <tr>
              <td><strong>Total</strong></td>
              <td className="num"><strong>{nutrition.targetIntake}</strong></td>
            </tr>
          </tbody>
        </table>
        <div className="note">{nutrition.extrasNote}</div>
      </div>

      <div className="card">
        <h2>Weekly workouts</h2>
        <p className="sub">
          {workout.daysPerWeek} strength day{workout.daysPerWeek > 1 ? 's' : ''} +{' '}
          {workout.cardio.sessionsPerWeek}× cardio. Reps: <strong>{workout.scheme.reps}</strong> · sets:{' '}
          <strong>{workout.scheme.sets}</strong> · tempo: {workout.scheme.tempo}.
        </p>
        <div className="note">
          Estimated weekly burn from training: <strong>~{workout.weeklyBurnEstimate} cal</strong> (rough — METs vary by
          person). This is a bonus on top of your calorie target.
        </div>

        {workout.sessions.map((s, i) => (
          <div key={i} style={{ marginTop: 16 }}>
            <h3>
              Day {i + 1}: {s.label}
            </h3>
            <p className="sub" style={{ marginBottom: 8 }}>Warm-up: {s.warmup}</p>
            {s.items.map((it) => {
              const ex = EXERCISE_BY_ID[it.id]
              return (
                <div className="exercise" key={it.id}>
                  <div className="ex-head">
                    <span className="ex-name">
                      {ex.name} {hyperTag(profile?.parq?.hypermobility ? ex.hypermobile : null)}
                    </span>
                    <span className="ex-meta">
                      {it.sets} × {it.prescription} · ~{it.estBurn} cal
                    </span>
                  </div>
                  <div className="cues">{ex.cues}</div>
                  {profile?.parq?.hypermobility && ex.hypermobileNote && (
                    <div className="cues" style={{ color: 'var(--warn)' }}>⚠ {ex.hypermobileNote}</div>
                  )}
                </div>
              )
            })}
            <p className="sub" style={{ marginTop: 6 }}>Cool-down: {s.cooldown}</p>
          </div>
        ))}

        <div style={{ marginTop: 16 }}>
          <h3>Cardio</h3>
          <div className="exercise">
            <div className="ex-head">
              <span className="ex-name">{EXERCISE_BY_ID[workout.cardio.exerciseId].name}</span>
              <span className="ex-meta">
                {workout.cardio.sessionsPerWeek}× / wk · {workout.cardio.minutesPerSession} min · ~
                {workout.cardio.estBurnPerSession} cal each
              </span>
            </div>
            <div className="cues">{EXERCISE_BY_ID[workout.cardio.exerciseId].cues}</div>
          </div>
        </div>

        <div className="note">{workout.progressionNote}</div>
        <div className="note">{workout.restDayNote}</div>
      </div>

      <div className="btn-row">
        <button className="btn secondary" onClick={onEdit}>
          Edit my info & goals
        </button>
      </div>

      <p className="disclaimer">
        PersonalTrainer is an educational tool, not medical advice. Calorie and calorie-burn figures are estimates.
        Stop and consult a professional if anything causes pain or feels wrong.
      </p>
    </>
  )
}
