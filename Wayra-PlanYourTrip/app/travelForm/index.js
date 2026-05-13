import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Text } from "react-native-paper";
import Header from "../../components/Header";
import { useRouter } from "expo-router";
import TitleHeader from "../../components/Titel";
import { TextInput, Button } from "react-native-paper";
import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { useTrips } from "../../Context/TripsContext";
import { useWishlist } from "../../Context/WishlistContext";
import { useCityWishlist } from "../../Context/CityWishlistContext";
import { useVisited } from "../../Context/VisitedContext";
import { Modal, FlatList } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTheme } from "../../Context/ThemeContext";
import { useLanguage } from "../../Context/LanguageContext";

export default function TravelForm() {
  const router = useRouter();
  const { trips, addTrip, updateTrip } = useTrips();
  const { colors } = useTheme();
  const { t } = useLanguage();
  // Form state: destination and dates
  const [where, setWhere] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [description, setDescription] = useState("");
  // Favorites modal state
  const [favModalVisible, setFavModalVisible] = useState(false);
  const [favTab, setFavTab] = useState("countries");
  const { wishlist, toggleWishlist } = useWishlist();
  const { cityWishlist, toggleCityWishlist } = useCityWishlist();
  const {
    addVisitedCountry,
    addVisitedCity,
    removeVisitedCountry,
    removeVisitedCity,
  } = useVisited();

  const [postSaveModalVisible, setPostSaveModalVisible] = useState(false);
  const [postMarkVisited, setPostMarkVisited] = useState(false);
  const [savedWhere, setSavedWhere] = useState("");
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState(null); // "from" | "to"
  const [tempDate, setTempDate] = useState(new Date());

  function openPicker(target) {
    // Open the date picker and prefill with existing date (or today)
    const existing = target === "from" ? fromDate : toDate;
    if (existing) {
      // existing date is in format "dd.mm.yyyy"
      const [d, m, y] = existing.split(".");
      setTempDate(new Date(+y, +m - 1, +d));
    } else {
      // default to today if no existing date
      setTempDate(new Date());
    }
    setPickerTarget(target);
    setPickerVisible(true);
  }

  function handlePickerChange(event, date) {
    // On Android, the picker is a modal that closes on selection, so we apply immediately
    if (Platform.OS === "android") {
      setPickerVisible(false);
      if (event.type === "dismissed" || !date) return;
      applyDate(date);
    } else {
      // On iOS the picker is inline; keep a temp date until confirmed
      if (date) setTempDate(date);
    }
  }

  function applyDate(date) {
    // Format date as "dd.mm.yyyy" and store it in the correct field (from or to)
    const formatted = date.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    if (pickerTarget === "from") setFromDate(formatted);
    else setToDate(formatted);
  }

  function handlePickerConfirm() {
    // Apply the temporarily selected date (iOS 'Done' button)
    applyDate(tempDate);
    setPickerVisible(false); // Close the picker
  }

  function handlePickerCancel() {
    // Just close the picker without applying changes
    setPickerVisible(false); // Close the picker
  }

  const { id } = useLocalSearchParams();

  function onSave() {
    // Basic validation
    if (!where.trim() || !fromDate.trim() || !toDate.trim()) {
      Alert.alert(t("Error"), t("Please fill in all required fields: Where, From, and To."));
      return;
    }

    // Validate that the start date is not after the end date.
    const [fd, fm, fy] = fromDate.split(".");
    const [td, tm, ty] = toDate.split(".");
    if (new Date(+fy, +fm - 1, +fd) > new Date(+ty, +tm - 1, +td)) {
      Alert.alert(t("Error"), t("The start date cannot be later than the end date."));
      return;
    }

    if (id) {
      // Editing an existing trip: update and navigate back
      updateTrip(id, { where, fromDate, toDate, description });
      router.push("/travel");
      return;
    }

    // Show confirmation modal — trip is only saved when the user confirms
    setSavedWhere(where);
    setPostSaveModalVisible(true);
  }

  // Clears all form fields and resets date picker state to defaults.
  function resetForm() {
    setWhere("");
    setFromDate("");
    setToDate("");
    setDescription("");
    setPickerVisible(false);
    setPickerTarget(null);
    setTempDate(new Date());
    setFavModalVisible(false);
  }

  // Resets form fields to the last-persisted values of the currently edited trip.
  function resetFormToSavedTrip() {
    const trip = trips.find((t) => t.id === id);
    if (!trip) {
      resetForm();
      return;
    }
    setWhere(trip.where);
    setFromDate(trip.fromDate);
    setToDate(trip.toDate);
    setDescription(trip.description);
    setPickerVisible(false);
    setPickerTarget(null);
    setTempDate(new Date());
    setFavModalVisible(false);
  }

  // After saving, it navigates back to the trip list and resets the form. 
  function finishAndNavigate() {
    // Save the trip only now that the user has confirmed
    addTrip({
      id: Date.now().toString(),
      where,
      fromDate,
      toDate,
      description,
    });
    setPostSaveModalVisible(false);
    setPostMarkVisited(false);
    setSavedWhere("");
    setFavModalVisible(false);
    router.push("/travel");
    // reset form
    resetForm();
  }

  // Mark the destination as visited and remove from wishlist
  function handleRemoveAndMarkVisited() {
    if (!savedWhere) return;
    if (savedWhere.includes(", ")) {
      // Destination is in format "City, Country"
      const [cityName, countryName] = savedWhere
        .split(", ")
        .map((s) => s.trim());
      const exists = cityWishlist.some(
        (c) => c.name === cityName && c.country === countryName,
      );
      if (exists) toggleCityWishlist({ name: cityName, country: countryName });
      // Also mark the city as visited
      addVisitedCity(cityName, countryName);
    } else {
      const exists = wishlist.some(
        (c) => c.name && c.name.common === savedWhere,
      );
      if (exists) toggleWishlist({ name: { common: savedWhere } });
      // Mark the country as visited
      addVisitedCountry(savedWhere);
    }
    finishAndNavigate();
  }

  function handleMarkVisitedKeep() {
    if (!savedWhere) return finishAndNavigate();
    // Mark as visited but keep in favourites
    // If the destination contains a comma, we treat it as "City, Country"
    if (savedWhere.includes(", ")) {
      const [cityName, countryName] = savedWhere
        .split(", ")
        .map((s) => s.trim());
      // Mark visited but keep in favourites
      addVisitedCity(cityName, countryName);
    } else {
      addVisitedCountry(savedWhere);
    }
    finishAndNavigate();
  }

  // When switching to "new trip" mode (no id), ensure the form is empty.
  useEffect(() => {
    if (!id) {
      resetForm();
    }
  }, [id]);

  // loads trip data into form fields when editing an existing trip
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
    // Navigate back without saving.
    // For edits, restore saved values. For new entries, clear the form.
    if (id) resetFormToSavedTrip();
    else resetForm();
    router.push("/travel");
  }

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <Header
        title="Travel Form"
      />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { flexGrow: 1, paddingBottom: Platform.OS === "ios" ? 160 : 260, backgroundColor: colors.background },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <TitleHeader title="Plan Your Trip" />

        <View style={styles.formCard}>
          <View style={styles.ticketHeader}>
            <Text style={styles.airline}>{t("WAYRA Airways")}</Text>
            <Text style={styles.boarding}>{t("BOARDING PASS")}</Text>
          </View>

          <View style={styles.ticketBody}>
            <View style={styles.ticketRow}>
              <Text style={styles.ticketLabel}>{t("Where")}</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setFavModalVisible(true)}
              >
                <View
                  style={[styles.input, styles.inputTicket, styles.whereField]}
                >
                  <Text
                    style={where ? styles.whereText : styles.wherePlaceholder}
                  >
                    {where || t("Choose from favourites...")}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            <View style={styles.ticketRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ticketLabel}>{t("From")}</Text>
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
                      {fromDate || t("When?")}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.ticketLabel}>{t("To")}</Text>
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
                      {toDate || t("Till when?")}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
            {/* Date picker modal (Android) or inline (iOS) */}
            {pickerVisible && (
              <View style={styles.pickerContainer}>
                {Platform.OS === "ios" && (
                  <View style={styles.pickerToolbar}>
                    <TouchableOpacity onPress={handlePickerCancel}>
                      <Text style={styles.pickerToolbarCancel}>{t("Cancel")}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handlePickerConfirm}>
                      <Text style={styles.pickerToolbarDone}>{t("Done")}</Text>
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
                      ? (([d, m, y]) => new Date(+y, +m - 1, +d))(fromDate.split("."))
                      : undefined
                  }
                  maximumDate={
                    pickerTarget === "from" && toDate
                      ? (([d, m, y]) => new Date(+y, +m - 1, +d))(toDate.split("."))
                      : undefined
                  }
                  style={{ width: "100%" }}
                  themeVariant="light"
                />
              </View>
            )}

            <View style={styles.dashedSeparator} />

            <View style={styles.ticketRow}>
              <Text style={styles.ticketLabel}>{t("Description")}</Text>
              <TextInput
                mode="flat"
                value={description}
                onChangeText={setDescription}
                  placeholder={t("Notes, plans, things to do...")}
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
                  {t("Cancel")}
                </Button>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Post-save modal: ask to remove from favourites or mark as visited */}
      <Modal
        visible={postSaveModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setPostSaveModalVisible(false);
          setPostMarkVisited(false);
          setSavedWhere("");
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { padding: 16, backgroundColor: colors.card }]}>
            <Text style={{ fontWeight: "700", fontSize: 16, marginBottom: 8, color: colors.textPrimary }}>
              {t("Save trip?")}
            </Text>
              <Text style={{ color: colors.textSecondary, marginBottom: 12 }}>
                {t("Do you want to remove")} {savedWhere} {t("from your favourites or mark it as visited?")}
              </Text>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  const newVal = !postMarkVisited;
                  setPostMarkVisited(newVal);
                  // apply immediately so the UI (checkmark in city detail) updates
                  if (!savedWhere) return;
                  // If the destination contains a comma, we treat it as "City, Country"
                  if (savedWhere.includes(", ")) {
                    const [cityName, countryName] = savedWhere
                      .split(", ")
                      .map((s) => s.trim());
                    if (newVal) addVisitedCity(cityName, countryName);
                    else removeVisitedCity(cityName, countryName);
                  } else {
                    if (newVal) addVisitedCountry(savedWhere);
                    // If user toggles off "mark as visited", we remove from visited list but do not add back to favourites
                    else removeVisitedCountry(savedWhere);
                  }
                }}
                style={{ marginRight: 10 }}
              >
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 4,
                    borderWidth: 1,
                    borderColor: "#ccc",
                    backgroundColor: postMarkVisited ? "#023047" : "#fff",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                />
              </TouchableOpacity>
              <Text style={{ color: colors.textPrimary }}>{t("Mark as visited (keep)")}</Text>
            </View>

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                onPress={handleRemoveAndMarkVisited}
                style={[styles.modalButton, styles.warningButton]}
                activeOpacity={0.85}
              >
                <Text style={styles.modalButtonText}>
                  {t("As visited & remove from favourites")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  if (postMarkVisited) handleMarkVisitedKeep();
                  else finishAndNavigate();
                }}
                style={[styles.modalButton, styles.primaryButton]}
                activeOpacity={0.85}
              >
                <Text style={styles.modalButtonText}>{t("Done")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setPostSaveModalVisible(false);
                  setPostMarkVisited(false);
                  setSavedWhere("");
                }}
                style={[styles.modalButton, styles.destructiveButton]}
                activeOpacity={0.85}
              >
                <Text style={styles.modalButtonText}>{t("Cancel")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      

      {/* Favorites modal */}
      <Modal
        visible={favModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFavModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setFavTab("countries")}>
                <Text
                  style={[
                    styles.modalTab,
                    { color: colors.textSecondary },
                    favTab === "countries" && [styles.modalTabActive, { color: colors.textPrimary }],
                  ]}
                >
                  {t("Countries")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFavTab("cities")}>
                <Text
                  style={[
                    styles.modalTab,
                    { color: colors.textSecondary },
                    favTab === "cities" && [styles.modalTabActive, { color: colors.textPrimary }],
                  ]}
                >
                  {t("Cities")}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFavModalVisible(false)}>
                <Text style={styles.modalClose}>{t("Close")}</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={favTab === "countries" ? wishlist : cityWishlist}
              keyExtractor={(item, idx) =>
                favTab === "countries"
                  ? item.name.common
                  : `${item.name}-${item.country}`
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.favRow}
                  activeOpacity={0.8}
                  onPress={() => {
                    const val =
                      favTab === "countries"
                        ? item.name.common
                        : `${item.name}, ${item.country}`;
                    setWhere(val);
                    setFavModalVisible(false);
                  }}
                >
                  <Text style={[styles.favText, { color: colors.textPrimary }]} numberOfLines={1}>
                    {favTab === "countries"
                      ? item.name.common
                      : `${item.name}, ${item.country}`}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
  whereField: {
    justifyContent: "center",
    height: 44,
  },
  whereText: { fontSize: 15, color: "#1a1a2e", paddingHorizontal: 6 },
  wherePlaceholder: { fontSize: 15, color: "#aaa", paddingHorizontal: 6 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalCard: {
    height: "50%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  modalTab: { fontSize: 16, color: "#6b7280", fontWeight: "700" },
  modalTabActive: { color: "#023047" },
  modalClose: { color: "#ef4444", fontWeight: "700" },
  favRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0edea",
  },
  favText: { fontSize: 15, color: "#111" },
  modalPostCard: {
    padding: 12,
  },
  modalButtonsRow: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },
  modalButton: {
    width: "92%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  destructiveButton: { backgroundColor: "#ef4444" },
  warningButton: { backgroundColor: "#f59e0b" },
  primaryButton: { backgroundColor: "#023047" },
  modalButtonText: { color: "#fff", fontWeight: "800", fontSize: 14, letterSpacing: 0.2 },
});
