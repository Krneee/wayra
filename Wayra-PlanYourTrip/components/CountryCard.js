import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Pressable,
} from "react-native";
import React, { useEffect, useState } from "react";
import TitleHeader from "./Titel";
import Flag from "./Flag"; // PNG-first flag renderer; falls back to SVG when PNG fails
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useWishlist } from "../Context/WishlistContext";
import { TouchableOpacity } from "react-native";

export default function CountryCard() {
  const [isLoading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const { toggleWishlist, isWishlisted } = useWishlist();

  useEffect(() => {
    fetch(
      "https://restcountries.com/v3.1/all?fields=name,capital,flags,currencies,languages,region,cca2,cca3",
    )
      .then((response) => response.json())
      .then((json) => setData(json))
      .catch((error) => console.error(error))
      .finally(() => setLoading(false));
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1a73e8" />
        <Text style={styles.loadingText}>Länder werden geladen...</Text>
      </View>
    );
  }

  // filter and sort: exact matches first, then partial matches
  // also matches ISO codes: "US" → United States, "USA" → United States
  const q = search.trim().toLowerCase();
  const filtered = data
    .filter((country) =>
      country.name.common.toLowerCase().includes(q) ||
      country.cca2?.toLowerCase() === q ||
      country.cca3?.toLowerCase() === q
    )
    .sort((a, b) => {
      const aExact = a.name.common.toLowerCase() === q ? 0 : 1;
      const bExact = b.name.common.toLowerCase() === q ? 0 : 1;
      return aExact - bExact;
    });

  return (
    <View style={{ flex: 1 }}>
      <TitleHeader title="Explore the World" />
      <View style={styles.searchWrapper}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search for a country..."
          placeholderTextColor="#aaa"
          value={search}
          onChangeText={(text) => setSearch(text)}
          clearButtonMode="while-editing"
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          spellCheck={false}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.name.common}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
                  <Ionicons
                    name={
                      isWishlisted(item.name.common) ? "heart" : "heart-outline"
                    }
                    size={20}
                    color={isWishlisted(item.name.common) ? "#e53935" : "#ccc"}
                  />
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
    </View>
  );
}

const styles = StyleSheet.create({
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 40,
    marginTop: 4,
    paddingHorizontal: 14,
    borderRadius: 50,
    backgroundColor: "#fff",
    height: 46,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  searchIcon: {
    fontSize: 15,
    marginRight: 8,
    color: "#aaa",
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
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#1a1a2e",
    fontWeight: "500",
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 32,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 16,
  },
  card: {
    width: "100%",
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
    aspectRatio: 3 / 2,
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: "#888",
    fontWeight: "500",
  },
});
