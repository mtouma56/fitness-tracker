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
import {
  WorkoutType,
  WORKOUT_LABELS,
  WORKOUT_ICONS,
  CALORIE_ESTIMATES,
} from "@/lib/types";
import * as Haptics from "expo-haptics";

const WORKOUT_TYPES: WorkoutType[] = [
  "cardio", "musculation", "yoga", "hiit", "natation", "course", "velo", "autre",
];

export default function WorkoutsScreen() {
  const { data, addWorkout, deleteWorkout } = useFitness();
  const colors = useColors();
  const [showModal, setShowModal] = useState(false);
  const [selectedType, setSelectedType] = useState<WorkoutType>("cardio");
  const [duration, setDuration] = useState("");
  const [calories, setCalories] = useState("");
  const [notes, setNotes] = useState("");

  const estimatedCalories = useMemo(() => {
    const dur = parseInt(duration) || 0;
    return Math.round(dur * CALORIE_ESTIMATES[selectedType]);
  }, [duration, selectedType]);

  const groupedWorkouts = useMemo(() => {
    const groups: Record<string, typeof data.workouts> = {};
    data.workouts.forEach((w) => {
      if (!groups[w.date]) groups[w.date] = [];
      groups[w.date].push(w);
    });
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [data.workouts]);

  const handleSave = useCallback(() => {
    const dur = parseInt(duration);
    if (!dur || dur <= 0) {
      Alert.alert("Erreur", "Veuillez entrer une durée valide.");
      return;
    }
    const cal = parseInt(calories) || estimatedCalories;
    addWorkout({
      type: selectedType,
      duration: dur,
      calories: cal,
      notes,
      date: new Date().toISOString().split("T")[0],
    });
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    resetForm();
    setShowModal(false);
  }, [selectedType, duration, calories, notes, estimatedCalories, addWorkout]);

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert("Supprimer", "Supprimer cet entraînement ?", [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => {
            deleteWorkout(id);
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
          },
        },
      ]);
    },
    [deleteWorkout]
  );

  function resetForm() {
    setSelectedType("cardio");
    setDuration("");
    setCalories("");
    setNotes("");
  }

  function formatDate(dateStr: string) {
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    if (dateStr === today) return "Aujourd'hui";
    if (dateStr === yesterday) return "Hier";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  }

  return (
    <ScreenContainer className="px-5 pt-2">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-4 mt-2">
        <View>
          <Text className="text-3xl font-bold text-foreground">Workouts</Text>
          <Text className="text-sm text-muted">{data.workouts.length} entraînements</Text>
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
          <Text style={styles.addButtonText}>+ Ajouter</Text>
        </Pressable>
      </View>

      {/* Workout List */}
      {groupedWorkouts.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-5xl mb-4">🏋️</Text>
          <Text className="text-lg font-semibold text-foreground mb-1">Aucun entraînement</Text>
          <Text className="text-sm text-muted text-center">Commencez par ajouter votre premier entraînement !</Text>
        </View>
      ) : (
        <FlatList
          data={groupedWorkouts}
          keyExtractor={([date]) => date}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          renderItem={({ item: [date, workouts] }) => (
            <View className="mb-5">
              <Text className="text-sm font-semibold text-muted mb-2 uppercase tracking-wider">
                {formatDate(date)}
              </Text>
              {workouts.map((w) => (
                <Pressable
                  key={w.id}
                  onLongPress={() => handleDelete(w.id)}
                  style={({ pressed }) => [
                    styles.workoutCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Text style={styles.workoutIcon}>{WORKOUT_ICONS[w.type]}</Text>
                  <View style={styles.workoutInfo}>
                    <Text style={[styles.workoutName, { color: colors.foreground }]}>
                      {WORKOUT_LABELS[w.type]}
                    </Text>
                    <Text style={[styles.workoutMeta, { color: colors.muted }]}>
                      {w.duration} min • {w.calories} kcal
                      {w.notes ? ` • ${w.notes}` : ""}
                    </Text>
                  </View>
                  <View style={[styles.calorieBadge, { backgroundColor: colors.primary + "20" }]}>
                    <Text style={[styles.calorieBadgeText, { color: colors.primary }]}>
                      {w.calories}
                    </Text>
                    <Text style={[styles.calorieBadgeUnit, { color: colors.primary }]}>kcal</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        />
      )}

      {/* Add Workout Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[styles.modalContainer, { backgroundColor: colors.background }]}
        >
          <View style={styles.modalHeader}>
            <Pressable
              onPress={() => setShowModal(false)}
              style={({ pressed }) => [pressed && { opacity: 0.6 }]}
            >
              <Text style={[styles.cancelText, { color: colors.muted }]}>Annuler</Text>
            </Pressable>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Nouvel entraînement</Text>
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [pressed && { opacity: 0.6 }]}
            >
              <Text style={[styles.saveText, { color: colors.primary }]}>Enregistrer</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            {/* Workout Type Selector */}
            <Text style={[styles.label, { color: colors.foreground }]}>Type d'exercice</Text>
            <View style={styles.typeGrid}>
              {WORKOUT_TYPES.map((type) => (
                <Pressable
                  key={type}
                  onPress={() => setSelectedType(type)}
                  style={({ pressed }) => [
                    styles.typeChip,
                    {
                      backgroundColor: selectedType === type ? colors.primary : colors.surface,
                      borderColor: selectedType === type ? colors.primary : colors.border,
                    },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={styles.typeEmoji}>{WORKOUT_ICONS[type]}</Text>
                  <Text
                    style={[
                      styles.typeLabel,
                      { color: selectedType === type ? "#FFFFFF" : colors.foreground },
                    ]}
                  >
                    {WORKOUT_LABELS[type]}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Duration */}
            <Text style={[styles.label, { color: colors.foreground }]}>Durée (minutes)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
              placeholder="Ex: 45"
              placeholderTextColor={colors.muted}
              returnKeyType="done"
            />

            {/* Calories */}
            <Text style={[styles.label, { color: colors.foreground }]}>
              Calories brûlées {duration ? `(estimé: ${estimatedCalories})` : ""}
            </Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={calories}
              onChangeText={setCalories}
              keyboardType="numeric"
              placeholder={estimatedCalories > 0 ? `${estimatedCalories} (auto)` : "Ex: 300"}
              placeholderTextColor={colors.muted}
              returnKeyType="done"
            />

            {/* Notes */}
            <Text style={[styles.label, { color: colors.foreground }]}>Notes (optionnel)</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border },
              ]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Détails de l'entraînement..."
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={3}
              returnKeyType="done"
            />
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
  workoutCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  workoutIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: "600",
  },
  workoutMeta: {
    fontSize: 13,
    marginTop: 2,
  },
  calorieBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: "center",
  },
  calorieBadgeText: {
    fontSize: 16,
    fontWeight: "700",
  },
  calorieBadgeUnit: {
    fontSize: 10,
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
    borderBottomColor: "#E5E5EA",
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
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  typeEmoji: {
    fontSize: 18,
    marginRight: 6,
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
});
