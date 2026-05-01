import { View, Text, StyleSheet } from "react-native";
import Header from "../../components/Header";
import { FAB } from "react-native-paper";

export default function Travel() {
  return (
    <View style={styles.container}>
      <Header title="Travel" />
      <View style={styles.content}>
        <FAB
          style={styles.fab}
          small
          icon="plus"
          label="Add Trip"
          onPress={() => console.log("Add Trip")}
        />
        <Text style={styles.text}>This is the travel screen.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fab : {
    position: 'absolute',
    margin: 16,
    right: -7,
    top: 580,
  }
});