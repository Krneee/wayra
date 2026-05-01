import { View, Text, StyleSheet, Image, FlatList } from "react-native";
import Header from "../../components/Header";
import TitleHeader from "../../components/Titel";
import DetailHome from "../../components/DetailHome";
import { SearchBar } from "react-native-elements";

export default function Home() {




  return (
    <View>
      <Header title="Home" />
      <FlatList
        data={[{ key: "Explore the World" }]}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <DetailHome title={item.key} image={item.image} />
        )}
      />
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
