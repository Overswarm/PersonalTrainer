// Plan generator.
//
// Turns a profile into (a) a weekly workout schedule that respects equipment,
// goals, training frequency, and joint safety, and (b) a daily calorie/protein
// budget broken into meal sizes.

import { availableExercises, EXERCISE_BY_ID } from '../data/exercises.js'
import { deficitPlan, metBurn, proteinTargetGrams } from './calc.js'

// Rep prescription by goal. Functional strength favors lower reps / higher
// effort; "look good" (hypertrophy) favors moderate reps. Both → a blend.
function repScheme(goals = []) {
  const strength = goals.includes('functional_strength')
  const aesthetic = goals.includes('look_good')
  if (strength && !aesthetic) return { sets: 3, reps: '6–8', tempo: 'controlled, 2s down' }
  if (aesthetic && !strength) return { sets: 3, reps: '10–12', tempo: 'controlled, 3s down' }
  return { sets: 3, reps: '8–10', tempo: 'controlled, 2–3s down' }
}

// How many training days, derived from the user's preference. 'auto' picks a
// sensible default by goal.
function resolveDays(profile) {
  if (profile.daysPerWeek === 'auto' || profile.daysPerWeek == null) {
    return 3
  }
  return Math.max(1, Math.min(6, Number(profile.daysPerWeek)))
}

// Pick exercises for a session from a pool, one per requested movement bucket,
// skipping anything already chosen this week where possible.
function pickForGroups(pool, groups, usedIds) {
  const chosen = []
  for (const g of groups) {
    const fresh = pool.find((e) => e.groups.includes(g) && !usedIds.has(e.id) && !chosen.includes(e))
    const any = pool.find((e) => e.groups.includes(g) && !chosen.includes(e))
    const pick = fresh || any
    if (pick) {
      chosen.push(pick)
      usedIds.add(pick.id)
    }
  }
  return chosen
}

const WARMUP = '5 min easy movement: marching, arm circles, hip circles, a few bodyweight squats.'
const COOLDOWN = 'Gentle walking until your breathing settles, plus light, pain-free stretching (hold, never bounce).'

