import { View, Text, StyleSheet } from "react-native";
import Header from "../../components/Header";

export default function Profile() {
  return (
    <View style={styles.container}>
      <Header title="Profile" />
      <View style={styles.content}>
        <Text style={styles.text}>This is the profile screen.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({

});