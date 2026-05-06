import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Text } from "react-native-paper";
import Header from "../../components/Header";
import { useRouter } from "expo-router";
import TitleHeader from "../../components/Titel";
import { TextInput, Button } from "react-native-paper";
import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { useTrips } from "../../Context/TripsContext";

export default function TravelForm() {
  const router = useRouter();
  const { trips, addTrip, updateTrip } = useTrips();
  const [where, setWhere] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [description, setDescription] = useState("");

  const { id } = useLocalSearchParams();

  function onSave() {
    if(!where.trim() || !fromDate.trim() || !toDate.trim()) {
      alert("Please fill in all required fields: Where, From, and To.");
      return;
    }
    if (id) {
      updateTrip(id, { where, fromDate, toDate, description });
      router.push("/travel");
    } else {
      addTrip({ id: Date.now().toString(), where, fromDate, toDate, description });
      router.push("/travel");
    }
  }

  useEffect(() => {
    if (id && trips.length) {
      const trip = trips.find((t) => t.id === id);
      if (trip) {
        setWhere(trip.where);
        setFromDate(trip.fromDate);
        setToDate(trip.toDate);
        setDescription(trip.description);
      }
    }
  }, [id, trips]);


  function onCancel() {
    router.push("/travel");
  }

  return (
    <View style={styles.page}>
      <Header
        title="Travel Form"
        leftButton={{
          icon: "arrow-back",
          onPress: () => router.push("/travel"),
        }}
      />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { flexGrow: 1, paddingBottom: Platform.OS === "ios" ? 160 : 260 },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <TitleHeader title="Plan Your Trip" />

        <View style={styles.formCard}>
          <Text style={styles.label}>Where</Text>
          <TextInput
            mode="flat"
            value={where}
            onChangeText={setWhere}
            placeholder="For example, Munich"
            style={styles.input}
            underlineColor="#8b7b8f"
          />

          <Text style={styles.label}>From</Text>
          <TextInput
            mode="flat"
            value={fromDate}
            onChangeText={setFromDate}
            placeholder="For example, 10.05.2026"
            style={styles.input}
          />

          <Text style={styles.label}>To</Text>
          <TextInput
            mode="flat"
            value={toDate}
            onChangeText={setToDate}
            placeholder="For example, 30.06.2026"
            style={styles.input}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            mode="flat"
            value={description}
            onChangeText={setDescription}
            placeholder="For example, a plan for the trip, things to do, etc."
            style={[styles.input, styles.textarea]}
            multiline
            numberOfLines={6}
            blurOnSubmit={false}
            returnKeyType="done"
          />

          <View style={styles.actions}>
            <Button
              mode="contained"
              onPress={onSave}
              style={[styles.button, styles.saveButton]}
              labelStyle={styles.saveLabel}
            >
              Save
            </Button>
            <Button
              mode="contained"
              onPress={onCancel}
              style={[styles.button, styles.cancelButton]}
              labelStyle={styles.cancelLabel}
            >
              Cancel
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fbfbfd" },
  container: {
    padding: 18,
    paddingBottom: 40,
  },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  label: {
    marginTop: 10,
    marginBottom: 6,
    color: "#6b7280",
    fontWeight: "600",
    fontSize: 13,
  },
  input: {
    backgroundColor: "#efe8f2",
    borderRadius: 10,
    height: 52,
    paddingHorizontal: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  textarea: {
    height: 140,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  button: {
    flex: 1,
    height: 44,
    justifyContent: "center",
    borderRadius: 10,
    elevation: 2,
  },
  saveButton: {
    backgroundColor: "#cfeffb",
    marginRight: 8,
  },
  cancelButton: {
    backgroundColor: "#d8d3d1",
  },
  saveLabel: { color: "#0f1724", fontWeight: "700" },
  cancelLabel: { color: "#4a463f", fontWeight: "700" },
});
