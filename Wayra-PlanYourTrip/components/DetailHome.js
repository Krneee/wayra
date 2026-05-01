import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SearchBar } from "react-native-elements";
import TitleHeader from "./Titel";

export default function DetailHome() {
  const [isLoading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(
      "https://restcountries.com/v3.1/all?fields=name,capital,flags,currencies,languages,region",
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

  // filter data based on search input
  const filtered = data.filter((country) =>
    country.name.common.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View>
      <SearchBar
        placeholder="Search for a country..."
        containerStyle={styles.searchContainer}
        inputContainerStyle={styles.searchInputContainer}
        inputStyle={styles.searchInput}
        value={search}
        onChangeText={(text) => setSearch(text)}
      />
      <TitleHeader title="Explore the World" />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.name.common}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image
              source={{ uri: item.flags.png }}
              style={styles.flag}
              resizeMode="cover"
            />
            <View style={styles.cardBody}>
              <Text style={styles.name}>{item.name.common}</Text>
              {item.region ? (
                <Text style={styles.region}>{item.region}</Text>
              ) : null}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 16,
  },
  card: {
    flex: 1,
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
