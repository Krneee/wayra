import { View, StyleSheet } from "react-native";
import Header from "../../components/Header";
import CountryCard from "../../components/CountryCard";
import { useTheme } from "../../Context/ThemeContext";

// Home tab: full-screen container holding the searchable country list.
export default function Home() {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Header title="Home" />
      <View style={styles.content}>
        <CountryCard />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
});
