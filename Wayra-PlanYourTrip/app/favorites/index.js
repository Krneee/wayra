import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import Header from "../../components/Header";
import { useWishlist } from "../../Context/WishlistContext";
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import Flag from "../../components/Flag";
import { Pressable } from "react-native";

export default function Favorites() {
  const { wishlist, toggleWishlist, isLoading } = useWishlist();

  return (
    <View style={styles.container}>
      <Header title="Wishlist" />
      {isLoading ? (
        <View style={styles.empty}>
          <ActivityIndicator size="large" color="#ccc" />
        </View>
      ) : wishlist.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={48} color="#ccc" />
          <Text style={styles.emptyText}>No countries saved yet</Text>
        </View>
      ) : (
        <FlatList
          data={wishlist}
          keyExtractor={(item) => item.name.common}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Link href={`/home/${item.name.common}`} asChild>
              <Pressable>
                <View style={styles.card}>
                  {/* Flag tries PNG first; if it fails (e.g. Afghanistan) it loads the SVG instead */}
                  <Flag
                    pngUrl={item.flags?.png}
                    svgUrl={item.flags?.svg}
                    style={styles.flag}
                  />
                  <TouchableOpacity
                    style={styles.heartBtn}
                    onPress={() => toggleWishlist(item)}
                  >
                    <Ionicons name="heart" size={20} color="#e53935" />
                  </TouchableOpacity>
                  <View style={styles.cardBody}>
                    <Text style={styles.name}>{item.name.common}</Text>
                    {item.region ? (
                      <Text style={styles.region}>{item.region}</Text>
                    ) : null}
                  </View>
                </View>
              </Pressable>
            </Link>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    fontSize: 15,
    color: "#aaa",
    fontWeight: "500",
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  card: {
    width: "100%",
    marginBottom: 16,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#ffffff",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  flag: {
    width: "100%",
    height: 120,
  },
  heartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderRadius: 20,
    padding: 4,
    zIndex: 10,
  },
  cardBody: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  name: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1a1a2e",
    letterSpacing: 0.2,
  },
  region: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
    fontWeight: "400",
  },
});
