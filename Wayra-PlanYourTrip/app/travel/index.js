import { View, Text, StyleSheet } from "react-native";
import Header from "../../components/Header";

export default function Travel() {
  return (
    <View style={styles.container}>
      <Header title="Travel" />
      <View style={styles.content}>
        <Text style={styles.text}>This is the travel screen.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({

});