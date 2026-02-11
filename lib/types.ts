export type WorkoutType =
  | "cardio"
  | "musculation"
  | "yoga"
  | "hiit"
  | "natation"
  | "course"
  | "velo"
  | "autre";

export interface Workout {
  id: string;
  type: WorkoutType;
  duration: number; // minutes
  calories: number;
  notes: string;
  date: string; // ISO date string YYYY-MM-DD
  createdAt: string; // ISO datetime
}

export type MealType = "petit-dejeuner" | "dejeuner" | "diner" | "snack";

export interface Meal {
  id: string;
  name: string;
  mealType: MealType;
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
  date: string; // ISO date string YYYY-MM-DD
  createdAt: string;
}

export interface CheckIn {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  weight: number; // kg
  mood: number; // 1-5
  energy: number; // 1-5
  sleep: number; // hours
  notes: string;
  createdAt: string;
}

export interface UserSettings {
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  userName: string;
  weightGoal: number;
  height: number; // cm
  birthYear: number;
  gender: "homme" | "femme" | "autre" | "";
}

export interface FitnessData {
  workouts: Workout[];
  meals: Meal[];
  checkIns: CheckIn[];
  settings: UserSettings;
}

export const DEFAULT_SETTINGS: UserSettings = {
  calorieGoal: 2000,
  proteinGoal: 150,
  carbsGoal: 250,
  fatGoal: 65,
  userName: "",
  weightGoal: 0,
  height: 0,
  birthYear: 0,
  gender: "",
};

export const WORKOUT_LABELS: Record<WorkoutType, string> = {
  cardio: "Cardio",
  musculation: "Musculation",
  yoga: "Yoga",
  hiit: "HIIT",
  natation: "Natation",
  course: "Course",
  velo: "Vélo",
  autre: "Autre",
};

export const WORKOUT_ICONS: Record<WorkoutType, string> = {
  cardio: "❤️",
  musculation: "💪",
  yoga: "🧘",
  hiit: "⚡",
  natation: "🏊",
  course: "🏃",
  velo: "🚴",
  autre: "🏋️",
};

export const MEAL_LABELS: Record<MealType, string> = {
  "petit-dejeuner": "Petit-déjeuner",
  dejeuner: "Déjeuner",
  diner: "Dîner",
  snack: "Snack",
};

export const MOOD_EMOJIS = ["😢", "😕", "😐", "🙂", "😄"];
export const ENERGY_LABELS = ["Très faible", "Faible", "Moyen", "Bon", "Excellent"];

// Calorie estimates per minute for each workout type
export const CALORIE_ESTIMATES: Record<WorkoutType, number> = {
  cardio: 8,
  musculation: 6,
  yoga: 3,
  hiit: 12,
  natation: 10,
  course: 11,
  velo: 9,
  autre: 5,
};
