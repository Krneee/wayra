import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Linking,
} from "react-native";
import Header from "../../components/Header";
import { FAB } from "react-native-paper";
import { useRouter } from "expo-router";
import TitleHeader from "../../components/Titel";
import { useEffect, useState } from "react";
import { useTrips } from "../../Context/TripsContext";
import { IconButton } from "react-native-paper";
import { Alert } from "react-native";
import { useTheme } from "../../Context/ThemeContext";
import { useLanguage } from "../../Context/LanguageContext";

// Simple barcode renderer: series of white bars on dark background.
function Barcode({ width = 80, height = 80, url = "https://rb.gy/jgqaqe" }) {
  // Plain QR image (no decorative barcode styling). Tappable to open URL.
  const size = Math.max(56, Math.round(Math.min(width, height * 0.9)));
  const genSize = size * 4; // request higher pixel density for clarity
  const qrUri = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
    url
  )}&size=${genSize}x${genSize}&margin=6`;

  return (
    
    <TouchableOpacity onPress={() => Linking.openURL(url).catch(() => {})} accessibilityRole="button" accessibilityLabel="Open link">
      <Image source={{ uri: qrUri }} style={{ width: size, height: size, borderRadius: 6 }} resizeMode="contain" />
    </TouchableOpacity>
  );
}

// Trips screen: renders all saved trips as boarding-pass cards with edit and delete actions.
export default function Travel() {
  const router = useRouter();
  const { trips, removeTrip } = useTrips();
  const { colors } = useTheme();
  const { t } = useLanguage();

  function confirmDelete(id) {
    // Show confirmation alert before deleting a trip
    Alert.alert(t("Delete Trip"), t("Are you sure you want to delete this trip?"), [
      { text: t("Cancel"), style: "cancel" },
      { text: t("Delete"), style: "destructive", onPress: () => removeTrip(id) },
    ]);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t("Trips")} />
      <TitleHeader title={t("My Trips")} />
      <View style={styles.content}>
        <FlatList
          data={trips}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={[styles.text, { color: colors.textSecondary }]}>{t("No trips yet")}</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.tripItem}
              onPress={() => router.push(`/travelForm?id=${item.id}`)}
            >
              <View style={styles.ticketHeader}>
                <Text style={styles.airline}>{t("WAYRA")}</Text>
                {/* If the destination is too long, it will truncate with an ellipsis at the end. */}
                <Text style={styles.ticketDest} numberOfLines={1} ellipsizeMode="tail">✈️ {item.where}</Text>
                <Text style={styles.boardingSmall}>{t("BOARDING PASS")}</Text>
              </View>

              <View style={styles.ticketBody}>
                <View style={styles.ticketRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ticketLabel}>{t("FROM")}</Text>
                    <Text style={styles.ticketValue}>{item.fromDate}</Text>
                  </View>
                  <View style={{ width: 12 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ticketLabel}>{t("TO")}</Text>
                    <Text style={styles.ticketValue}>{item.toDate}</Text>
                  </View>
                </View>

                <View style={styles.dashedSeparator} />

                <Text style={styles.tripDescription} numberOfLines={2}>
                  {item.description}
                </Text>

                <View style={styles.ticketFooter}>
                  <Barcode width={100} height={28} />
                  <View style={styles.footerActions}>
                    <IconButton
                      icon="pencil"
                      size={20}
                      onPress={() => router.push(`/travelForm?id=${item.id}`)}
                      style={styles.iconButton}
                    />
                    <IconButton
                      icon="delete"
                      size={20}
                      onPress={() => confirmDelete(item.id)}
                      style={styles.iconButton}
                    />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
        <FAB
          style={styles.fab}
          icon="plus"
          label={t("Add Trip ✈️")}
          color="#fff"
          onPress={() => router.push("/travelForm")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  content: { flex: 1, padding: 18, paddingBottom: 120 },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 20,
    backgroundColor: "#0f1724",
    borderRadius: 28,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    paddingHorizontal: 14,
    height: 56,
    justifyContent: "center",
    zIndex: 1000,
  },
  text: {
    marginTop: 16,
    marginHorizontal: 16,
    color: "#023047",
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#ffd166",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    shadowColor: "#ffd166",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 3,
  },
  badgeText: { fontSize: 22 },
  tripItem: {
    flexDirection: "column",
    alignItems: "stretch",
    backgroundColor: "#ffffff",
    borderRadius: 14,
    marginVertical: 12,
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: "rgba(2,48,71,0.05)",
    shadowColor: "#001219",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.28,
    shadowRadius: 30,
    elevation: 12,
    overflow: "hidden",
  },
  tripContent: { flex: 1 },
  tripTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#023047",
  },
  tripDates: {
    marginTop: 4,
    color: "#ff7b00",
    fontSize: 13,
  },
  tripDescription: {
    marginTop: 6,
    color: "#6b7280",
    fontSize: 13,
  },
  /* Ticket styles */
  ticketHeader: {
    backgroundColor: "#023047",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#001219",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
  airline: { color: "#ffd166", fontWeight: "800", fontSize: 14 },
  ticketDest: { color: "#fff", fontWeight: "800", fontSize: 16, flex: 1, marginHorizontal: 8 },
  boardingSmall: { color: "rgba(255,209,102,0.9)", fontSize: 11 },
  ticketBody: {
    padding: 12,
    backgroundColor: "#fff",
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  ticketRow: { flexDirection: "row", marginBottom: 8 },
  ticketLabel: { fontSize: 11, color: "#6b5b4a", fontWeight: "700" },
  ticketValue: { fontSize: 13, color: "#023047", fontWeight: "800" },
  dashedSeparator: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: "#e6dfd6",
    marginVertical: 8,
  },
  ticketFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  barcodeSmall: {
    width: 90,
    height: 26,
    backgroundColor: "#222",
    borderRadius: 4,
  },
  barcodeContainer: {
    backgroundColor: "#111",
    borderRadius: 4,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  footerActions: { flexDirection: "row", alignItems: "center" },
  actionButtons: { justifyContent: "center", alignItems: "center" },
  iconButton: { backgroundColor: "transparent", margin: 0, padding: 4 },
  emptyContainer: { padding: 24, alignItems: "center" },
  emptyText: { color: "#6b7280" },

  deleteButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "transparent",
  },
  editButton: {
    position: "absolute",
    top: 8,
    right: 48,
    backgroundColor: "transparent",
  },

  // small helpers
  separator: { height: 8 },
  listPadding: { paddingBottom: 120 },
});
