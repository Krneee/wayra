import React, { useEffect, useState } from "react";
import Header from "../../components/Header";
import Flag from "../../components/Flag";
import { useLocalSearchParams, useRouter, Link } from "expo-router";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCityWishlist } from "../../Context/CityWishlistContext";
import { useVisited } from "../../Context/VisitedContext";
import { useTheme } from "../../Context/ThemeContext";
import { useLanguage } from "../../Context/LanguageContext";
import citiesData from "../../data/Countries_Cities.json";

// Fetches and displays detailed info for the country identified by the `id` route param.
export default function CountryDetail() {
  const { id, from } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const [country, setCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toggleVisitedCountry, isVisitedCountry } = useVisited();

  // Fetches detailed country data from REST Countries API based on the country name (id) passed in the URL. It uses fullText search to get an exact match. The data includes name, capital, flags, currencies, languages, region, population, and country codes. If the fetch fails or no country is found, it sets country to null. It also handles loading state while fetching data. The effect runs whenever the id changes (e.g. when navigating to a different country's detail page). An AbortController is used to cancel the fetch request if the component unmounts or if id changes before the fetch completes.
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    const q = encodeURIComponent(id);
    setLoading(true);
    fetch(
      `https://restcountries.com/v3.1/name/${q}?fullText=true&fields=name,capital,flags,currencies,languages,region,population,cca2,cca3,translations`,
      { signal: controller.signal },
    )
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (Array.isArray(json) && json.length) setCountry(json[0]);
        else setCountry(null);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error(err);
          setCountry(null);
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!country) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title={id} />
        <Text style={[styles.notFound, { color: colors.textPrimary }]}>{t("Country not found")}: {id}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Detail"
        leftButton={{ icon: "arrow-back", onPress: () => from === "favorites" ? router.push("/favorites") : router.back() }}
      />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <View style={styles.flagWrapper}>
          <Flag
            pngUrl={country.flags?.png}
            svgUrl={country.flags?.svg}
            style={styles.flag}
          />
          <TouchableOpacity
            style={styles.flagCheckBtn}
            onPress={() => toggleVisitedCountry(country.name.common)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isVisitedCountry(country.name.common) ? "checkmark-circle" : "checkmark-circle-outline"}
              size={26}
              color={isVisitedCountry(country.name.common) ? "#22c55e" : "#fff"}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {language === "de" ? (country.translations?.deu?.common ?? country.name.common) : country.name.common}
          </Text>
          <Text style={[styles.official, { color: colors.textSecondary }]}>
            {language === "de" ? (country.translations?.deu?.official ?? country.name.official) : country.name.official}
          </Text>

          <View style={styles.stats}>
            <View style={[styles.chip, { backgroundColor: colors.card }]}>
              <Text style={[styles.chipLabel, { color: colors.textMuted }]}>{t("Region")}</Text>
              <Text style={[styles.chipValue, { color: colors.textPrimary }]}>{country.region ?? "—"}</Text>
            </View>
            <View style={[styles.chip, { backgroundColor: colors.card }]}>
              <Text style={[styles.chipLabel, { color: colors.textMuted }]}>{t("Capital")}</Text>
              <Text style={[styles.chipValue, { color: colors.textPrimary }]}>
                {country.capital?.[0] ?? "—"}
              </Text>
            </View>
            <View style={[styles.chip, { backgroundColor: colors.card }]}>
              <Text style={[styles.chipLabel, { color: colors.textMuted }]}>{t("Population")}</Text>
              <Text style={[styles.chipValue, { color: colors.textPrimary }]}>
                {country.population ? country.population.toLocaleString() : "—"}
              </Text>
            </View>
          </View>

          <View style={styles.detailsRow}>
            <View style={styles.detailsCol}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{t("Currency")}</Text>
              <Text style={[styles.fieldValue, { color: colors.textPrimary }]}>
                {country.currencies
                  ? Object.keys(country.currencies).join(", ")
                  : "—"}
              </Text>
            </View>

            <View style={styles.detailsCol}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{t("Languages")}</Text>
              <Text style={[styles.fieldValue, { color: colors.textPrimary }]}>
                {country.languages
                  ? Object.values(country.languages).join(", ")
                  : "—"}
              </Text>
            </View>
          </View>
        </View>

        <CitiesSection countryName={country.name.common} cca2={country.cca2} router={router} />
      </ScrollView>
    </View>
  );
}

