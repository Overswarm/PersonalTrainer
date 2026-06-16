// Meal library — examples only.
//
// The emphasis is on calorie *and protein* counts, not prescribing recipes.
// Users are expected to build their own meals; these exist so they can eyeball
// where a meal lands. The list intentionally mixes "clean" meals with the
// everyday, real-world food people actually eat. Numbers are approximate.

export const MEAL_TAGS = ['breakfast', 'lunch', 'dinner', 'snack', 'high-protein', 'quick', 'vegetarian']

export const MEALS = [
  // ---- Breakfast ----------------------------------------------------------
  { name: 'Scrambled eggs (2) + toast', calories: 300, protein: 16, tags: ['breakfast', 'quick'] },
  { name: 'Greek yogurt with berries & granola', calories: 280, protein: 18, tags: ['breakfast', 'high-protein', 'vegetarian'] },
  { name: 'Oatmeal with peanut butter & banana', calories: 380, protein: 12, tags: ['breakfast', 'vegetarian'] },
  { name: 'Bowl of cereal with 2% milk', calories: 250, protein: 9, tags: ['breakfast', 'quick', 'vegetarian'] },
  { name: 'Two egg & cheese breakfast sandwich', calories: 420, protein: 22, tags: ['breakfast', 'high-protein'] },

  // ---- Lunch --------------------------------------------------------------
  { name: 'Open-faced ham sandwich on one slice of bread', calories: 230, protein: 16, tags: ['lunch', 'quick'] },
  { name: 'Turkey & cheese sandwich with chips', calories: 520, protein: 24, tags: ['lunch'] },
  { name: 'Chicken Caesar salad', calories: 430, protein: 32, tags: ['lunch', 'high-protein'] },
  { name: 'Peanut butter & jelly sandwich', calories: 380, protein: 12, tags: ['lunch', 'quick', 'vegetarian'] },
  { name: 'Canned soup & a roll', calories: 320, protein: 11, tags: ['lunch', 'quick'] },
  { name: 'Leftover spaghetti with meat sauce', calories: 480, protein: 20, tags: ['lunch', 'dinner'] },

  // ---- Dinner -------------------------------------------------------------
  { name: 'Chicken breast with brown rice & broccoli', calories: 480, protein: 42, tags: ['dinner', 'high-protein'] },
  { name: 'Tuna Helper and peas', calories: 540, protein: 26, tags: ['dinner'] },
  { name: 'Frozen pepperoni pizza (½ of a 12")', calories: 640, protein: 26, tags: ['dinner', 'quick'] },
  { name: 'Baked salmon, potato & green beans', calories: 520, protein: 38, tags: ['dinner', 'high-protein'] },
  { name: 'Beef tacos (2) with cheese & salsa', calories: 560, protein: 28, tags: ['dinner'] },
  { name: 'Stir-fry: chicken, mixed veg & rice', calories: 500, protein: 35, tags: ['dinner', 'high-protein'] },
  { name: 'Boxed mac & cheese with hot dogs', calories: 680, protein: 22, tags: ['dinner', 'quick'] },
  { name: 'Cheese quesadilla with beans', calories: 470, protein: 19, tags: ['dinner', 'quick', 'vegetarian'] },
  { name: 'Rotisserie chicken (¼) with a side salad', calories: 400, protein: 38, tags: ['dinner', 'high-protein', 'quick'] },
  { name: 'Veggie pasta with marinara', calories: 450, protein: 14, tags: ['dinner', 'vegetarian'] },

  // ---- Snacks / drinks ----------------------------------------------------
  { name: 'Apple with peanut butter', calories: 200, protein: 7, tags: ['snack', 'quick', 'vegetarian'] },
  { name: 'String cheese & a handful of almonds', calories: 180, protein: 11, tags: ['snack', 'high-protein', 'quick', 'vegetarian'] },
  { name: 'Protein shake (water)', calories: 130, protein: 25, tags: ['snack', 'high-protein', 'quick'] },
  { name: 'Can of regular soda', calories: 150, protein: 0, tags: ['snack', 'drink'] },
  { name: 'Beer (12 oz)', calories: 155, protein: 1, tags: ['snack', 'drink'] },
  { name: 'Small bag of chips', calories: 150, protein: 2, tags: ['snack'] },
  { name: 'Two chocolate-chip cookies', calories: 220, protein: 2, tags: ['snack', 'vegetarian'] },
  { name: 'Banana', calories: 105, protein: 1, tags: ['snack', 'quick', 'vegetarian'] },
  { name: 'Cottage cheese (1 cup)', calories: 180, protein: 24, tags: ['snack', 'high-protein', 'vegetarian'] },
  { name: 'Beef jerky (1 oz)', calories: 120, protein: 13, tags: ['snack', 'high-protein', 'quick'] },
]
