import React, { useState } from 'react'
import { Field, Chip, OptionCard } from './ui.jsx'
import { MUSCLE_GROUPS } from '../data/exercises.js'

const PACE_OPTIONS = [
  { id: 'asap', title: 'ASAP — even if it requires suffering', desc: 'Capped to the fastest *safe* rate. Faster than this just burns muscle.' },
  { id: 'months3', title: 'Reach my goal in about 3 months', desc: 'Time-boxed; falls back to the safe maximum if 3 months is too aggressive.' },
  { id: 'steady', title: 'Slow and steady over several months', desc: 'A comfortable, sustainable deficit. Easiest to stick with.' },
  { id: 'relaxed', title: 'Very gradual / mostly maintain', desc: 'Gentle changes, prioritizing habits over speed.' },
]

const GOAL_OPTIONS = [
  { id: 'look_good', label: 'Look good (tone & shape)' },
  { id: 'functional_strength', label: 'Functional strength' },
]

const STYLE_OPTIONS = [
  { id: 'full', title: 'Full — dumbbells + bodyweight', desc: 'Uses your dumbbells (2–25 lb) plus the tower and bodyweight moves.' },
  { id: 'calisthenics', title: 'Calisthenics only', desc: 'No dumbbells — bodyweight and tower exercises only.' },
  { id: 'none', title: 'No strength training', desc: 'Cardio and nutrition only. You can switch this on later.' },
]

const ACTIVITY_OPTIONS = [
  { id: 'sedentary', title: 'Mostly sitting', desc: 'Desk work, little daily walking.' },
  { id: 'light', title: 'Lightly active', desc: 'Some walking and standing through the day.' },
  { id: 'moderate', title: 'On my feet a lot', desc: 'Active job or lots of daily movement.' },
  { id: 'active', title: 'Physically demanding days', desc: 'Manual work or constant activity.' },
]

function toggle(arr, val) {
  return arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]
}

