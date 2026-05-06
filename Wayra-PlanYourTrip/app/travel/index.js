import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import Header from "../../components/Header";
import { FAB, Icon } from "react-native-paper";
import { useRouter } from "expo-router";
import TitleHeader from "../../components/Titel";
import { useEffect, useState } from "react";
import { useTrips } from "../../Context/TripsContext";
import { IconButton } from "react-native-paper";
import { Alert } from "react-native";

export default function Travel() {
  const router = useRouter();
  const { trips, removeTrip } = useTrips();

  function confirmDelete(id) {
    Alert.alert("Delete Trip", "Are you sure you want to delete this trip?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => removeTrip(id) },
    ]);
  }

  return (
    <View style={styles.container}>
      <Header title="Travel" />
      <TitleHeader title="Your Trips" />
      <View style={styles.content}>
        <FlatList
          data={trips}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={styles.text}>No trips yet</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.tripItem}
              onPress={() => router.push(`/travelForm?id=${item.id}`)}
            >
              <Text style={styles.tripTitle}>{item.where}</Text>
              <Text style={styles.tripDates}>
                {item.fromDate} - {item.toDate}
              </Text>
              <Text style={styles.tripDescription}>{item.description}</Text>
              <IconButton icon="delete" size={25} onPress={() => confirmDelete(item.id)} style={styles.deleteButton} />
              <IconButton icon="pencil" size={25} onPress={() => router.push(`/travelForm?id=${item.id}`)} style={styles.editButton} />
            </TouchableOpacity>
          )}
        />
        <FAB
          style={styles.fab}
          icon="plus"
          label="Add Trip"
          color="#fff"
          onPress={() => router.push("/travelForm")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fbfbfd" },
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
    color: "#111827",
  },
  tripItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  tripTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f1724",
  },
  tripDates: {
    marginTop: 6,
    color: "#000000",
    fontSize: 13,
  },
  tripDescription: {
    marginTop: 8,
    color: "#6b7280",
    fontSize: 14,
  },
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
