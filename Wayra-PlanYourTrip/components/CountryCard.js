import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Pressable,
  ImageBackground,
} from "react-native";
import React, { useEffect, useState, useMemo } from "react";
import TitleHeader from "./Titel";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useWishlist } from "../Context/WishlistContext";
import { TouchableOpacity } from "react-native";
import { useTheme } from "../Context/ThemeContext";
import { useLanguage } from "../Context/LanguageContext";

// Fetches all countries from REST Countries API and renders a searchable, scrollable card list.
export default function CountryCard() {
  const [isLoading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [fetchError, setFetchError] = useState(false);
  const [search, setSearch] = useState("");
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { colors } = useTheme();
  const { t, language } = useLanguage();

  // Fetch Country data from REST Countries API 
  useEffect(() => {
    fetch(
      "https://restcountries.com/v3.1/all?fields=name,capital,flags,currencies,languages,region,cca2,cca3,translations",
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => setData(json))
      .catch((error) => {
        console.error(error);
        setFetchError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  // Filter and sort countries based on search query.
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data
      .filter(
        (country) => {
          const deName = country.translations?.deu?.common?.toLowerCase() ?? "";
          return (
            country.name.common.toLowerCase().includes(query) ||
            deName.includes(query) ||
            country.cca2?.toLowerCase() === query ||
            country.cca3?.toLowerCase() === query
          );
        },
      )
      // Sort exact matches to the top forexample, searching "de" would show Germany first (cca2: "DE") and then other matches like "Sweden".
      .sort((a, b) => {
        const aExact = a.name.common.toLowerCase() === query ? 0 : 1;
        const bExact = b.name.common.toLowerCase() === query ? 0 : 1;
        return aExact - bExact;
      });
  }, [data, search]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1a73e8" />
        <Text style={styles.loadingText}>{t("Countries are loading...")}</Text>
      </View>
    );
  }

  if (fetchError) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={[styles.loadingText, { color: "#b00" }]}>{t("Could not load countries. Check your connection.")}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <TitleHeader title="Explore the World" />
      <View style={[styles.searchWrapper, { backgroundColor: colors.card }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: colors.textPrimary }]}
          placeholder={t("Search for a country...")}
          placeholderTextColor={colors.textMuted}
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
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Link href={`/home/${item.name.common}`} asChild>
            <Pressable style={styles.pressable}>
              <ImageBackground
                source={{ uri: item.flags?.png }}
                style={styles.card}
                imageStyle={styles.cardImage}
                resizeMode="cover"
              >
                <TouchableOpacity
                  style={styles.heartBtn}
                  onPress={() => toggleWishlist(item)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isWishlisted(item.name.common) ? "heart" : "heart-outline"}
                    size={18}
                    color={isWishlisted(item.name.common) ? "#e53935" : "#fff"}
                  />
                </TouchableOpacity>

                <View style={styles.bottom}>
                  {item.region ? (
                    <View style={styles.regionPill}>
                      <Text style={styles.regionText} numberOfLines={1}>
                        {item.region}
                      </Text>
                    </View>
                  ) : null}
                  <View style={styles.overlay}>
                    <Text style={styles.name} numberOfLines={1}>
                      {language === "de" ? (item.translations?.deu?.common ?? item.name.common) : item.name.common}
                    </Text>
                    {item.capital?.[0] ? (
                      <Text style={styles.capital} numberOfLines={1}>
                        {item.capital[0]}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </ImageBackground>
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
  pressable: {
    marginBottom: 12,
  },
  card: {
    width: "100%",
    height: 200,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    overflow: "hidden",
    justifyContent: "flex-end",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
  },
  cardImage: {
    borderRadius: 16,
  },
  heartBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    padding: 6,
    zIndex: 10,
  },
  bottom: {},
  regionPill: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(0,0,0,0.48)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 8,
    marginBottom: 5,
  },
  regionText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.2,
  },
  overlay: {
    backgroundColor: "rgba(0,0,0,0.42)",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  name: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.1,
  },
  capital: {
    fontSize: 11,
    color: "rgba(255,255,255,0.78)",
    marginTop: 2,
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