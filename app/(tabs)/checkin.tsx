import { useState, useCallback } from "react";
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
import { MOOD_EMOJIS, ENERGY_LABELS } from "@/lib/types";
import * as Haptics from "expo-haptics";

export default function CheckInScreen() {
  const { data, addCheckIn, deleteCheckIn, getTodayCheckIn, getStreak } = useFitness();
  const colors = useColors();
  const [showModal, setShowModal] = useState(false);
  const [weight, setWeight] = useState("");
  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [sleep, setSleep] = useState("");
  const [notes, setNotes] = useState("");

  const todayCheckIn = getTodayCheckIn();
  const streak = getStreak();

  const handleSave = useCallback(() => {
    const w = parseFloat(weight);
    if (!w || w <= 0) {
      Alert.alert("Erreur", "Veuillez entrer votre poids.");
      return;
    }
    const s = parseFloat(sleep) || 0;
    addCheckIn({
      date: new Date().toISOString().split("T")[0],
      weight: w,
      mood,
      energy,
      sleep: s,
      notes,
    });
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    resetForm();
    setShowModal(false);
  }, [weight, mood, energy, sleep, notes, addCheckIn]);

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert("Supprimer", "Supprimer ce check-in ?", [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => {
            deleteCheckIn(id);
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
          },
        },
      ]);
    },
    [deleteCheckIn]
  );

  function resetForm() {
    setWeight("");
    setMood(3);
    setEnergy(3);
    setSleep("");
    setNotes("");
  }

  function formatDate(dateStr: string) {
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    if (dateStr === today) return "Aujourd'hui";
    if (dateStr === yesterday) return "Hier";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  }

  return (
    <ScreenContainer className="px-5 pt-2">
      {/* Header */}
      <View className="mb-4 mt-2">
        <Text className="text-3xl font-bold text-foreground">Check-in</Text>
        <Text className="text-sm text-muted">Suivi quotidien de votre bien-être</Text>
      </View>

      {/* Streak Card */}
      <View
        className="rounded-2xl p-6 mb-4 items-center"
        style={{ backgroundColor: colors.primary + "15", borderWidth: 1, borderColor: colors.primary + "30" }}
      >
        <Text className="text-5xl mb-2">🔥</Text>
        <Text className="text-4xl font-bold text-foreground">{streak}</Text>
        <Text className="text-base text-muted">jours consécutifs</Text>
      </View>

      {/* Today's Check-in Button */}
      {!todayCheckIn ? (
        <Pressable
          onPress={() => {
            resetForm();
            setShowModal(true);
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          style={({ pressed }) => [
            styles.checkinButton,
            { backgroundColor: colors.primary },
            pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
          ]}
        >
          <Text style={styles.checkinButtonEmoji}>✅</Text>
          <Text style={styles.checkinButtonText}>Check-in aujourd'hui</Text>
          <Text style={styles.checkinButtonSub}>Enregistrer poids, humeur, énergie...</Text>
        </Pressable>
      ) : (
        <View className="bg-surface rounded-2xl p-5 mb-4 border border-border">
          <View className="flex-row items-center mb-3">
            <Text className="text-2xl mr-2">✅</Text>
            <Text className="text-lg font-semibold text-foreground">Check-in d'aujourd'hui</Text>
          </View>
          <View className="flex-row flex-wrap gap-3">
            <View className="bg-background rounded-xl px-4 py-3 items-center" style={{ minWidth: 80 }}>
              <Text className="text-xs text-muted">Poids</Text>
              <Text className="text-lg font-bold text-foreground">{todayCheckIn.weight} kg</Text>
            </View>
            <View className="bg-background rounded-xl px-4 py-3 items-center" style={{ minWidth: 80 }}>
              <Text className="text-xs text-muted">Humeur</Text>
              <Text className="text-2xl">{MOOD_EMOJIS[todayCheckIn.mood - 1]}</Text>
            </View>
            <View className="bg-background rounded-xl px-4 py-3 items-center" style={{ minWidth: 80 }}>
              <Text className="text-xs text-muted">Énergie</Text>
              <Text className="text-lg font-bold text-foreground">{todayCheckIn.energy}/5</Text>
            </View>
            <View className="bg-background rounded-xl px-4 py-3 items-center" style={{ minWidth: 80 }}>
              <Text className="text-xs text-muted">Sommeil</Text>
              <Text className="text-lg font-bold text-foreground">{todayCheckIn.sleep}h</Text>
            </View>
          </View>
          {todayCheckIn.notes ? (
            <View className="mt-3 bg-background rounded-xl p-3">
              <Text className="text-sm text-muted">{todayCheckIn.notes}</Text>
            </View>
          ) : null}
        </View>
      )}

      {/* History */}
      <Text className="text-sm font-semibold text-muted mb-2 uppercase tracking-wider mt-2">Historique</Text>
      {data.checkIns.length === 0 ? (
        <View className="flex-1 items-center justify-center py-12">
          <Text className="text-5xl mb-4">📋</Text>
          <Text className="text-lg font-semibold text-foreground mb-1">Aucun check-in</Text>
          <Text className="text-sm text-muted text-center">Faites votre premier check-in pour commencer !</Text>
        </View>
      ) : (
        <FlatList
          data={data.checkIns}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          renderItem={({ item }) => (
            <Pressable
              onLongPress={() => handleDelete(item.id)}
              style={({ pressed }) => [
                styles.historyCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                pressed && { opacity: 0.7 },
              ]}
            >
              <View style={styles.historyHeader}>
                <Text style={[styles.historyDate, { color: colors.foreground }]}>{formatDate(item.date)}</Text>
                <Text style={{ fontSize: 20 }}>{MOOD_EMOJIS[item.mood - 1]}</Text>
              </View>
              <View style={styles.historyStats}>
                <View style={styles.historyStat}>
                  <Text style={[styles.historyStatValue, { color: colors.foreground }]}>{item.weight} kg</Text>
                  <Text style={[styles.historyStatLabel, { color: colors.muted }]}>Poids</Text>
                </View>
                <View style={styles.historyStat}>
                  <Text style={[styles.historyStatValue, { color: colors.foreground }]}>{item.energy}/5</Text>
                  <Text style={[styles.historyStatLabel, { color: colors.muted }]}>Énergie</Text>
                </View>
                <View style={styles.historyStat}>
                  <Text style={[styles.historyStatValue, { color: colors.foreground }]}>{item.sleep}h</Text>
                  <Text style={[styles.historyStatLabel, { color: colors.muted }]}>Sommeil</Text>
                </View>
              </View>
              {item.notes ? (
                <Text style={[styles.historyNotes, { color: colors.muted }]} numberOfLines={2}>
                  {item.notes}
                </Text>
              ) : null}
            </Pressable>
          )}
        />
      )}

      {/* Check-in Modal */}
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
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Check-in</Text>
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [pressed && { opacity: 0.6 }]}
            >
              <Text style={[styles.saveText, { color: colors.primary }]}>Enregistrer</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            {/* Weight */}
            <Text style={[styles.label, { color: colors.foreground }]}>Poids (kg)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
              placeholder="Ex: 75.5"
              placeholderTextColor={colors.muted}
              returnKeyType="done"
            />

            {/* Mood */}
            <Text style={[styles.label, { color: colors.foreground }]}>Humeur</Text>
            <View style={styles.moodRow}>
              {MOOD_EMOJIS.map((emoji, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => setMood(idx + 1)}
                  style={({ pressed }) => [
                    styles.moodButton,
                    {
                      backgroundColor: mood === idx + 1 ? colors.primary + "20" : colors.surface,
                      borderColor: mood === idx + 1 ? colors.primary : colors.border,
                    },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text style={styles.moodEmoji}>{emoji}</Text>
                </Pressable>
              ))}
            </View>

            {/* Energy */}
            <Text style={[styles.label, { color: colors.foreground }]}>Niveau d'énergie</Text>
            <View style={styles.energyRow}>
              {ENERGY_LABELS.map((label, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => setEnergy(idx + 1)}
                  style={({ pressed }) => [
                    styles.energyButton,
                    {
                      backgroundColor: energy === idx + 1 ? colors.primary : colors.surface,
                      borderColor: energy === idx + 1 ? colors.primary : colors.border,
                    },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text
                    style={[
                      styles.energyText,
                      { color: energy === idx + 1 ? "#FFFFFF" : colors.foreground },
                    ]}
                  >
                    {idx + 1}
                  </Text>
                  <Text
                    style={[
                      styles.energyLabel,
                      { color: energy === idx + 1 ? "#FFFFFF" : colors.muted },
                    ]}
                    numberOfLines={1}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Sleep */}
            <Text style={[styles.label, { color: colors.foreground }]}>Heures de sommeil</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.foreground, borderColor: colors.border }]}
              value={sleep}
              onChangeText={setSleep}
              keyboardType="decimal-pad"
              placeholder="Ex: 7.5"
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
              placeholder="Comment vous sentez-vous aujourd'hui ?"
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={4}
            />

            <View style={{ height: 40 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  checkinButton: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
  },
  checkinButtonEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  checkinButtonText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },
  checkinButtonSub: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    marginTop: 4,
  },
  historyCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  historyDate: {
    fontSize: 15,
    fontWeight: "600",
  },
  historyStats: {
    flexDirection: "row",
    gap: 16,
  },
  historyStat: {
    alignItems: "center",
  },
  historyStatValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  historyStatLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  historyNotes: {
    fontSize: 13,
    marginTop: 8,
    fontStyle: "italic",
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
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  moodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  moodButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  moodEmoji: {
    fontSize: 28,
  },
  energyRow: {
    flexDirection: "row",
    gap: 6,
  },
  energyButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  energyText: {
    fontSize: 16,
    fontWeight: "700",
  },
  energyLabel: {
    fontSize: 9,
    marginTop: 2,
  },
});
