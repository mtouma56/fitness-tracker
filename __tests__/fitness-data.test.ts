import { describe, it, expect } from "vitest";
import {
  DEFAULT_SETTINGS,
  WORKOUT_LABELS,
  WORKOUT_ICONS,
  MEAL_LABELS,
  CALORIE_ESTIMATES,
  MOOD_EMOJIS,
  ENERGY_LABELS,
} from "../lib/types";
import type {
  Workout,
  Meal,
  CheckIn,
  UserSettings,
  FitnessData,
  WorkoutType,
  MealType,
} from "../lib/types";

describe("Types and Constants", () => {
  it("should have default settings with valid calorie goal", () => {
    expect(DEFAULT_SETTINGS.calorieGoal).toBe(2000);
    expect(DEFAULT_SETTINGS.proteinGoal).toBe(150);
    expect(DEFAULT_SETTINGS.carbsGoal).toBe(250);
    expect(DEFAULT_SETTINGS.fatGoal).toBe(65);
    expect(DEFAULT_SETTINGS.userName).toBe("");
    expect(DEFAULT_SETTINGS.weightGoal).toBe(0);
    expect(DEFAULT_SETTINGS.height).toBe(0);
    expect(DEFAULT_SETTINGS.birthYear).toBe(0);
    expect(DEFAULT_SETTINGS.gender).toBe("");
  });

  it("should have labels for all workout types", () => {
    const workoutTypes: WorkoutType[] = [
      "cardio", "musculation", "yoga", "hiit", "natation", "course", "velo", "autre",
    ];
    workoutTypes.forEach((type) => {
      expect(WORKOUT_LABELS[type]).toBeDefined();
      expect(WORKOUT_LABELS[type].length).toBeGreaterThan(0);
    });
  });

  it("should have icons for all workout types", () => {
    const workoutTypes: WorkoutType[] = [
      "cardio", "musculation", "yoga", "hiit", "natation", "course", "velo", "autre",
    ];
    workoutTypes.forEach((type) => {
      expect(WORKOUT_ICONS[type]).toBeDefined();
    });
  });

  it("should have calorie estimates for all workout types", () => {
    const workoutTypes: WorkoutType[] = [
      "cardio", "musculation", "yoga", "hiit", "natation", "course", "velo", "autre",
    ];
    workoutTypes.forEach((type) => {
      expect(CALORIE_ESTIMATES[type]).toBeGreaterThan(0);
    });
  });

  it("should have labels for all meal types", () => {
    const mealTypes: MealType[] = ["petit-dejeuner", "dejeuner", "diner", "snack"];
    mealTypes.forEach((type) => {
      expect(MEAL_LABELS[type]).toBeDefined();
      expect(MEAL_LABELS[type].length).toBeGreaterThan(0);
    });
  });

  it("should have 5 mood emojis", () => {
    expect(MOOD_EMOJIS).toHaveLength(5);
  });

  it("should have 5 energy labels", () => {
    expect(ENERGY_LABELS).toHaveLength(5);
  });
});

describe("Data Structures", () => {
  it("should create a valid workout object", () => {
    const workout: Workout = {
      id: "test-1",
      type: "cardio",
      duration: 30,
      calories: 240,
      notes: "Morning run",
      date: "2026-02-11",
      createdAt: new Date().toISOString(),
    };
    expect(workout.id).toBe("test-1");
    expect(workout.type).toBe("cardio");
    expect(workout.duration).toBe(30);
    expect(workout.calories).toBe(240);
  });

  it("should create a valid meal object", () => {
    const meal: Meal = {
      id: "meal-1",
      name: "Poulet grillé",
      mealType: "dejeuner",
      calories: 350,
      protein: 40,
      carbs: 10,
      fat: 15,
      date: "2026-02-11",
      createdAt: new Date().toISOString(),
    };
    expect(meal.name).toBe("Poulet grillé");
    expect(meal.calories).toBe(350);
    expect(meal.protein).toBe(40);
  });

  it("should create a valid check-in object", () => {
    const checkIn: CheckIn = {
      id: "ci-1",
      date: "2026-02-11",
      weight: 75.5,
      mood: 4,
      energy: 3,
      sleep: 7.5,
      notes: "Feeling good",
      createdAt: new Date().toISOString(),
    };
    expect(checkIn.weight).toBe(75.5);
    expect(checkIn.mood).toBeGreaterThanOrEqual(1);
    expect(checkIn.mood).toBeLessThanOrEqual(5);
  });

  it("should create valid fitness data with all fields", () => {
    const fitnessData: FitnessData = {
      workouts: [],
      meals: [],
      checkIns: [],
      settings: DEFAULT_SETTINGS,
    };
    expect(fitnessData.workouts).toHaveLength(0);
    expect(fitnessData.meals).toHaveLength(0);
    expect(fitnessData.checkIns).toHaveLength(0);
    expect(fitnessData.settings.calorieGoal).toBe(2000);
  });

  it("should correctly estimate calories for a workout", () => {
    const type: WorkoutType = "hiit";
    const duration = 30;
    const estimated = Math.round(duration * CALORIE_ESTIMATES[type]);
    expect(estimated).toBe(360); // 30 * 12
  });
});
