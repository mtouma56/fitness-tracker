import { useState, useMemo } from "react";
import { Text, View, ScrollView, Pressable, StyleSheet } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useFitness } from "@/lib/fitness-context";
import { useColors } from "@/hooks/use-colors";

type Period = "week" | "month" | "3months";

function getDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split("T")[0];
}

function getDateRange(period: Period): { start: string; days: number } {
  switch (period) {
    case "week":
      return { start: getDaysAgo(6), days: 7 };
    case "month":
      return { start: getDaysAgo(29), days: 30 };
    case "3months":
      return { start: getDaysAgo(89), days: 90 };
  }
}

function SimpleBarChart({
  data,
  color,
  maxValue,
  labels,
  unit,
  bgColor,
}: {
  data: number[];
  color: string;
  maxValue: number;
  labels: string[];
  unit: string;
  bgColor: string;
}) {
  const safeMax = maxValue > 0 ? maxValue : 1;
  return (
    <View>
      <View style={styles.chartContainer}>
        {data.map((value, idx) => {
          const height = Math.max((value / safeMax) * 120, 2);
          return (
            <View key={idx} style={styles.barWrapper}>
              <Text style={[styles.barValue, { color }]}>{value > 0 ? value : ""}</Text>
              <View style={[styles.barBg, { backgroundColor: bgColor }]}>
                <View
                  style={[
                    styles.bar,
                    { height, backgroundColor: color },
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, { color: bgColor === "#38383A" ? "#98989D" : "#8E8E93" }]}>
                {labels[idx] || ""}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={[styles.chartUnit, { color: bgColor === "#38383A" ? "#98989D" : "#8E8E93" }]}>{unit}</Text>
    </View>
  );
}

export default function ProgressScreen() {
  const { data } = useFitness();
  const colors = useColors();
  const [period, setPeriod] = useState<Period>("week");

  const range = useMemo(() => getDateRange(period), [period]);

  // Aggregate workout data by day
  const workoutsByDay = useMemo(() => {
    const days: Record<string, { duration: number; calories: number; count: number }> = {};
    data.workouts.forEach((w) => {
      if (w.date >= range.start) {
        if (!days[w.date]) days[w.date] = { duration: 0, calories: 0, count: 0 };
        days[w.date].duration += w.duration;
        days[w.date].calories += w.calories;
        days[w.date].count += 1;
      }
    });
    return days;
  }, [data.workouts, range.start]);

  // Aggregate meal data by day
  const caloriesByDay = useMemo(() => {
    const days: Record<string, number> = {};
    data.meals.forEach((m) => {
      if (m.date >= range.start) {
        days[m.date] = (days[m.date] || 0) + m.calories;
      }
    });
    return days;
  }, [data.meals, range.start]);

  // Weight data from check-ins
  const weightData = useMemo(() => {
    return data.checkIns
      .filter((c) => c.date >= range.start)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [data.checkIns, range.start]);

  // Generate chart data for the period
  const chartData = useMemo(() => {
    const bucketCount = period === "week" ? 7 : period === "month" ? 6 : 6;
    const daysPerBucket = period === "week" ? 1 : period === "month" ? 5 : 15;

    const workoutDurations: number[] = [];
    const workoutCalories: number[] = [];
    const mealCalories: number[] = [];
    const labels: string[] = [];

    for (let i = 0; i < bucketCount; i++) {
      let totalDuration = 0;
      let totalWorkoutCal = 0;
      let totalMealCal = 0;

      for (let d = 0; d < daysPerBucket; d++) {
        const dayOffset = range.days - 1 - (i * daysPerBucket + d);
        if (dayOffset < 0) continue;
        const date = getDaysAgo(dayOffset);
        const wd = workoutsByDay[date];
        if (wd) {
          totalDuration += wd.duration;
          totalWorkoutCal += wd.calories;
        }
        totalMealCal += caloriesByDay[date] || 0;
      }

      workoutDurations.push(totalDuration);
      workoutCalories.push(totalWorkoutCal);
      mealCalories.push(Math.round(totalMealCal / daysPerBucket));

      // Label
      if (period === "week") {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        labels.push(d.toLocaleDateString("fr-FR", { weekday: "short" }).slice(0, 3));
      } else {
        const startDay = range.days - (i + 1) * daysPerBucket;
        const d = new Date();
        d.setDate(d.getDate() - Math.max(startDay, 0));
        labels.push(d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }));
      }
    }

    return { workoutDurations, workoutCalories, mealCalories, labels };
  }, [period, range, workoutsByDay, caloriesByDay]);

  // Stats
  const stats = useMemo(() => {
    const periodWorkouts = data.workouts.filter((w) => w.date >= range.start);
    const periodMeals = data.meals.filter((m) => m.date >= range.start);
    const periodCheckIns = data.checkIns.filter((c) => c.date >= range.start);

    const totalWorkouts = periodWorkouts.length;
    const totalDuration = periodWorkouts.reduce((s, w) => s + w.duration, 0);
    const totalBurned = periodWorkouts.reduce((s, w) => s + w.calories, 0);
    const avgCalories =
      periodMeals.length > 0
        ? Math.round(periodMeals.reduce((s, m) => s + m.calories, 0) / Math.max(new Set(periodMeals.map((m) => m.date)).size, 1))
        : 0;
    const weights = periodCheckIns.map((c) => c.weight).filter((w) => w > 0);
    const minWeight = weights.length > 0 ? Math.min(...weights) : 0;
    const maxWeight = weights.length > 0 ? Math.max(...weights) : 0;
    const avgSleep =
      periodCheckIns.length > 0
        ? (periodCheckIns.reduce((s, c) => s + c.sleep, 0) / periodCheckIns.length).toFixed(1)
        : "0";

    return { totalWorkouts, totalDuration, totalBurned, avgCalories, minWeight, maxWeight, avgSleep };
  }, [data, range.start]);

  const periodLabels: Record<Period, string> = {
    week: "7 jours",
    month: "30 jours",
    "3months": "90 jours",
  };

  return (
    <ScreenContainer className="px-5 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View className="mb-4 mt-2">
          <Text className="text-3xl font-bold text-foreground">Progrès</Text>
          <Text className="text-sm text-muted">Vos statistiques et tendances</Text>
        </View>

        {/* Period Selector */}
        <View className="flex-row gap-2 mb-5">
          {(["week", "month", "3months"] as Period[]).map((p) => (
            <Pressable
              key={p}
              onPress={() => setPeriod(p)}
              style={({ pressed }) => [
                styles.periodButton,
                {
                  backgroundColor: period === p ? colors.primary : colors.surface,
                  borderColor: period === p ? colors.primary : colors.border,
                },
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text
                style={[
                  styles.periodText,
                  { color: period === p ? "#FFFFFF" : colors.foreground },
                ]}
              >
                {periodLabels[p]}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Key Stats */}
        <View className="flex-row flex-wrap gap-3 mb-5">
          <View className="bg-surface rounded-2xl p-4 border border-border" style={{ width: "47%" }}>
            <Text className="text-xs text-muted mb-1">Entraînements</Text>
            <Text className="text-2xl font-bold text-foreground">{stats.totalWorkouts}</Text>
            <Text className="text-xs text-muted">séances</Text>
          </View>
          <View className="bg-surface rounded-2xl p-4 border border-border" style={{ width: "47%" }}>
            <Text className="text-xs text-muted mb-1">Durée totale</Text>
            <Text className="text-2xl font-bold text-foreground">{stats.totalDuration}</Text>
            <Text className="text-xs text-muted">minutes</Text>
          </View>
          <View className="bg-surface rounded-2xl p-4 border border-border" style={{ width: "47%" }}>
            <Text className="text-xs text-muted mb-1">Calories brûlées</Text>
            <Text className="text-2xl font-bold" style={{ color: colors.error }}>{stats.totalBurned}</Text>
            <Text className="text-xs text-muted">kcal</Text>
          </View>
          <View className="bg-surface rounded-2xl p-4 border border-border" style={{ width: "47%" }}>
            <Text className="text-xs text-muted mb-1">Moy. calories/jour</Text>
            <Text className="text-2xl font-bold" style={{ color: colors.primary }}>{stats.avgCalories}</Text>
            <Text className="text-xs text-muted">kcal</Text>
          </View>
        </View>

        {/* Workout Duration Chart */}
        <View className="bg-surface rounded-2xl p-5 mb-4 border border-border">
          <Text className="text-sm font-semibold text-muted mb-4 uppercase tracking-wider">
            Durée d'entraînement
          </Text>
          <SimpleBarChart
            data={chartData.workoutDurations}
            color={colors.primary}
            maxValue={Math.max(...chartData.workoutDurations, 1)}
            labels={chartData.labels}
            unit="minutes"
            bgColor={colors.border}
          />
        </View>

        {/* Calories Consumed Chart */}
        <View className="bg-surface rounded-2xl p-5 mb-4 border border-border">
          <Text className="text-sm font-semibold text-muted mb-4 uppercase tracking-wider">
            Calories consommées (moy/jour)
          </Text>
          <SimpleBarChart
            data={chartData.mealCalories}
            color={colors.success}
            maxValue={Math.max(...chartData.mealCalories, 1)}
            labels={chartData.labels}
            unit="kcal"
            bgColor={colors.border}
          />
        </View>

        {/* Weight Trend */}
        <View className="bg-surface rounded-2xl p-5 mb-4 border border-border">
          <Text className="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">
            Évolution du poids
          </Text>
          {weightData.length === 0 ? (
            <View className="items-center py-6">
              <Text className="text-muted text-sm">Aucune donnée de poids pour cette période</Text>
              <Text className="text-muted text-xs mt-1">Faites des check-ins pour voir l'évolution</Text>
            </View>
          ) : (
            <View>
              <View className="flex-row justify-between mb-2">
                <View>
                  <Text className="text-xs text-muted">Min</Text>
                  <Text className="text-lg font-bold text-foreground">{stats.minWeight} kg</Text>
                </View>
                <View className="items-end">
                  <Text className="text-xs text-muted">Max</Text>
                  <Text className="text-lg font-bold text-foreground">{stats.maxWeight} kg</Text>
                </View>
              </View>
              {/* Simple weight list */}
              {weightData.map((c) => (
                <View key={c.id} className="flex-row justify-between py-2 border-b border-border">
                  <Text className="text-sm text-muted">
                    {new Date(c.date + "T00:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
                  </Text>
                  <Text className="text-sm font-semibold text-foreground">{c.weight} kg</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Sleep & Mood Summary */}
        <View className="bg-surface rounded-2xl p-5 mb-4 border border-border">
          <Text className="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">
            Bien-être
          </Text>
          <View className="flex-row justify-between py-2 border-b border-border">
            <Text className="text-sm text-muted">Sommeil moyen</Text>
            <Text className="text-sm font-semibold text-foreground">{stats.avgSleep}h / nuit</Text>
          </View>
          <View className="flex-row justify-between py-2 border-b border-border">
            <Text className="text-sm text-muted">Poids min → max</Text>
            <Text className="text-sm font-semibold text-foreground">
              {stats.minWeight > 0 ? `${stats.minWeight} → ${stats.maxWeight} kg` : "—"}
            </Text>
          </View>
          <View className="flex-row justify-between py-2">
            <Text className="text-sm text-muted">Check-ins</Text>
            <Text className="text-sm font-semibold text-foreground">
              {data.checkIns.filter((c) => c.date >= range.start).length}
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  periodText: {
    fontSize: 13,
    fontWeight: "600",
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 160,
    paddingTop: 20,
  },
  barWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barValue: {
    fontSize: 10,
    fontWeight: "600",
    marginBottom: 4,
  },
  barBg: {
    width: "60%",
    height: 120,
    borderRadius: 6,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  bar: {
    width: "100%",
    borderRadius: 6,
  },
  barLabel: {
    fontSize: 10,
    marginTop: 4,
  },
  chartUnit: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
  },
});
