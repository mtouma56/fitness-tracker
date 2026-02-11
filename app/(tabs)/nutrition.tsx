import { useState, useCallback, useMemo } from "react";
import {
  Text,
  View,
  FlatList,
  Pressable,
  Modal,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useFitness } from "@/lib/fitness-context";
import { useColors } from "@/hooks/use-colors";
import { MealType, MEAL_LABELS } from "@/lib/types";
import * as Haptics from "expo-haptics";

const MEAL_TYPES: MealType[] = ["petit-dejeuner", "dejeuner", "diner", "snack"];
const MEAL_EMOJIS: Record<MealType, string> = {
  "petit-dejeuner": "🌅",
  dejeuner: "☀️",
  diner: "🌙",
  snack: "🍎",
};

export default function NutritionScreen() {
  const { data, addMeal, deleteMeal, getTodayCalories, getTodayMacros, getTodayMeals } = useFitness();
  const colors = useColors();
  const [showModal, setShowModal] = useState(false);
  const [mealName, setMealName] = useState("");
  const [mealType, setMealType] = useState<MealType>("dejeuner");
  const [mealCalories, setMealCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");

  const todayCalories = getTodayCalories();
  const todayMacros = getTodayMacros();
  const todayMeals = getTodayMeals();
  const calorieGoal = data.settings.calorieGoal;
  const remaining = calorieGoal - todayCalories;

  const mealsByType = useMemo(() => {
    const grouped: Record<MealType, typeof todayMeals> = {
      "petit-dejeuner": [],
      dejeuner: [],
      diner: [],
      snack: [],
    };
    todayMeals.forEach((m) => {
      grouped[m.mealType].push(m);
    });
    return grouped;
  }, [todayMeals]);

  const handleSave = useCallback(() => {
    if (!mealName.trim()) {
      Alert.alert("Erreur", "Veuillez entrer le nom de l'aliment.");
      return;
    }
    const cal = parseInt(mealCalories) || 0;
    if (cal <= 0) {
      Alert.alert("Erreur", "Veuillez entrer les calories.");
      return;
    }
    addMeal({
      name: mealName.trim(),
      mealType,
      calories: cal,
      protein: parseInt(protein) || 0,
      carbs: parseInt(carbs) || 0,
      fat: parseInt(fat) || 0,
      date: new Date().toISOString().split("T")[0],
    });
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    resetForm();
    setShowModal(false);
  }, [mealName, mealType, mealCalories, protein, carbs, fat, addMeal]);

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert("Supprimer", "Supprimer ce repas ?", [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => {
            deleteMeal(id);
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
          },
        },
      ]);
    },
    [deleteMeal]
  );

  function resetForm() {
    setMealName("");
    setMealType("dejeuner");
    setMealCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
  }

  function MacroBar({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
    const progress = goal > 0 ? Math.min(value / goal, 1) : 0;
    return (
      <View style={styles.macroBarContainer}>
        <View style={styles.macroBarHeader}>
          <Text style={[styles.macroBarLabel, { color: colors.foreground }]}>{label}</Text>
          <Text style={[styles.macroBarValue, { color: colors.muted }]}>
            {value}g / {goal}g
          </Text>
        </View>
        <View style={[styles.macroBarBg, { backgroundColor: colors.border }]}>
          <View style={[styles.macroBarFill, { width: `${progress * 100}%`, backgroundColor: color }]} />
        </View>
      </View>
    );
  }

  return (
    <ScreenContainer className="px-5 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between mb-4 mt-2">
          <View>
            <Text className="text-3xl font-bold text-foreground">Nutrition</Text>
            <Text className="text-sm text-muted">Suivi calorique quotidien</Text>
          </View>
          <Pressable
            onPress={() => {
              resetForm();
              setShowModal(true);
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={({ pressed }) => [
              styles.addButton,
              { backgroundColor: colors.primary },
              pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
            ]}
          >
            <Text style={styles.addButtonText}>+ Repas</Text>
          </Pressable>
        </View>

        {/* Calorie Summary */}
        <View className="bg-surface rounded-2xl p-5 mb-4 border border-border">
          <View className="flex-row justify-between items-end mb-3">
            <View>
              <Text className="text-sm text-muted">Consommé</Text>
              <Text className="text-3xl font-bold text-foreground">{todayCalories}</Text>
            </View>
            <View className="items-center">
              <Text className="text-sm text-muted">Objectif</Text>
              <Text className="text-xl font-semibold text-foreground">{calorieGoal}</Text>
            </View>
            <View className="items-end">
              <Text className="text-sm text-muted">Restant</Text>
              <Text
                className="text-xl font-bold"
                style={{ color: remaining >= 0 ? colors.success : colors.error }}
              >
                {remaining}
              </Text>
            </View>
          </View>
          <View className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: colors.border }}>
            <View
              className="h-full rounded-full"
              style={{
                width: `${Math.min((todayCalories / calorieGoal) * 100, 100)}%`,
                backgroundColor: todayCalories > calorieGoal ? colors.warning : colors.primary,
              }}
            />
          </View>
        </View>

        {/* Macros */}
        <View className="bg-surface rounded-2xl p-5 mb-4 border border-border">
          <Text className="text-sm font-semibold text-muted mb-3 uppercase tracking-wider">Macronutriments</Text>
          <MacroBar label="Protéines" value={todayMacros.protein} goal={data.settings.proteinGoal} color="#FF6B35" />
          <MacroBar label="Glucides" value={todayMacros.carbs} goal={data.settings.carbsGoal} color="#34C759" />
          <MacroBar label="Lipides" value={todayMacros.fat} goal={data.settings.fatGoal} color="#FF9500" />
        </View>

        {/* Meals by Type */}
        {MEAL_TYPES.map((type) => (
          <View key={type} className="mb-4">
            <View className="flex-row items-center mb-2">
              <Text className="text-xl mr-2">{MEAL_EMOJIS[type]}</Text>
              <Text className="text-base font-semibold text-foreground">{MEAL_LABELS[type]}</Text>
              <Text className="text-sm text-muted ml-2">
                ({mealsByType[type].reduce((s, m) => s + m.calories, 0)} kcal)
              </Text>
            </View>
            {mealsByType[type].length === 0 ? (
              <View
                className="rounded-xl p-4 border border-border items-center"
                style={{ backgroundColor: colors.surface }}
              >
                <Text className="text-sm text-muted">Aucun repas enregistré</Text>
              </View>
            ) : (
              mealsByType[type].map((meal) => (
                <Pressable
                  key={meal.id}
                  onLongPress={() => handleDelete(meal.id)}
                  style={({ pressed }) => [
                    styles.mealCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <View style={styles.mealInfo}>
                    <Text style={[styles.mealName, { color: colors.foreground }]}>{meal.name}</Text>
                    <Text style={[styles.mealMacros, { color: colors.muted }]}>
                      P: {meal.protein}g • G: {meal.carbs}g • L: {meal.fat}g
                    </Text>
                  </View>
                  <Text style={[styles.mealCalories, { color: colors.primary }]}>{meal.calories} kcal</Text>
                </Pressable>
              ))
            )}
          </View>
        ))}
      </ScrollView>

      {/* Add Meal Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[styles.modalContainer, { backgroundColor: colors.background }]}
        >
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Pressable
              onPress={() => setShowModal(false)}
              style={({ pressed }) => [pressed && { opacity: 0.6 }]}
            >
              <Text style={[styles.cancelText, { color: colors.muted }]}>Annuler</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Ajouter un repas</Text>
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [pressed && { opacity: 0.6 }]}
            >
              <Text style={[styles.saveText, { color: colors.primary }]}>Enregistrer</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            {/* Meal Type */}
            <Text style={[styles.label, { color: colors.foreground }]}>Type de repas</Text>
            <View style={styles.typeRow}>
              {MEAL_TYPES.map((type) => (
                <Pressable
                  key={type}
                  onPress={() => setMealType(type)}
                  style={({ pressed }) => [
                    styles.typeChip,
                    {
                      backgroundColor: mealType === type ? colors.primary : colors.surface,
                      borderColor: mealType === type ? colors.primary : colors.border,
                    },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={styles.typeEmoji}>{MEAL_EMOJIS[type]}</Text>
                  <Text
                    style={[
                      styles.typeLabel,
                      { color: mealType === type ? "#FFFFFF" : colors.foreground },
                    ]}
                  >
                    {MEAL_LABELS[type]}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Name */}
            <Text style={[styles.label, { color: colors.foreground }]}>Nom de l'aliment</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={mealName}
              onChangeText={setMealName}
              placeholder="Ex: Poulet grillé"
              placeholderTextColor={colors.muted}
              returnKeyType="done"
            />

            {/* Calories */}
            <Text style={[styles.label, { color: colors.foreground }]}>Calories</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={mealCalories}
              onChangeText={setMealCalories}
              keyboardType="numeric"
              placeholder="Ex: 350"
              placeholderTextColor={colors.muted}
              returnKeyType="done"
            />

            {/* Macros */}
            <Text style={[styles.label, { color: colors.foreground }]}>Macronutriments (optionnel)</Text>
            <View style={styles.macroRow}>
              <View style={styles.macroInput}>
                <Text style={[styles.macroInputLabel, { color: colors.muted }]}>Protéines (g)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                  value={protein}
                  onChangeText={setProtein}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  returnKeyType="done"
                />
              </View>
              <View style={styles.macroInput}>
                <Text style={[styles.macroInputLabel, { color: colors.muted }]}>Glucides (g)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                  value={carbs}
                  onChangeText={setCarbs}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  returnKeyType="done"
                />
              </View>
              <View style={styles.macroInput}>
                <Text style={[styles.macroInputLabel, { color: colors.muted }]}>Lipides (g)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
                  value={fat}
                  onChangeText={setFat}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  returnKeyType="done"
                />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
  mealCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 6,
  },
  mealInfo: {
    flex: 1,
  },
  mealName: {
    fontSize: 15,
    fontWeight: "600",
  },
  mealMacros: {
    fontSize: 12,
    marginTop: 2,
  },
  mealCalories: {
    fontSize: 15,
    fontWeight: "700",
  },
  macroBarContainer: {
    marginBottom: 12,
  },
  macroBarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  macroBarLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  macroBarValue: {
    fontSize: 13,
  },
  macroBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  macroBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
  },
  cancelText: {
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  saveText: {
    fontSize: 16,
    fontWeight: "600",
  },
  modalBody: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 16,
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  typeEmoji: {
    fontSize: 16,
    marginRight: 6,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  macroRow: {
    flexDirection: "row",
    gap: 8,
  },
  macroInput: {
    flex: 1,
  },
  macroInputLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
});
