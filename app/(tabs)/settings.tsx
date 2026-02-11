import { useState, useCallback, useEffect } from "react";
import {
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Platform,
  StyleSheet,
  Switch,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useFitness } from "@/lib/fitness-context";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import * as Haptics from "expo-haptics";

type GenderOption = "homme" | "femme" | "autre" | "";

export default function SettingsScreen() {
  const { data, updateSettings } = useFitness();
  const colors = useColors();
  const colorScheme = useColorScheme();
  const settings = data.settings;

  // Profile fields
  const [userName, setUserName] = useState(settings.userName);
  const [gender, setGender] = useState<GenderOption>(settings.gender);
  const [birthYear, setBirthYear] = useState(settings.birthYear > 0 ? String(settings.birthYear) : "");
  const [height, setHeight] = useState(settings.height > 0 ? String(settings.height) : "");
  const [weightGoal, setWeightGoal] = useState(settings.weightGoal > 0 ? String(settings.weightGoal) : "");

  // Nutrition goals
  const [calorieGoal, setCalorieGoal] = useState(String(settings.calorieGoal));
  const [proteinGoal, setProteinGoal] = useState(String(settings.proteinGoal));
  const [carbsGoal, setCarbsGoal] = useState(String(settings.carbsGoal));
  const [fatGoal, setFatGoal] = useState(String(settings.fatGoal));

  // Track unsaved changes
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setUserName(settings.userName);
    setGender(settings.gender);
    setBirthYear(settings.birthYear > 0 ? String(settings.birthYear) : "");
    setHeight(settings.height > 0 ? String(settings.height) : "");
    setWeightGoal(settings.weightGoal > 0 ? String(settings.weightGoal) : "");
    setCalorieGoal(String(settings.calorieGoal));
    setProteinGoal(String(settings.proteinGoal));
    setCarbsGoal(String(settings.carbsGoal));
    setFatGoal(String(settings.fatGoal));
  }, [settings]);

  const markChanged = useCallback(() => {
    setHasChanges(true);
  }, []);

  const handleSave = useCallback(() => {
    const cal = parseInt(calorieGoal, 10);
    const prot = parseInt(proteinGoal, 10);
    const carbs = parseInt(carbsGoal, 10);
    const fat = parseInt(fatGoal, 10);

    if (!cal || cal <= 0) {
      Alert.alert("Erreur", "L'objectif calorique doit être un nombre positif.");
      return;
    }

    updateSettings({
      userName: userName.trim(),
      gender,
      birthYear: parseInt(birthYear, 10) || 0,
      height: parseInt(height, 10) || 0,
      weightGoal: parseFloat(weightGoal) || 0,
      calorieGoal: cal,
      proteinGoal: prot || 0,
      carbsGoal: carbs || 0,
      fatGoal: fat || 0,
    });

    setHasChanges(false);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert("Enregistré", "Vos paramètres ont été mis à jour avec succès.");
  }, [userName, gender, birthYear, height, weightGoal, calorieGoal, proteinGoal, carbsGoal, fatGoal, updateSettings]);

  const handleResetData = useCallback(() => {
    Alert.alert(
      "Réinitialiser les données",
      "Êtes-vous sûr de vouloir supprimer toutes vos données ? Cette action est irréversible.",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Réinitialiser",
          style: "destructive",
          onPress: async () => {
            const AsyncStorage = (await import("@react-native-async-storage/async-storage")).default;
            await AsyncStorage.clear();
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            }
            Alert.alert("Données supprimées", "Redémarrez l'application pour voir les changements.");
          },
        },
      ]
    );
  }, []);

  // Stats summary
  const totalWorkouts = data.workouts.length;
  const totalCheckIns = data.checkIns.length;
  const totalMeals = data.meals.length;

  const genderOptions: { value: GenderOption; label: string }[] = [
    { value: "homme", label: "Homme" },
    { value: "femme", label: "Femme" },
    { value: "autre", label: "Autre" },
  ];

  return (
    <ScreenContainer className="px-5 pt-2">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View className="mb-5 mt-2">
          <Text className="text-3xl font-bold text-foreground">Réglages</Text>
          <Text className="text-sm text-muted">Personnalisez votre expérience</Text>
        </View>

        {/* Profile Section */}
        <Text style={[styles.sectionTitle, { color: colors.muted }]}>PROFIL</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {/* Avatar placeholder */}
          <View style={styles.avatarRow}>
            <View style={[styles.avatar, { backgroundColor: colors.primary + "20" }]}>
              <Text style={styles.avatarEmoji}>
                {gender === "femme" ? "👩" : gender === "homme" ? "👨" : "🧑"}
              </Text>
            </View>
            <View style={styles.avatarInfo}>
              <Text style={[styles.avatarName, { color: colors.foreground }]}>
                {userName || "Athlète"}
              </Text>
              <Text style={[styles.avatarSub, { color: colors.muted }]}>
                {totalWorkouts} entraînements · {totalCheckIns} check-ins
              </Text>
            </View>
          </View>

          <View style={[styles.separator, { backgroundColor: colors.border }]} />

          {/* Name */}
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Nom / Pseudo</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
            value={userName}
            onChangeText={(v) => { setUserName(v); markChanged(); }}
            placeholder="Votre nom ou pseudo"
            placeholderTextColor={colors.muted}
            returnKeyType="done"
          />

          {/* Gender */}
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Genre</Text>
          <View style={styles.genderRow}>
            {genderOptions.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => { setGender(opt.value); markChanged(); }}
                style={({ pressed }) => [
                  styles.genderButton,
                  {
                    backgroundColor: gender === opt.value ? colors.primary : colors.background,
                    borderColor: gender === opt.value ? colors.primary : colors.border,
                  },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text
                  style={[
                    styles.genderText,
                    { color: gender === opt.value ? "#FFFFFF" : colors.foreground },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Birth Year */}
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Année de naissance</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
            value={birthYear}
            onChangeText={(v) => { setBirthYear(v); markChanged(); }}
            placeholder="Ex: 1995"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            returnKeyType="done"
            maxLength={4}
          />

          {/* Height */}
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Taille (cm)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
            value={height}
            onChangeText={(v) => { setHeight(v); markChanged(); }}
            placeholder="Ex: 175"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            returnKeyType="done"
            maxLength={3}
          />

          {/* Weight Goal */}
          <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Poids cible (kg)</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
            value={weightGoal}
            onChangeText={(v) => { setWeightGoal(v); markChanged(); }}
            placeholder="Ex: 72"
            placeholderTextColor={colors.muted}
            keyboardType="decimal-pad"
            returnKeyType="done"
          />
        </View>

        {/* Nutrition Goals Section */}
        <Text style={[styles.sectionTitle, { color: colors.muted }]}>OBJECTIFS NUTRITIONNELS</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.goalRow}>
            <View style={styles.goalItem}>
              <Text style={[styles.goalLabel, { color: colors.muted }]}>Calories</Text>
              <View style={styles.goalInputRow}>
                <TextInput
                  style={[styles.goalInput, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
                  value={calorieGoal}
                  onChangeText={(v) => { setCalorieGoal(v); markChanged(); }}
                  keyboardType="number-pad"
                  returnKeyType="done"
                />
                <Text style={[styles.goalUnit, { color: colors.muted }]}>kcal</Text>
              </View>
            </View>
            <View style={styles.goalItem}>
              <Text style={[styles.goalLabel, { color: colors.muted }]}>Protéines</Text>
              <View style={styles.goalInputRow}>
                <TextInput
                  style={[styles.goalInput, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
                  value={proteinGoal}
                  onChangeText={(v) => { setProteinGoal(v); markChanged(); }}
                  keyboardType="number-pad"
                  returnKeyType="done"
                />
                <Text style={[styles.goalUnit, { color: colors.muted }]}>g</Text>
              </View>
            </View>
          </View>

          <View style={styles.goalRow}>
            <View style={styles.goalItem}>
              <Text style={[styles.goalLabel, { color: colors.muted }]}>Glucides</Text>
              <View style={styles.goalInputRow}>
                <TextInput
                  style={[styles.goalInput, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
                  value={carbsGoal}
                  onChangeText={(v) => { setCarbsGoal(v); markChanged(); }}
                  keyboardType="number-pad"
                  returnKeyType="done"
                />
                <Text style={[styles.goalUnit, { color: colors.muted }]}>g</Text>
              </View>
            </View>
            <View style={styles.goalItem}>
              <Text style={[styles.goalLabel, { color: colors.muted }]}>Lipides</Text>
              <View style={styles.goalInputRow}>
                <TextInput
                  style={[styles.goalInput, { backgroundColor: colors.background, color: colors.foreground, borderColor: colors.border }]}
                  value={fatGoal}
                  onChangeText={(v) => { setFatGoal(v); markChanged(); }}
                  keyboardType="number-pad"
                  returnKeyType="done"
                />
                <Text style={[styles.goalUnit, { color: colors.muted }]}>g</Text>
              </View>
            </View>
          </View>

          {/* Quick presets */}
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <Text style={[styles.presetTitle, { color: colors.foreground }]}>Préréglages rapides</Text>
          <View style={styles.presetRow}>
            <Pressable
              onPress={() => {
                setCalorieGoal("1500"); setProteinGoal("120"); setCarbsGoal("180"); setFatGoal("50");
                markChanged();
              }}
              style={({ pressed }) => [
                styles.presetButton,
                { backgroundColor: colors.background, borderColor: colors.border },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={[styles.presetEmoji]}>🔥</Text>
              <Text style={[styles.presetLabel, { color: colors.foreground }]}>Perte</Text>
              <Text style={[styles.presetSub, { color: colors.muted }]}>1500 kcal</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setCalorieGoal("2000"); setProteinGoal("150"); setCarbsGoal("250"); setFatGoal("65");
                markChanged();
              }}
              style={({ pressed }) => [
                styles.presetButton,
                { backgroundColor: colors.background, borderColor: colors.border },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={[styles.presetEmoji]}>⚖️</Text>
              <Text style={[styles.presetLabel, { color: colors.foreground }]}>Maintien</Text>
              <Text style={[styles.presetSub, { color: colors.muted }]}>2000 kcal</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setCalorieGoal("2800"); setProteinGoal("200"); setCarbsGoal("350"); setFatGoal("80");
                markChanged();
              }}
              style={({ pressed }) => [
                styles.presetButton,
                { backgroundColor: colors.background, borderColor: colors.border },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={[styles.presetEmoji]}>💪</Text>
              <Text style={[styles.presetLabel, { color: colors.foreground }]}>Prise</Text>
              <Text style={[styles.presetSub, { color: colors.muted }]}>2800 kcal</Text>
            </Pressable>
          </View>
        </View>

        {/* Statistics Section */}
        <Text style={[styles.sectionTitle, { color: colors.muted }]}>VOS DONNÉES</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.statRow}>
            <Text style={[styles.statLabel, { color: colors.foreground }]}>Entraînements enregistrés</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>{totalWorkouts}</Text>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.statRow}>
            <Text style={[styles.statLabel, { color: colors.foreground }]}>Repas enregistrés</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>{totalMeals}</Text>
          </View>
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <View style={styles.statRow}>
            <Text style={[styles.statLabel, { color: colors.foreground }]}>Check-ins effectués</Text>
            <Text style={[styles.statValue, { color: colors.primary }]}>{totalCheckIns}</Text>
          </View>
        </View>

        {/* Save Button */}
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveButton,
            { backgroundColor: hasChanges ? colors.primary : colors.primary + "60" },
            pressed && hasChanges && { opacity: 0.85, transform: [{ scale: 0.97 }] },
          ]}
        >
          <Text style={styles.saveButtonText}>
            {hasChanges ? "Enregistrer les modifications" : "Paramètres à jour"}
          </Text>
        </Pressable>

        {/* Danger Zone */}
        <Text style={[styles.sectionTitle, { color: colors.error }]}>ZONE DANGER</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.error + "40" }]}>
          <Text style={[styles.dangerText, { color: colors.muted }]}>
            Supprimer toutes vos données (entraînements, repas, check-ins). Cette action est irréversible.
          </Text>
          <Pressable
            onPress={handleResetData}
            style={({ pressed }) => [
              styles.dangerButton,
              { borderColor: colors.error },
              pressed && { opacity: 0.7, backgroundColor: colors.error + "10" },
            ]}
          >
            <Text style={[styles.dangerButtonText, { color: colors.error }]}>
              Réinitialiser toutes les données
            </Text>
          </Pressable>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={[styles.appInfoText, { color: colors.muted }]}>FitTrack Pro v1.0</Text>
          <Text style={[styles.appInfoText, { color: colors.muted }]}>Votre compagnon fitness</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 20,
    marginLeft: 4,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarEmoji: {
    fontSize: 32,
  },
  avatarInfo: {
    marginLeft: 16,
    flex: 1,
  },
  avatarName: {
    fontSize: 20,
    fontWeight: "700",
  },
  avatarSub: {
    fontSize: 13,
    marginTop: 2,
  },
  separator: {
    height: 0.5,
    marginVertical: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 16,
  },
  genderRow: {
    flexDirection: "row",
    gap: 8,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  genderText: {
    fontSize: 14,
    fontWeight: "600",
  },
  goalRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  goalItem: {
    flex: 1,
  },
  goalLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
  },
  goalInputRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  goalInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: "600",
  },
  goalUnit: {
    fontSize: 13,
    marginLeft: 6,
    fontWeight: "500",
  },
  presetTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
  },
  presetButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  presetEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  presetLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  presetSub: {
    fontSize: 11,
    marginTop: 2,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  statLabel: {
    fontSize: 15,
  },
  statValue: {
    fontSize: 17,
    fontWeight: "700",
  },
  saveButton: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 24,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
  },
  dangerText: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },
  dangerButton: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  dangerButtonText: {
    fontSize: 15,
    fontWeight: "600",
  },
  appInfo: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 4,
  },
  appInfoText: {
    fontSize: 12,
  },
});
