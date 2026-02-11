import React, { createContext, useContext, useEffect, useReducer, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  FitnessData,
  Workout,
  Meal,
  CheckIn,
  UserSettings,
  DEFAULT_SETTINGS,
} from "./types";

const STORAGE_KEY = "@fittrack_data";

type Action =
  | { type: "LOAD_DATA"; payload: FitnessData }
  | { type: "ADD_WORKOUT"; payload: Workout }
  | { type: "DELETE_WORKOUT"; payload: string }
  | { type: "ADD_MEAL"; payload: Meal }
  | { type: "DELETE_MEAL"; payload: string }
  | { type: "ADD_CHECKIN"; payload: CheckIn }
  | { type: "DELETE_CHECKIN"; payload: string }
  | { type: "UPDATE_SETTINGS"; payload: Partial<UserSettings> };

function fitnessReducer(state: FitnessData, action: Action): FitnessData {
  switch (action.type) {
    case "LOAD_DATA":
      return action.payload;
    case "ADD_WORKOUT":
      return { ...state, workouts: [action.payload, ...state.workouts] };
    case "DELETE_WORKOUT":
      return { ...state, workouts: state.workouts.filter((w) => w.id !== action.payload) };
    case "ADD_MEAL":
      return { ...state, meals: [action.payload, ...state.meals] };
    case "DELETE_MEAL":
      return { ...state, meals: state.meals.filter((m) => m.id !== action.payload) };
    case "ADD_CHECKIN":
      return { ...state, checkIns: [action.payload, ...state.checkIns] };
    case "DELETE_CHECKIN":
      return { ...state, checkIns: state.checkIns.filter((c) => c.id !== action.payload) };
    case "UPDATE_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.payload } };
    default:
      return state;
  }
}

const initialState: FitnessData = {
  workouts: [],
  meals: [],
  checkIns: [],
  settings: DEFAULT_SETTINGS,
};

interface FitnessContextType {
  data: FitnessData;
  isLoading: boolean;
  addWorkout: (workout: Omit<Workout, "id" | "createdAt">) => void;
  deleteWorkout: (id: string) => void;
  addMeal: (meal: Omit<Meal, "id" | "createdAt">) => void;
  deleteMeal: (id: string) => void;
  addCheckIn: (checkIn: Omit<CheckIn, "id" | "createdAt">) => void;
  deleteCheckIn: (id: string) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  getTodayWorkouts: () => Workout[];
  getTodayMeals: () => Meal[];
  getTodayCheckIn: () => CheckIn | undefined;
  getStreak: () => number;
  getTodayCalories: () => number;
  getTodayMacros: () => { protein: number; carbs: number; fat: number };
  getTodayBurnedCalories: () => number;
}

const FitnessContext = createContext<FitnessContextType | null>(null);

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function FitnessProvider({ children }: { children: React.ReactNode }) {
  const [data, dispatch] = useReducer(fitnessReducer, initialState);
  const [isLoading, setIsLoading] = React.useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      saveData(data);
    }
  }, [data, isLoading]);

  async function loadData() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as FitnessData;
        dispatch({
          type: "LOAD_DATA",
          payload: { ...initialState, ...parsed, settings: { ...DEFAULT_SETTINGS, ...parsed.settings } },
        });
      }
    } catch (e) {
      console.error("Failed to load fitness data:", e);
    } finally {
      setIsLoading(false);
    }
  }

  async function saveData(d: FitnessData) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(d));
    } catch (e) {
      console.error("Failed to save fitness data:", e);
    }
  }

  const addWorkout = useCallback((workout: Omit<Workout, "id" | "createdAt">) => {
    dispatch({
      type: "ADD_WORKOUT",
      payload: { ...workout, id: generateId(), createdAt: new Date().toISOString() },
    });
  }, []);

  const deleteWorkout = useCallback((id: string) => {
    dispatch({ type: "DELETE_WORKOUT", payload: id });
  }, []);

  const addMeal = useCallback((meal: Omit<Meal, "id" | "createdAt">) => {
    dispatch({
      type: "ADD_MEAL",
      payload: { ...meal, id: generateId(), createdAt: new Date().toISOString() },
    });
  }, []);

  const deleteMeal = useCallback((id: string) => {
    dispatch({ type: "DELETE_MEAL", payload: id });
  }, []);

  const addCheckIn = useCallback((checkIn: Omit<CheckIn, "id" | "createdAt">) => {
    dispatch({
      type: "ADD_CHECKIN",
      payload: { ...checkIn, id: generateId(), createdAt: new Date().toISOString() },
    });
  }, []);

  const deleteCheckIn = useCallback((id: string) => {
    dispatch({ type: "DELETE_CHECKIN", payload: id });
  }, []);

  const updateSettings = useCallback((settings: Partial<UserSettings>) => {
    dispatch({ type: "UPDATE_SETTINGS", payload: settings });
  }, []);

  const getTodayWorkouts = useCallback(() => {
    const today = getToday();
    return data.workouts.filter((w) => w.date === today);
  }, [data.workouts]);

  const getTodayMeals = useCallback(() => {
    const today = getToday();
    return data.meals.filter((m) => m.date === today);
  }, [data.meals]);

  const getTodayCheckIn = useCallback(() => {
    const today = getToday();
    return data.checkIns.find((c) => c.date === today);
  }, [data.checkIns]);

  const getStreak = useCallback(() => {
    if (data.checkIns.length === 0) return 0;
    const sorted = [...data.checkIns].sort((a, b) => b.date.localeCompare(a.date));
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split("T")[0];
      if (sorted.some((c) => c.date === dateStr)) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }, [data.checkIns]);

  const getTodayCalories = useCallback(() => {
    const todayMeals = getTodayMeals();
    return todayMeals.reduce((sum, m) => sum + m.calories, 0);
  }, [getTodayMeals]);

  const getTodayMacros = useCallback(() => {
    const todayMeals = getTodayMeals();
    return {
      protein: todayMeals.reduce((sum, m) => sum + m.protein, 0),
      carbs: todayMeals.reduce((sum, m) => sum + m.carbs, 0),
      fat: todayMeals.reduce((sum, m) => sum + m.fat, 0),
    };
  }, [getTodayMeals]);

  const getTodayBurnedCalories = useCallback(() => {
    const todayWorkouts = getTodayWorkouts();
    return todayWorkouts.reduce((sum, w) => sum + w.calories, 0);
  }, [getTodayWorkouts]);

  return (
    <FitnessContext.Provider
      value={{
        data,
        isLoading,
        addWorkout,
        deleteWorkout,
        addMeal,
        deleteMeal,
        addCheckIn,
        deleteCheckIn,
        updateSettings,
        getTodayWorkouts,
        getTodayMeals,
        getTodayCheckIn,
        getStreak,
        getTodayCalories,
        getTodayMacros,
        getTodayBurnedCalories,
      }}
    >
      {children}
    </FitnessContext.Provider>
  );
}

export function useFitness(): FitnessContextType {
  const context = useContext(FitnessContext);
  if (!context) {
    throw new Error("useFitness must be used within a FitnessProvider");
  }
  return context;
}
