import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { Text } from "react-native-paper";
import Header from "../../components/Header";
import { useRouter } from "expo-router";
import TitleHeader from "../../components/Titel";
import { TextInput, Button } from "react-native-paper";
import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { useTrips } from "../../Context/TripsContext";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function TravelForm() {
  const router = useRouter();
  const { trips, addTrip, updateTrip } = useTrips();
  const [where, setWhere] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [description, setDescription] = useState("");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState(null); // "from" | "to"
  const [tempDate, setTempDate] = useState(new Date());

  function openPicker(target) {
    // Pre-fill picker with already selected date or today
    const existing = target === "from" ? fromDate : toDate;
    if (existing) {
      const [d, m, y] = existing.split(".");
      setTempDate(new Date(+y, +m - 1, +d));
    } else {
      setTempDate(new Date());
    }
    setPickerTarget(target);
    setPickerVisible(true);
  }

  function handlePickerChange(event, date) {
    if (Platform.OS === "android") {
      setPickerVisible(false);
      if (event.type === "dismissed" || !date) return;
      applyDate(date);
    } else {
      if (date) setTempDate(date);
    }
  }

  function applyDate(date) {
    const formatted = date.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    if (pickerTarget === "from") setFromDate(formatted);
    else setToDate(formatted);
  }

  function handlePickerConfirm() {
    applyDate(tempDate);
    setPickerVisible(false);
  }

  function handlePickerCancel() {
    setPickerVisible(false);
  }

  const { id } = useLocalSearchParams();

  function onSave() {
    if (!where.trim() || !fromDate.trim() || !toDate.trim()) {
      alert("Please fill in all required fields: Where, From, and To.");
      return;
    }
    if (id) {
      updateTrip(id, { where, fromDate, toDate, description });
      router.push("/travel");
    } else {
      addTrip({
        id: Date.now().toString(),
        where,
        fromDate,
        toDate,
        description,
      });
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
    setWhere("");
    setFromDate("");
    setToDate("");
    setDescription("");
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
          <View style={styles.ticketHeader}>
            <Text style={styles.airline}>WAYRA Airways</Text>
            <Text style={styles.boarding}>BOARDING PASS</Text>
          </View>

          <View style={styles.ticketBody}>
            <View style={styles.ticketRow}>
              <Text style={styles.ticketLabel}>Where</Text>
              <TextInput
                mode="flat"
                value={where}
                onChangeText={setWhere}
                placeholder="e.g. Munich"
                placeholderTextColor="#c5bdb6"
                style={[styles.input, styles.inputTicket]}
                underlineColor="transparent"
              />
            </View>

            <View style={styles.ticketRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ticketLabel}>From</Text>
                <TouchableOpacity
                  onPress={() => openPicker("from")}
                  activeOpacity={0.7}
                >
                  <View
                    style={[styles.input, styles.inputTicket, styles.dateField]}
                  >
                    <Text
                      style={
                        fromDate ? styles.dateText : styles.datePlaceholder
                      }
                    >
                      {fromDate || "When?"}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.ticketLabel}>To</Text>
                <TouchableOpacity
                  onPress={() => openPicker("to")}
                  activeOpacity={0.7}
                >
                  <View
                    style={[styles.input, styles.inputTicket, styles.dateField]}
                  >
                    <Text
                      style={toDate ? styles.dateText : styles.datePlaceholder}
                    >
                      {toDate || "Till when?"}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {pickerVisible && (
              <View style={styles.pickerContainer}>
                {Platform.OS === "ios" && (
                  <View style={styles.pickerToolbar}>
                    <TouchableOpacity onPress={handlePickerCancel}>
                      <Text style={styles.pickerToolbarCancel}>Abbrechen</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handlePickerConfirm}>
                      <Text style={styles.pickerToolbarDone}>Fertig</Text>
                    </TouchableOpacity>
                  </View>
                )}
                <DateTimePicker
                  value={tempDate}
                  mode="date"
                  display={Platform.OS === "ios" ? "inline" : "default"}
                  onChange={handlePickerChange}
                  minimumDate={
                    pickerTarget === "to" && fromDate
                      ? (([d, m, y]) => new Date(+y, +m - 1, +d))(
                          fromDate.split("."),
                        )
                      : undefined
                  }
                  style={{ width: "100%" }}
                  themeVariant="light"
                />
              </View>
            )}

            <View style={styles.dashedSeparator} />

            <View style={styles.ticketRow}>
              <Text style={styles.ticketLabel}>Description</Text>
              <TextInput
                mode="flat"
                value={description}
                onChangeText={setDescription}
                placeholder="Notes, plans, things to do..."
                placeholderTextColor="#c5bdb6"
                style={[styles.input, styles.textarea, styles.inputTicket]}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.ticketFooter}>
              <View style={styles.actions}>
                <Button
                  mode="contained"
                  onPress={onSave}
                  style={[styles.button, styles.saveButton]}
                  labelStyle={styles.saveLabel}
                >
                  Save Trip ✈️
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
    backgroundColor: "#ffffff",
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
  /* Ticket styles */
  ticketHeader: {
    backgroundColor: "#023047",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    marginBottom: 8,
  },
  airline: { color: "#fff", fontWeight: "800", fontSize: 16 },
  boarding: { color: "#ffd166", fontSize: 12, marginTop: 2 },
  ticketBody: { paddingHorizontal: 6, paddingBottom: 6 },
  ticketRow: { marginBottom: 8 },
  ticketLabel: { color: "#6b5b4a", fontWeight: "700", marginBottom: 6 },
  inputTicket: {
    backgroundColor: "transparent",
    borderRadius: 6,
    height: 44,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderBottomColor: "#e6dfd6",
    paddingHorizontal: 6,
  },
  pickerContainer: {
    marginTop: 8,
    marginBottom: 4,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#f7f3f0",
    borderWidth: 1,
    borderColor: "#e6dfd6",
  },
  pickerToolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e6dfd6",
  },
  pickerToolbarCancel: {
    fontSize: 16,
    color: "#6b7280",
  },
  pickerToolbarDone: {
    fontSize: 16,
    color: "#023047",
    fontWeight: "700",
  },
  dateField: {
    justifyContent: "center",
    height: 44,
  },
  dateText: {
    fontSize: 15,
    color: "#1a1a2e",
    paddingHorizontal: 6,
  },
  datePlaceholder: {
    fontSize: 15,
    color: "#aaa",
    paddingHorizontal: 6,
  },
  dashedSeparator: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: "#e6dfd6",
    marginVertical: 10,
  },
  ticketFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  barcode: { width: 120, height: 36, backgroundColor: "#222", borderRadius: 4 },
  button: {
    minWidth: 110,
    height: 44,
    justifyContent: "center",
    borderRadius: 8,
    elevation: 2,
    paddingHorizontal: 12,
  },
  saveButton: {
    backgroundColor: "#023047",
    marginLeft: 8,
  },
  cancelButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e6dfd6",
    marginLeft: 8,
  },
  saveLabel: { color: "#ffffff", fontWeight: "700" },
  cancelLabel: { color: "#023047", fontWeight: "700" },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
});