// Renders the city list for a given country, with wishlist and visited toggles per city.
function CitiesSection({ countryName, cca2, router }) {
  const { toggleCityWishlist, isCityWishlisted } = useCityWishlist();
  const { toggleVisitedCity, isVisitedCity } = useVisited();
  const { colors } = useTheme();
  const { t } = useLanguage();
  // Checks if city equals country
  const countryEntry = citiesData.data.find(
    (c) => (cca2 && c.iso2 === cca2) || c.country === countryName
  );
  // If no cities found for the country, show message
  const cities = countryEntry?.cities ?? [];
  if (!cities.length) {
    return (
      <View style={styles.citiesSection}>
        <Text style={[styles.citiesSectionTitle, { color: colors.textPrimary }]}>{t("Cities to Explore")}</Text>
        <View style={[styles.noCitiesBox, { backgroundColor: colors.card }]}>
          <Text style={[styles.noCitiesText, { color: colors.textMuted }]}>{t("No City data for non Touristic countries")}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.citiesSection}>
      <Text style={[styles.citiesSectionTitle, { color: colors.textPrimary }]}>{t("Cities to Explore")}</Text>
      {cities.map((city) => {
        const wishlisted = isCityWishlisted(city.name, countryName);
        return (
          <Pressable
            key={city.name}
            style={[styles.cityCard, { backgroundColor: colors.card }]}
            onPress={() =>
              router.push(
                `/city/${encodeURIComponent(city.name)}?country=${encodeURIComponent(countryName)}`,
              )
            }
          >
            {city.photo ? (
              <Image
                source={{ uri: city.photo }}
                style={styles.cityThumb}
                resizeMode="cover"
              />
            ) : null}
            <View style={styles.cityInfo}>
              <Text style={[styles.cityName, { color: colors.textPrimary }]}>{city.name}</Text>
              {city.category?.length > 0 && (
                <Text style={[styles.cityCategory, { color: colors.textSecondary }]}>
                  {city.category.join(" · ")}
                </Text>
              )}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity
                style={styles.cityVisitedBtn}
                onPress={(e) => {
                  e.stopPropagation();
                  toggleVisitedCity(city.name, countryName);
                }}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={isVisitedCity(city.name, countryName) ? "checkmark-circle" : "checkmark-circle-outline"}
                  size={20}
                  color={isVisitedCity(city.name, countryName) ? "#22c55e" : colors.textMuted}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cityHeartBtn}
                onPress={(e) => {
                  e.stopPropagation();
                  toggleCityWishlist({ ...city, country: countryName });
                }}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={wishlisted ? "heart" : "heart-outline"}
                  size={20}
                  color={wishlisted ? "#e53935" : colors.textMuted}
                />
              </TouchableOpacity>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  flagWrapper: {
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 25,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  flag: { width: "100%", height: 220, borderRadius: 14 },
  flagCheckBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    padding: 6,
  },

  info: { paddingHorizontal: 16, paddingTop: 12 },
  title: { fontSize: 24, fontWeight: "800" },
  official: { fontSize: 14, marginTop: 4 },

  stats: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  chipLabel: { fontSize: 11 },
  chipValue: { fontSize: 13, fontWeight: "700", marginTop: 2 },

  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  detailsCol: { flex: 1 },
  fieldLabel: { fontSize: 13, marginTop: 0 },
  fieldValue: { fontSize: 15, marginTop: 4, flexWrap: "wrap" },

  notFound: { padding: 16, fontSize: 16 },

  citiesSection: { paddingHorizontal: 16, marginTop: 20 },
  citiesSectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  cityCard: {
    flexDirection: "row",
    borderRadius: 14,
    marginBottom: 10,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },
  cityThumb: { width: 90, height: 90 },
  cityInfo: { flex: 1, padding: 10, justifyContent: "center" },
  cityName: { fontSize: 15, fontWeight: "700" },
  cityCategory: { fontSize: 12, marginTop: 3 },
  cityHeartBtn: { alignSelf: "center", paddingHorizontal: 12 },
  cityVisitedBtn: { alignSelf: "center", paddingHorizontal: 8, marginRight: 6 },

  noCitiesBox: {
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  noCitiesText: { fontSize: 14, textAlign: "center" },
});