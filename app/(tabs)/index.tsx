import { ScrollView, Text, View, Pressable, StyleSheet } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useFitness } from "@/lib/fitness-context";
import { useColors } from "@/hooks/use-colors";
import { WORKOUT_ICONS, WORKOUT_LABELS } from "@/lib/types";
import { useMemo } from "react";

function CircularProgress({
  progress,
  size,
  strokeWidth,
  color,
  bgColor,
}: {
  progress: number;
  size: number;
  strokeWidth: number;
  color: string;
  bgColor: string;
}) {
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clampedProgress);

  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: bgColor,
          },
        ]}
      />
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: color,
            borderTopColor: clampedProgress > 0.75 ? color : "transparent",
            borderRightColor: clampedProgress > 0.5 ? color : "transparent",
            borderBottomColor: clampedProgress > 0.25 ? color : "transparent",
            borderLeftColor: color,
            transform: [{ rotate: "-90deg" }],
          },
        ]}
      />
    </View>
  );
}

export default function HomeScreen() {
  const { data, getTodayCalories, getTodayMacros, getTodayBurnedCalories, getTodayWorkouts, getStreak, getTodayCheckIn } = useFitness();
  const colors = useColors();

  const todayCalories = getTodayCalories();
  const todayMacros = getTodayMacros();
  const todayBurned = getTodayBurnedCalories();
  const todayWorkouts = getTodayWorkouts();
  const streak = getStreak();
  const todayCheckIn = getTodayCheckIn();
  const calorieGoal = data.settings.calorieGoal;
  const calorieProgress = calorieGoal > 0 ? todayCalories / calorieGoal : 0;
  const netCalories = todayCalories - todayBurned;

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bonjour";
    if (hour < 18) return "Bon après-midi";
    return "Bonsoir";
  }, []);

  const userName = data.settings.userName || "Athlète";

  return (
    <ScreenContainer className="px-5 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View className="mb-6 mt-2">
          <Text className="text-base text-muted">{greeting}</Text>
          <Text className="text-3xl font-bold text-foreground">{userName} 💪</Text>
        </View>

        {/* Calories Card */}
        <View className="bg-surface rounded-2xl p-5 mb-4 border border-border">
          <Text className="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">Calories du jour</Text>
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-4xl font-bold text-foreground">{todayCalories}</Text>
              <Text className="text-sm text-muted mt-1">/ {calorieGoal} kcal</Text>
              <View className="mt-3 h-2 rounded-full overflow-hidden" style={{ backgroundColor: colors.border }}>
                <View
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(calorieProgress * 100, 100)}%`,
                    backgroundColor: calorieProgress > 1 ? colors.warning : colors.primary,
                  }}
                />
              </View>
            </View>
            <View className="ml-5 items-center">
              <View
                className="w-20 h-20 rounded-full items-center justify-center border-4"
                style={{
                  borderColor: calorieProgress > 1 ? colors.warning : colors.primary,
                  backgroundColor: colors.surface,
                }}
              >
                <Text className="text-lg font-bold text-foreground">{Math.round(calorieProgress * 100)}%</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Macros Row */}
        <View className="flex-row gap-3 mb-4">
          <View className="flex-1 bg-surface rounded-2xl p-4 border border-border items-center">
            <Text className="text-xs text-muted mb-1">Protéines</Text>
            <Text className="text-xl font-bold text-foreground">{todayMacros.protein}g</Text>
            <Text className="text-xs text-muted">/ {data.settings.proteinGoal}g</Text>
          </View>
          <View className="flex-1 bg-surface rounded-2xl p-4 border border-border items-center">
            <Text className="text-xs text-muted mb-1">Glucides</Text>
            <Text className="text-xl font-bold text-foreground">{todayMacros.carbs}g</Text>
            <Text className="text-xs text-muted">/ {data.settings.carbsGoal}g</Text>
          </View>
          <View className="flex-1 bg-surface rounded-2xl p-4 border border-border items-center">
            <Text className="text-xs text-muted mb-1">Lipides</Text>
            <Text className="text-xl font-bold text-foreground">{todayMacros.fat}g</Text>
            <Text className="text-xs text-muted">/ {data.settings.fatGoal}g</Text>
          </View>
        </View>

        {/* Workout & Burned Calories */}
        <View className="flex-row gap-3 mb-4">
          <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Entraînements</Text>
            <Text className="text-2xl font-bold text-foreground">{todayWorkouts.length}</Text>
            <Text className="text-xs text-muted">aujourd'hui</Text>
          </View>
          <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Brûlées</Text>
            <Text className="text-2xl font-bold" style={{ color: colors.error }}>{todayBurned}</Text>
            <Text className="text-xs text-muted">kcal</Text>
          </View>
          <View className="flex-1 bg-surface rounded-2xl p-4 border border-border">
            <Text className="text-xs text-muted mb-1">Net</Text>
            <Text className="text-2xl font-bold" style={{ color: netCalories >= 0 ? colors.success : colors.error }}>
              {netCalories}
            </Text>
            <Text className="text-xs text-muted">kcal</Text>
          </View>
        </View>

        {/* Streak & Check-in */}
        <View className="flex-row gap-3 mb-4">
          <View className="flex-1 rounded-2xl p-5 border border-border" style={{ backgroundColor: colors.primary + "15" }}>
            <Text className="text-3xl mb-1">🔥</Text>
            <Text className="text-3xl font-bold text-foreground">{streak}</Text>
            <Text className="text-sm text-muted">jours de streak</Text>
          </View>
          <View className="flex-1 bg-surface rounded-2xl p-5 border border-border">
            <Text className="text-3xl mb-1">{todayCheckIn ? "✅" : "⬜"}</Text>
            <Text className="text-lg font-bold text-foreground">
              {todayCheckIn ? "Check-in fait" : "Pas encore"}
            </Text>
            <Text className="text-sm text-muted">aujourd'hui</Text>
          </View>
        </View>

        {/* Recent Workouts */}
        {todayWorkouts.length > 0 && (
          <View className="bg-surface rounded-2xl p-5 border border-border mb-4">
            <Text className="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">Entraînements du jour</Text>
            {todayWorkouts.map((w) => (
              <View key={w.id} className="flex-row items-center py-2 border-b border-border">
                <Text className="text-2xl mr-3">{WORKOUT_ICONS[w.type]}</Text>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">{WORKOUT_LABELS[w.type]}</Text>
                  <Text className="text-sm text-muted">{w.duration} min • {w.calories} kcal</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Quick Stats */}
        <View className="bg-surface rounded-2xl p-5 border border-border">
          <Text className="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">Statistiques globales</Text>
          <View className="flex-row justify-between py-2 border-b border-border">
            <Text className="text-sm text-muted">Total entraînements</Text>
            <Text className="text-sm font-semibold text-foreground">{data.workouts.length}</Text>
          </View>
          <View className="flex-row justify-between py-2 border-b border-border">
            <Text className="text-sm text-muted">Total check-ins</Text>
            <Text className="text-sm font-semibold text-foreground">{data.checkIns.length}</Text>
          </View>
          <View className="flex-row justify-between py-2">
            <Text className="text-sm text-muted">Repas enregistrés</Text>
            <Text className="text-sm font-semibold text-foreground">{data.meals.length}</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