export function generateWorkoutPlan(profile) {
  const pool = availableExercises(profile)
  const hyper = profile?.parq?.hypermobility
  const style = profile.trainingStyle || 'full'
  const strengthEnabled = style !== 'none'
  const scheme = repScheme(profile.goals)
  const days = strengthEnabled ? resolveDays(profile) : 0
  const focus = profile.focusAreas?.length ? profile.focusAreas : ['legs', 'glutes', 'chest', 'back', 'core', 'arms']
  const wantsCardio = focus.includes('cardio') || true // cardio supports any goal

  // Cardio exercise honoring the walk/run preference, falling back to safe.
  const cardioId =
    profile.cardioPref === 'running' && !profile.excludedExercises?.includes('running') ? 'running' : 'walking'
  const cardioEx = EXERCISE_BY_ID[cardioId] && pool.includes(EXERCISE_BY_ID[cardioId]) ? EXERCISE_BY_ID[cardioId] : EXERCISE_BY_ID['walking']

  // Movement buckets to cover across the week.
  const fullBody = ['legs', 'glutes', 'chest', 'back', 'core', 'arms', 'shoulders'].filter(
    (g) => focus.includes(g) || focus.length === 0,
  )
  const lower = ['legs', 'glutes', 'core']
  const upperPush = ['chest', 'shoulders']
  const upperPull = ['back', 'arms']

  const sessions = []
  const usedIds = new Set()

  function buildSession(label, groups) {
    let exercises = pickForGroups(pool, groups, usedIds)
    // Hypermobile profiles always get dedicated joint-stability work.
    if (hyper) {
      for (const stabId of ['dead-bug', 'bird-dog']) {
        const stab = EXERCISE_BY_ID[stabId]
        if (stab && pool.includes(stab) && !exercises.includes(stab)) exercises.push(stab)
      }
    }
    const items = exercises.map((e) => ({
      id: e.id,
      sets: e.isHold ? 3 : scheme.sets,
      prescription: e.isHold ? '20–40s hold' : `${scheme.reps} reps`,
      tempo: scheme.tempo,
      estBurn: metBurn({ met: e.met, minutes: 6, weightLb: profile.weightLb }),
    }))
    return { label, type: 'strength', warmup: WARMUP, cooldown: COOLDOWN, items }
  }

  if (days <= 3) {
    for (let i = 0; i < days; i++) sessions.push(buildSession(`Full Body ${days > 1 ? i + 1 : ''}`.trim(), fullBody))
  } else {
    // 4+ days → upper/lower split.
    const rotation = [
      ['Lower Body', lower],
      ['Upper Body (Push)', upperPush],
      ['Lower Body', lower],
      ['Upper Body (Pull)', upperPull],
      ['Full Body', fullBody],
      ['Lower Body', lower],
    ]
    for (let i = 0; i < days; i++) {
      const [label, groups] = rotation[i % rotation.length]
      usedIds.clear() // allow reuse across split days
      sessions.push(buildSession(label, groups))
    }
  }

  // Cardio: duration scales gently with pace; kept low-impact-friendly.
  const cardioMinutes = profile.pace === 'asap' ? 30 : profile.pace === 'relaxed' ? 20 : 25
  const cardioSessions = Math.min(days >= 4 ? 3 : 2, 4)
  const cardio = {
    exerciseId: cardioEx.id,
    minutesPerSession: cardioMinutes,
    sessionsPerWeek: cardioSessions,
    estBurnPerSession: metBurn({ met: cardioEx.met, minutes: cardioMinutes, weightLb: profile.weightLb }),
  }

  // Weekly burn estimate (strength + cardio), clearly rough.
  const strengthBurn = sessions.reduce((sum, s) => sum + s.items.reduce((a, it) => a + it.estBurn, 0), 0)
  const weeklyBurn = strengthBurn + cardio.estBurnPerSession * cardio.sessionsPerWeek

  return {
    trainingStyle: style,
    strengthEnabled,
    daysPerWeek: days,
    scheme,
    sessions,
    cardio,
    wantsCardio,
    weeklyBurnEstimate: weeklyBurn,
    restDayNote:
      'Rest or light-walk on non-lifting days. Recovery is when you actually get stronger — especially with loose joints, do not skip it.',
    progressionNote:
      'Progressive overload with fixed dumbbells: add reps until you reach the top of the range on every set, then add a set, then slow the tempo, then move to the next dumbbell or a harder variation. Take an easy "deload" week (half the sets) roughly every 6–8 weeks.',
  }
}

// Splits the daily calorie target into meal-sized budgets. The snacks/drinks
// the user said they expect are shown honestly as part of the day, so the plan
// reflects reality rather than an idealized version they won't follow.
export function generateNutritionPlan(profile) {
  const def = deficitPlan(profile)
  const protein = proteinTargetGrams(profile)
  const target = def.targetIntake

  const extrasCount = Number(profile.dailyExtras) || 0
  const extrasCalories = extrasCount * 150
  const mealsBudget = Math.max(0, target - extrasCalories)

  const meals = [
    { name: 'Breakfast', calories: Math.round(mealsBudget * 0.28) },
    { name: 'Lunch', calories: Math.round(mealsBudget * 0.32) },
    { name: 'Dinner', calories: Math.round(mealsBudget * 0.4) },
  ]

  return {
    ...def,
    proteinGrams: protein,
    extrasCount,
    extrasCalories,
    mealsBudget,
    meals,
    extrasNote:
      extrasCount > 0
        ? `You expect about ${extrasCount} snack(s)/drink(s) (~${extrasCalories} cal) daily. They're built into your budget above — the fastest lever you have is swapping a sugary drink for water or a protein-rich snack.`
        : 'You reported no regular snacks/sugary drinks — that makes hitting your target much easier.',
  }
}
