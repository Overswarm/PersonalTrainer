// Nutrition & energy math.
//
// Everything here is deliberately conservative. The guiding rule: the app may
// honor an aggressive *intent*, but it will never prescribe an unsafe deficit.
// "ASAP, even if it requires suffering" is capped to the fastest *safe* rate.

const KCAL_PER_LB_FAT = 3500
const LB_PER_KG = 2.2046226218
const CM_PER_IN = 2.54

// Hard daily-calorie floors. Eating below these is where crash-diet harm lives.
export const CALORIE_FLOOR = { male: 1500, female: 1200 }

// Lifestyle activity multipliers. We deliberately exclude the structured
// program workouts here — those are surfaced separately so we never
// double-count their calorie burn.
const ACTIVITY = {
  sedentary: 1.2, // desk job, little walking
  light: 1.375, // light daily movement
  moderate: 1.55, // on your feet a lot
  active: 1.725, // physically demanding day
}

export function lbToKg(lb) {
  return lb / LB_PER_KG
}
export function inToCm(inches) {
  return inches * CM_PER_IN
}

// Mifflin–St Jeor — the most accurate common BMR estimator.
export function bmr({ sex, weightLb, heightIn, age }) {
  const kg = lbToKg(weightLb)
  const cm = inToCm(heightIn)
  const base = 10 * kg + 6.25 * cm - 5 * age
  return Math.round(sex === 'male' ? base + 5 : base - 161)
}

export function maintenanceCalories(profile) {
  const mult = ACTIVITY[profile.activityLevel] || ACTIVITY.light
  // Each ~150-cal snack/drink the user expects daily is part of their real
  // intake, but it does not change how many calories they *burn*. Maintenance
  // is purely burn; the extras are accounted for in the meal budget instead.
  return Math.round(bmr(profile) * mult)
}

export function bmi(profile) {
  const kg = lbToKg(profile.weightLb)
  const m = inToCm(profile.heightIn) / 100
  return +(kg / (m * m)).toFixed(1)
}

// Healthy weight range from BMI 18.5–24.9. Returned in lb.
export function healthyWeightRange(profile) {
  const m = inToCm(profile.heightIn) / 100
  const lo = 18.5 * m * m * LB_PER_KG
  const hi = 24.9 * m * m * LB_PER_KG
  return { lowLb: Math.round(lo), highLb: Math.round(hi) }
}

// Protein target for muscle retention (in a deficit) or growth. ~0.8 g per lb
// of bodyweight is a well-supported, safe target. We base it on the lower of
// current/goal weight so very-high-weight users aren't over-prescribed.
export function proteinTargetGrams(profile) {
  const ref = Math.min(profile.weightLb, profile.goalWeightLb || profile.weightLb)
  return Math.round(0.8 * ref)
}

// Maps the user's chosen pace to a *target* weekly rate of change (lb/week),
// then clamps it to what is safe given their current weight and the calorie
// floor. Returns the actual achievable plan plus an honesty note.
export function deficitPlan(profile) {
  const maintenance = maintenanceCalories(profile)
  const floor = CALORIE_FLOOR[profile.sex] || CALORIE_FLOOR.female
  const current = profile.weightLb
  const goal = profile.goalWeightLb || current
  const losing = goal < current
  const gaining = goal > current

  // Maintenance-only case.
  if (!losing && !gaining) {
    return {
      mode: 'maintain',
      maintenance,
      targetIntake: maintenance,
      weeklyRateLb: 0,
      note: 'Your goal weight matches your current weight — this plan holds you steady.',
    }
  }

  if (gaining) {
    // Lean muscle gain: a modest surplus avoids unnecessary fat gain.
    const surplus = 250
    return {
      mode: 'gain',
      maintenance,
      targetIntake: maintenance + surplus,
      weeklyRateLb: +((surplus * 7) / KCAL_PER_LB_FAT).toFixed(2),
      note: 'A small surplus supports muscle growth while minimizing fat gain. Hitting your protein target is what turns these calories into muscle.',
    }
  }

  // --- Weight loss ---------------------------------------------------------
  // The fastest *safe* rate is the lesser of 1% of bodyweight per week and the
  // rate the calorie floor allows.
  const maxRateByBodyweight = current * 0.01
  const maxDailyDeficitByFloor = Math.max(0, maintenance - floor)
  const maxRateByFloor = (maxDailyDeficitByFloor * 7) / KCAL_PER_LB_FAT
  const maxSafeRate = Math.min(maxRateByBodyweight, maxRateByFloor)

  // Desired rate by chosen pace.
  let desiredRate
  switch (profile.pace) {
    case 'asap':
      desiredRate = maxSafeRate // honor intent, but already the safe max
      break
    case 'steady':
      desiredRate = Math.min(maxSafeRate, current * 0.0075)
      break
    case 'relaxed':
      desiredRate = Math.min(maxSafeRate, current * 0.004)
      break
    case 'months3': {
      const needed = (current - goal) / 13 // ~13 weeks
      desiredRate = Math.min(maxSafeRate, Math.max(needed, current * 0.004))
      break
    }
    default:
      desiredRate = Math.min(maxSafeRate, current * 0.0075)
  }

  const dailyDeficit = Math.round((desiredRate * KCAL_PER_LB_FAT) / 7)
  const targetIntake = Math.max(floor, maintenance - dailyDeficit)
  const actualDeficit = maintenance - targetIntake
  const actualWeeklyRate = +((actualDeficit * 7) / KCAL_PER_LB_FAT).toFixed(2)
  const weeksToGoal = actualWeeklyRate > 0 ? Math.ceil((current - goal) / actualWeeklyRate) : null

  let note
  if (profile.pace === 'asap') {
    note =
      'You asked for the fastest possible results. This is the fastest *safe* pace — faster than this mostly burns muscle and willpower, not extra fat. Pushing harder backfires.'
  } else if (desiredRate > maxSafeRate - 1e-6 && profile.pace === 'months3') {
    note =
      'Your 3-month target would require an unsafe deficit, so this plan uses the fastest safe rate instead. Your realistic date is shown below.'
  } else {
    note = 'A sustainable deficit that protects your muscle and energy levels.'
  }

  return {
    mode: 'lose',
    maintenance,
    targetIntake,
    dailyDeficit: actualDeficit,
    weeklyRateLb: actualWeeklyRate,
    weeksToGoal,
    floorApplied: targetIntake === floor,
    note,
  }
}

// MET-based calorie burn for a block of activity. Rough by nature — labeled as
// such in the UI. kcal = MET * 3.5 * kg / 200 per minute.
export function metBurn({ met, minutes, weightLb }) {
  const kg = lbToKg(weightLb)
  return Math.round(((met * 3.5 * kg) / 200) * minutes)
}

export function projectedGoalDate(weeklyRateLb, current, goal) {
  if (!weeklyRateLb || weeklyRateLb <= 0) return null
  const weeks = Math.ceil(Math.abs(current - goal) / weeklyRateLb)
  const d = new Date()
  d.setDate(d.getDate() + weeks * 7)
  return d
}