export default function SetupWizard({ initial, onComplete, onCancel }) {
  const [step, setStep] = useState(0)
  const [p, setP] = useState(() => ({
    name: '',
    sex: 'female',
    age: 35,
    heightFt: 5,
    heightInExtra: 6,
    weightLb: 160,
    goalWeightLb: 145,
    activityLevel: 'light',
    units: 'imperial',
    goals: [],
    focusAreas: [],
    cardioPref: 'walking',
    trainingStyle: 'full',
    daysPerWeek: 'auto',
    pace: 'steady',
    dailyExtras: 1,
    parq: {
      hypermobility: false,
      jointPain: false,
      heartBP: false,
      pregnant: false,
      dizziness: false,
      injuries: '',
    },
    ...initial,
  }))

  const set = (patch) => setP((prev) => ({ ...prev, ...patch }))
  const setParq = (patch) => setP((prev) => ({ ...prev, parq: { ...prev.parq, ...patch } }))

  const steps = ['About you', 'Goals', 'Training', 'Nutrition', 'Safety']
  const last = steps.length - 1

  function finish() {
    const heightIn = Number(p.heightFt) * 12 + Number(p.heightInExtra)
    const profile = {
      ...p,
      heightIn,
      age: Number(p.age),
      weightLb: Number(p.weightLb),
      goalWeightLb: Number(p.goalWeightLb),
      dailyExtras: Number(p.dailyExtras),
      setupComplete: true,
    }
    onComplete(profile)
  }

  const canNext = step === 0 ? p.name.trim().length > 0 : true

  return (
    <div className="card">
      <div className="progress-dots">
        {steps.map((s, i) => (
          <div key={s} className={`dot${i <= step ? ' done' : ''}`} />
        ))}
      </div>
      <h2>{steps[step]}</h2>

      {step === 0 && (
        <>
          <p className="sub">Tell me about yourself so I can do the math right. This stays on your device.</p>
          <Field label="Name (or nickname)">
            <input type="text" value={p.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Sam" />
          </Field>
          <div className="row">
            <Field label="Sex (for the calorie formula)">
              <select value={p.sex} onChange={(e) => set({ sex: e.target.value })}>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </Field>
            <Field label="Age">
              <input type="number" value={p.age} onChange={(e) => set({ age: e.target.value })} />
            </Field>
          </div>
          <div className="row">
            <Field label="Height (ft)">
              <input type="number" value={p.heightFt} onChange={(e) => set({ heightFt: e.target.value })} />
            </Field>
            <Field label="Height (in)">
              <input type="number" value={p.heightInExtra} onChange={(e) => set({ heightInExtra: e.target.value })} />
            </Field>
          </div>
          <div className="row">
            <Field label="Current weight (lb)">
              <input type="number" value={p.weightLb} onChange={(e) => set({ weightLb: e.target.value })} />
            </Field>
            <Field label="Goal weight (lb)">
              <input type="number" value={p.goalWeightLb} onChange={(e) => set({ goalWeightLb: e.target.value })} />
            </Field>
          </div>
          <Field label="Day-to-day activity (not counting workouts)">
            {ACTIVITY_OPTIONS.map((o) => (
              <OptionCard key={o.id} title={o.title} desc={o.desc} selected={p.activityLevel === o.id} onClick={() => set({ activityLevel: o.id })} />
            ))}
          </Field>
        </>
      )}

      {step === 1 && (
        <>
          <p className="sub">What are you training for, and what do you want to focus on?</p>
          <Field label="Your goals (pick any)">
            <div className="choices">
              {GOAL_OPTIONS.map((g) => (
                <Chip key={g.id} selected={p.goals.includes(g.id)} onClick={() => set({ goals: toggle(p.goals, g.id) })}>
                  {g.label}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label="Areas to focus on (pick any — leave blank for full-body)">
            <div className="choices">
              {MUSCLE_GROUPS.map((m) => (
                <Chip key={m.id} selected={p.focusAreas.includes(m.id)} onClick={() => set({ focusAreas: toggle(p.focusAreas, m.id) })}>
                  {m.label}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label="How fast do you want to reach your goal weight?">
            {PACE_OPTIONS.map((o) => (
              <OptionCard key={o.id} title={o.title} desc={o.desc} selected={p.pace === o.id} onClick={() => set({ pace: o.id })} />
            ))}
          </Field>
        </>
      )}

      {step === 2 && (
        <>
          <p className="sub">How do you want to train? You have dumbbells (2–25 lb) and a pull-up/dip/push-up tower.</p>
          <Field label="Strength training style">
            {STYLE_OPTIONS.map((o) => (
              <OptionCard key={o.id} title={o.title} desc={o.desc} selected={p.trainingStyle === o.id} onClick={() => set({ trainingStyle: o.id })} />
            ))}
          </Field>
          <Field label="Preferred cardio">
            <div className="choices">
              <Chip selected={p.cardioPref === 'walking'} onClick={() => set({ cardioPref: 'walking' })}>
                Walking
              </Chip>
              <Chip selected={p.cardioPref === 'running'} onClick={() => set({ cardioPref: 'running' })}>
                Running
              </Chip>
            </div>
          </Field>
          {p.trainingStyle !== 'none' && (
            <Field label="How many days a week do you want to strength train?">
              <div className="choices">
                {['auto', 1, 2, 3, 4, 5].map((d) => (
                  <Chip key={d} selected={String(p.daysPerWeek) === String(d)} onClick={() => set({ daysPerWeek: d })}>
                    {d === 'auto' ? "Let the tool decide" : `${d} day${d > 1 ? 's' : ''}`}
                  </Chip>
                ))}
              </div>
            </Field>
          )}
        </>
      )}

      {step === 3 && (
        <>
          <p className="sub">A little honesty here makes your calorie target realistic.</p>
          <Field
            label="In addition to normal meals, how many snacks or sugary drinks (~150 cal each) do you expect on a typical day?"
            hint="Soda, beer, chips, cookies, a sweet coffee — count them honestly. We'll build them into your budget."
          >
            <input type="number" min="0" value={p.dailyExtras} onChange={(e) => set({ dailyExtras: e.target.value })} />
          </Field>
        </>
      )}

      {step === 4 && (
        <>
          <p className="sub">
            A quick safety check. This decides which exercises I include or hold back. Answer honestly — when in doubt, check with a doctor first.
          </p>
          <Field label="Do you have hypermobile / loose joints (joints that bend past normal, or that pop/sublux)?">
            <div className="choices">
              <Chip selected={p.parq.hypermobility} onClick={() => setParq({ hypermobility: true })}>
                Yes
              </Chip>
              <Chip selected={!p.parq.hypermobility} onClick={() => setParq({ hypermobility: false })}>
                No
              </Chip>
            </div>
          </Field>
          {p.parq.hypermobility && (
            <div className="note">
              Got it — I'll favor controlled, mid-range movements and joint-stability work, and hold back high-risk
              exercises like deep dips. Strength is your friend here; over-stretching is not.
            </div>
          )}
          <Field label="Any of these apply? (tap all that are true)">
            <div className="choices">
              <Chip selected={p.parq.jointPain} onClick={() => setParq({ jointPain: !p.parq.jointPain })}>
                Current joint pain
              </Chip>
              <Chip selected={p.parq.heartBP} onClick={() => setParq({ heartBP: !p.parq.heartBP })}>
                Heart / blood-pressure condition
              </Chip>
              <Chip selected={p.parq.dizziness} onClick={() => setParq({ dizziness: !p.parq.dizziness })}>
                Dizziness / balance issues
              </Chip>
              <Chip selected={p.parq.pregnant} onClick={() => setParq({ pregnant: !p.parq.pregnant })}>
                Pregnant
              </Chip>
            </div>
          </Field>
          <Field label="Injuries or anything else I should design around? (optional)">
            <textarea value={p.parq.injuries} onChange={(e) => setParq({ injuries: e.target.value })} placeholder="e.g. tweaky right shoulder, bad knees" />
          </Field>
          {(p.parq.heartBP || p.parq.dizziness || p.parq.pregnant) && (
            <div className="note warn">
              Please clear this plan with a doctor before starting given what you marked. This app is educational and is
              not a substitute for medical advice.
            </div>
          )}
        </>
      )}

      <div className="btn-row">
        {step === 0 ? (
          <button className="btn ghost" onClick={onCancel}>
            Cancel
          </button>
        ) : (
          <button className="btn secondary" onClick={() => setStep(step - 1)}>
            Back
          </button>
        )}
        {step < last ? (
          <button className="btn" disabled={!canNext} onClick={() => setStep(step + 1)}>
            Next
          </button>
        ) : (
          <button className="btn" onClick={finish}>
            Build my plan
          </button>
        )}
      </div>
    </div>
  )
}
