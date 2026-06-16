// Exercise library.
//
// Every exercise is tagged so the plan generator can respect the user's
// equipment, goals, and — critically for this household — joint safety.
//
//   equipment: 'bodyweight' | 'dumbbell' | 'tower'
//   difficulty: 1 (beginner) .. 3 (advanced)
//   hypermobile: 'safe' | 'caution' | 'avoid'
//       caution exercises are kept but come with a form note and a regression;
//       avoid exercises are withheld from hypermobile profiles entirely.
//   met: rough MET value for calorie-burn estimates.
//
// Assumed equipment: dumbbells at 2/3/5/10/15/20/25 lb and a pull-up/dip/
// push-up tower. Everything else is bodyweight.

export const MUSCLE_GROUPS = [
  { id: 'chest', label: 'Chest' },
  { id: 'back', label: 'Back' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'arms', label: 'Arms' },
  { id: 'core', label: 'Core' },
  { id: 'glutes', label: 'Glutes / Butt' },
  { id: 'legs', label: 'Legs' },
  { id: 'cardio', label: 'Cardio' },
]

export const EXERCISES = [
  // ---- Lower body ---------------------------------------------------------
  {
    id: 'bodyweight-squat',
    name: 'Bodyweight Squat',
    groups: ['legs', 'glutes'],
    equipment: 'bodyweight',
    difficulty: 1,
    hypermobile: 'caution',
    hypermobileNote:
      'Stop just short of fully locking the knees at the top, and keep depth to where you can control it — do not bottom out into the joint.',
    met: 5,
    cues: 'Sit back as if to a chair, knees track over toes, chest tall, drive through mid-foot.',
    regression: 'Box squat to a chair, standing fully between reps.',
  },
  {
    id: 'goblet-squat',
    name: 'Goblet Squat (Dumbbell)',
    groups: ['legs', 'glutes'],
    equipment: 'dumbbell',
    difficulty: 2,
    hypermobile: 'caution',
    hypermobileNote: 'The front-loaded weight actually helps you stay controlled — keep tempo slow, no bouncing.',
    met: 5,
    cues: 'Hold one dumbbell at your chest, squat to a controlled depth, brace your core.',
    regression: 'Lighter dumbbell or bodyweight box squat.',
  },
  {
    id: 'glute-bridge',
    name: 'Glute Bridge',
    groups: ['glutes', 'core'],
    equipment: 'bodyweight',
    difficulty: 1,
    hypermobile: 'safe',
    met: 3.5,
    cues: 'Lie on back, drive hips up by squeezing glutes, pause at top, lower slowly. Do not over-arch the lower back.',
    progression: 'Single-leg, or rest a dumbbell on the hips.',
  },
  {
    id: 'reverse-lunge',
    name: 'Reverse Lunge',
    groups: ['legs', 'glutes'],
    equipment: 'bodyweight',
    difficulty: 2,
    hypermobile: 'caution',
    hypermobileNote: 'Step backward (not forward) for more stability, and keep the front knee bent — never let it lock.',
    met: 4.5,
    cues: 'Step back, lower the back knee toward the floor, push through the front heel to stand.',
    regression: 'Hold a wall or chair for balance; reduce range.',
  },
  {
    id: 'romanian-deadlift',
    name: 'Dumbbell Romanian Deadlift',
    groups: ['legs', 'glutes', 'back'],
    equipment: 'dumbbell',
    difficulty: 2,
    hypermobile: 'caution',
    hypermobileNote:
      'Keep a soft bend in the knees and stop the hinge when you feel the hamstrings — do not chase the floor or round/hyperextend the spine.',
    met: 4,
    cues: 'Hinge at the hips with a flat back, dumbbells slide down the thighs, squeeze glutes to stand.',
    regression: 'Lighter weight, smaller range of motion.',
  },
  {
    id: 'calf-raise',
    name: 'Standing Calf Raise',
    groups: ['legs'],
    equipment: 'bodyweight',
    difficulty: 1,
    hypermobile: 'safe',
    met: 3,
    cues: 'Rise onto the balls of the feet, pause, lower under control.',
    progression: 'Hold dumbbells, or one leg at a time.',
  },
  {
    id: 'wall-sit',
    name: 'Wall Sit',
    groups: ['legs', 'glutes'],
    equipment: 'bodyweight',
    difficulty: 1,
    hypermobile: 'safe',
    met: 4,
    cues: 'Back flat on a wall, slide down to ~90° knees, hold. Great low-impact strength builder.',
    isHold: true,
  },

  // ---- Chest / push -------------------------------------------------------
  {
    id: 'incline-pushup',
    name: 'Incline Push-up (hands on tower)',
    groups: ['chest', 'shoulders', 'arms'],
    equipment: 'tower',
    difficulty: 1,
    hypermobile: 'safe',
    met: 3.8,
    cues: 'Hands on a raised tower bar, body in a straight line, lower chest to the bar, press up without snapping the elbows straight.',
    progression: 'Lower the hand height toward the floor as you get stronger.',
  },
  {
    id: 'pushup',
    name: 'Push-up',
    groups: ['chest', 'shoulders', 'arms', 'core'],
    equipment: 'tower',
    difficulty: 2,
    hypermobile: 'caution',
    hypermobileNote: 'Do NOT lock or hyperextend the elbows at the top — stop a hair short. Keep shoulder blades set.',
    met: 4,
    cues: 'Straight line head to heels, elbows ~45°, lower under control.',
    regression: 'Incline push-up on the tower, or from the knees.',
  },
  {
    id: 'db-floor-press',
    name: 'Dumbbell Floor Press',
    groups: ['chest', 'arms'],
    equipment: 'dumbbell',
    difficulty: 1,
    hypermobile: 'safe',
    met: 3.5,
    cues: 'Lie on the floor, press dumbbells up; the floor limits how far the elbows drop, protecting the shoulders.',
    progression: 'Heavier dumbbells, slower lowering.',
  },
  {
    id: 'dip',
    name: 'Tower Dip',
    groups: ['chest', 'arms', 'shoulders'],
    equipment: 'tower',
    difficulty: 3,
    hypermobile: 'avoid',
    hypermobileNote:
      'Full dips put the shoulder into deep, loaded extension — high risk for hypermobile shoulders. Use floor press or incline push-ups instead.',
    met: 5,
    cues: 'Lower only to a comfortable depth, never below 90° at the elbow.',
    regression: 'Bench/assisted dip with feet on the floor; band assistance.',
  },

  // ---- Back / pull --------------------------------------------------------
  {
    id: 'db-row',
    name: 'Dumbbell Bent-over Row',
    groups: ['back', 'arms'],
    equipment: 'dumbbell',
    difficulty: 2,
    hypermobile: 'safe',
    met: 4,
    cues: 'Hinge with a flat back, pull the dumbbells to the ribs, squeeze the shoulder blades, lower slowly.',
    progression: 'Heavier dumbbells; single-arm with a hand braced on a chair.',
  },
  {
    id: 'inverted-row',
    name: 'Inverted Row (under tower bar)',
    groups: ['back', 'arms'],
    equipment: 'tower',
    difficulty: 2,
    hypermobile: 'safe',
    met: 4,
    cues: 'Lie under a low bar, body straight, pull chest to the bar, control the descent. Angle adjusts difficulty.',
    regression: 'Walk the feet in / raise the bar to make it easier.',
  },
  {
    id: 'assisted-pullup',
    name: 'Assisted / Negative Pull-up (tower)',
    groups: ['back', 'arms'],
    equipment: 'tower',
    difficulty: 3,
    hypermobile: 'caution',
    hypermobileNote:
      'Avoid hanging with fully straight, relaxed arms — keep a slight bend and engaged shoulders to protect loose joints. Negatives (slow lowering) are ideal.',
    met: 5,
    cues: 'Jump or step to the top, then lower as slowly as possible. Build to full pull-ups over time.',
    regression: 'Inverted rows until strong enough to start negatives.',
  },
  {
    id: 'db-pullover',
    name: 'Dumbbell Pullover',
    groups: ['back', 'chest'],
    equipment: 'dumbbell',
    difficulty: 2,
    hypermobile: 'caution',
    hypermobileNote: 'Limit how far back the arms travel — stop before the shoulder feels stretched or unstable.',
    met: 3.5,
    cues: 'Lie on the floor, hold one dumbbell over the chest, lower it back over the head a short way, return.',
  },

  // ---- Shoulders / arms ---------------------------------------------------
  {
    id: 'db-shoulder-press',
    name: 'Dumbbell Shoulder Press',
    groups: ['shoulders', 'arms'],
    equipment: 'dumbbell',
    difficulty: 2,
    hypermobile: 'caution',
    hypermobileNote: 'Press to just short of lockout; keep the ribs down so you do not arch and hyperextend.',
    met: 3.5,
    cues: 'Seated or standing, press dumbbells overhead, lower to ear height.',
    regression: 'Lighter weight; seated with back support.',
  },
  {
    id: 'lateral-raise',
    name: 'Dumbbell Lateral Raise',
    groups: ['shoulders'],
    equipment: 'dumbbell',
    difficulty: 1,
    hypermobile: 'safe',
    met: 3,
    cues: 'Raise the dumbbells out to the sides to shoulder height with a slight elbow bend, lower slowly.',
  },
  {
    id: 'db-curl',
    name: 'Dumbbell Biceps Curl',
    groups: ['arms'],
    equipment: 'dumbbell',
    difficulty: 1,
    hypermobile: 'caution',
    hypermobileNote: 'Do not let the elbows snap into hyperextension at the bottom — keep a slight bend.',
    met: 3,
    cues: 'Curl the dumbbells up, squeeze, lower under control. Keep the elbows tucked.',
  },
  {
    id: 'overhead-triceps',
    name: 'Dumbbell Overhead Triceps Extension',
    groups: ['arms'],
    equipment: 'dumbbell',
    difficulty: 1,
    hypermobile: 'caution',
    hypermobileNote: 'Keep the movement controlled and stop before the elbows lock.',
    met: 3,
    cues: 'Hold one dumbbell overhead with both hands, lower behind the head, extend back up.',
  },

  // ---- Core ---------------------------------------------------------------
  {
    id: 'plank',
    name: 'Plank',
    groups: ['core'],
    equipment: 'bodyweight',
    difficulty: 1,
    hypermobile: 'safe',
    met: 3.5,
    cues: 'Forearms down, straight line head to heels, brace the abs. Stop the set when the hips sag.',
    isHold: true,
    progression: 'Longer holds; add a small reach.',
  },
  {
    id: 'dead-bug',
    name: 'Dead Bug',
    groups: ['core'],
    equipment: 'bodyweight',
    difficulty: 1,
    hypermobile: 'safe',
    met: 3,
    cues: 'On your back, lower opposite arm and leg slowly while pressing the low back into the floor. Excellent for joint stability.',
  },
  {
    id: 'bird-dog',
    name: 'Bird Dog',
    groups: ['core', 'back', 'glutes'],
    equipment: 'bodyweight',
    difficulty: 1,
    hypermobile: 'safe',
    met: 3,
    cues: 'On all fours, extend opposite arm and leg, hold briefly, return slowly. Builds the stability hypermobile bodies need.',
  },

  // ---- Cardio -------------------------------------------------------------
  {
    id: 'walking',
    name: 'Brisk Walk',
    groups: ['cardio'],
    equipment: 'bodyweight',
    difficulty: 1,
    hypermobile: 'safe',
    met: 4.3,
    cues: 'Brisk, conversational-but-slightly-breathless pace. Low-impact and joint-friendly.',
    isCardio: true,
  },
  {
    id: 'running',
    name: 'Jog / Run',
    groups: ['cardio'],
    equipment: 'bodyweight',
    difficulty: 2,
    hypermobile: 'caution',
    hypermobileNote: 'Higher joint impact — build up gradually, use supportive shoes, and walk-run intervals to start.',
    met: 8,
    cues: 'Steady, sustainable pace. Warm up first.',
    isCardio: true,
  },
  {
    id: 'march-in-place',
    name: 'Marching / Step Cardio',
    groups: ['cardio'],
    equipment: 'bodyweight',
    difficulty: 1,
    hypermobile: 'safe',
    met: 3.8,
    cues: 'Low-impact indoor cardio — march, step side to side, pump the arms.',
    isCardio: true,
  },
]

export const EXERCISE_BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]))

// Returns exercises a given profile may safely perform, honoring equipment,
// the chosen training style, and hypermobility status.
//   trainingStyle: 'full' (dumbbells + bodyweight + tower)
//                | 'calisthenics' (no dumbbells)
//                | 'none' (no strength training at all)
export function availableExercises(profile) {
  const hyper = profile?.parq?.hypermobility
  const style = profile?.trainingStyle || 'full'
  return EXERCISES.filter((e) => {
    if (profile?.excludedExercises?.includes(e.id)) return false
    if (hyper && e.hypermobile === 'avoid') return false
    if (style === 'calisthenics' && e.equipment === 'dumbbell') return false
    return true
  })
}
