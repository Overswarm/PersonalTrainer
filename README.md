# PersonalTrainer

A **private, local-first personal trainer** for weight loss, muscle growth, and
general health. It runs entirely in your browser — your data never leaves your
device. Built for a two-person household where one user is a low-strength
beginner and the other is hypermobile, so **joint safety is a first-class
feature**, not an afterthought.

## What it does

- **Multiple profiles** (e.g. you and your spouse) with completely separate data.
- **Guided setup**: stats, goals ("look good" vs. functional strength), focus
  areas, cardio preference (walk/run), training frequency (or "let the tool
  decide"), goal weight + pace, daily snacks/drinks, and a PAR-Q-style safety
  screen.
- **A real math engine**: BMR (Mifflin–St Jeor) → TDEE → a calorie and protein
  target, healthy-weight (BMI) range, and a calorie-burn estimate for workouts.
- **Safe-pace guardrail**: the "ASAP, even if it requires suffering" option is
  honored only up to the fastest *safe* rate (≤1%/week, never below a calorie
  floor). The app explains why pushing harder backfires.
- **Hypermobility-aware programming**: every exercise is tagged
  `safe` / `caution` / `avoid`. "Avoid" moves (e.g. deep tower dips) are
  withheld from hypermobile profiles, "caution" moves carry joint-specific form
  notes, and stability work (dead bug, bird dog) is added automatically.
- **Equipment-aware routines** for dumbbells (2–25 lb) and a pull-up/dip/push-up
  tower, with warm-ups, cool-downs, rest days, and a progressive-overload scheme
  that works with *fixed* weights (reps → sets → tempo → harder variation).
- **Choose your training style**: full (dumbbells + bodyweight), calisthenics
  only (no dumbbells), or none (cardio + nutrition only).
- **Dead-simple updating**: the only thing you ever enter is your weight. Step
  on the scale, type the number, save — the whole plan (calories, pace, goal
  date) recalculates instantly. A weight-trend chart appears once you have a few
  weigh-ins.
- **Libraries**: a filterable exercise library and a meal-example library
  emphasizing calories + protein — from "chicken & brown rice" to "frozen
  pepperoni pizza" and "Tuna Helper and peas."
- **Backup/restore** to a JSON file, because browser storage can be wiped.

## Running it (easiest)

On Windows, just **double-click `RUN.bat`**. The first run installs what it
needs (you'll need [Node.js](https://nodejs.org) installed once), then it builds
the app and opens it in your browser. Leave the black window open while you use
it; close it when you're done.

## Running it (manual / other platforms)

```bash
npm install
npm run dev      # open the printed localhost URL in Chrome
```

To produce a static build and serve it:

```bash
npm run build    # outputs to dist/
npm run preview
```

## Tech

Vite + React, IndexedDB for storage, Recharts for the progress chart. No
backend, no network calls, no accounts.

## Disclaimer

PersonalTrainer is an educational tool, not medical advice. Calorie and
calorie-burn numbers are estimates. Consult a qualified professional before
starting any new program, especially with a pre-existing health condition.
