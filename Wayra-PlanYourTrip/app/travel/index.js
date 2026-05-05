import { View, Text, StyleSheet } from "react-native";
import Header from "../../components/Header";
import { FAB } from "react-native-paper";
import { useRouter } from "expo-router";
import router from "expo-router";
import TitleHeader from "../../components/Titel";
import { useAsyncStorage } from "@react-native-async-storage/async-storage";

export default function Travel() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Header title="Travel" />
      <View style={styles.content}>
        <FAB
          style={styles.fab}
          icon="plus"
          label="Add Trip"
          color="#fff"
          onPress={() => router.push("/travelForm")}
        />
        <TitleHeader title="Your Trips" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: 10,
    top: 599,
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
  }
});