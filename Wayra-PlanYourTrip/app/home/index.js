import { View, Text, StyleSheet } from "react-native";
import Header from "../../components/Header";
import TitleHeader from "../../components/Titel";

export default function DetailHome() {
  return (
    <View>
      <Header title="Home" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    alignItems: "center",
    justifyContent: "center",
  },
});
