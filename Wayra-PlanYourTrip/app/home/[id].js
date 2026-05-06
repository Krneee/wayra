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
import citiesData from "../../data/Countries_Cities.json";

export default function CountryDetail() {
  const { id, from } = useLocalSearchParams();
  const router = useRouter();
  const [country, setCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toggleVisitedCountry, isVisitedCountry } = useVisited();


  useEffect(() => {
    if (!id) return;
    const q = encodeURIComponent(id);
    setLoading(true);
    fetch(
      // Fetching the country data by name so we can get all the details, including cca2 for better city matching
      `https://restcountries.com/v3.1/name/${q}?fullText=true&fields=name,capital,flags,currencies,languages,region,population,cca2,cca3`,
    )
      .then((res) => res.json())
      .then((json) => {
        if (Array.isArray(json) && json.length) setCountry(json[0]);
        else setCountry(null);
      })
      .catch((err) => {
        console.error(err);
        setCountry(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!country) {
    return (
      <View style={styles.container}>
        <Header title={id} />
        <Text style={styles.notFound}>Country not found: {id}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
          <Text style={styles.title}>{country.name.common}</Text>
          <Text style={styles.official}>{country.name.official}</Text>

          <View style={styles.stats}>
            <View style={styles.chip}>
              <Text style={styles.chipLabel}>Region</Text>
              <Text style={styles.chipValue}>{country.region ?? "—"}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipLabel}>Capital</Text>
              <Text style={styles.chipValue}>
                {country.capital?.[0] ?? "—"}
              </Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipLabel}>Population</Text>
              <Text style={styles.chipValue}>
                {country.population ? country.population.toLocaleString() : "—"}
              </Text>
            </View>
          </View>

          <View style={styles.detailsRow}>
            <View style={styles.detailsCol}>
              <Text style={styles.fieldLabel}>Currency</Text>
              <Text style={styles.fieldValue}>
                {country.currencies
                  ? Object.keys(country.currencies).join(", ")
                  : "—"}
              </Text>
            </View>

            <View style={styles.detailsCol}>
              <Text style={styles.fieldLabel}>Languages</Text>
              <Text style={styles.fieldValue}>
                {country.languages
                  ? Object.values(country.languages).join(", ")
                  : "—"}
              </Text>
            </View>
          </View>
        </View>

        {/* Cities section */}
        <CitiesSection countryName={country.name.common} cca2={country.cca2} router={router} />

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F8FA" },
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
  title: { fontSize: 24, fontWeight: "800", color: "#0f1724" },
  official: { fontSize: 14, color: "#6b7280", marginTop: 4 },

  stats: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  chip: {
    backgroundColor: "#fff",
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
  chipLabel: { fontSize: 11, color: "#9ca3af" },
  chipValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0f1724",
    marginTop: 2,
  },

  details: { marginTop: 12, backgroundColor: "transparent" },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  detailsCol: { flex: 1 },
  fieldLabel: { fontSize: 13, color: "#6b7280", marginTop: 0 },
  fieldValue: {
    fontSize: 15,
    color: "#111827",
    marginTop: 4,
    flexWrap: "wrap",
  },

  notFound: { padding: 16, fontSize: 16, color: "#b00" },
  backButton: {
    padding: 10,
    backgroundColor: "#ddd",
    borderRadius: 5,
    margin: 10,
  },
  backText: { fontSize: 16, color: "#000" },

  // Cities section
  citiesSection: { paddingHorizontal: 16, marginTop: 20 },
  citiesSectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f1724",
    marginBottom: 12,
  },
  cityCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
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
  cityName: { fontSize: 15, fontWeight: "700", color: "#0f1724" },
  cityCategory: { fontSize: 12, color: "#6b7280", marginTop: 3 },
  cityHeartBtn: { alignSelf: "center", paddingHorizontal: 12 },
  cityVisitedBtn: { alignSelf: "center", paddingHorizontal: 8, marginRight: 6 },

  noCitiesBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  noCitiesText: { fontSize: 14, color: "#9ca3af", textAlign: "center" },
});



// Component for the cities section in the country detail screen
function CitiesSection({ countryName, cca2, router }) {
  const { toggleCityWishlist, isCityWishlisted } = useCityWishlist();
  const { toggleVisitedCity, isVisitedCity } = useVisited();
  const countryEntry = citiesData.data.find(
    (c) => (cca2 && c.iso2 === cca2) || c.country === countryName
  );
  const cities = countryEntry?.cities ?? [];

  if (!cities.length) {
    return (
      <View style={styles.citiesSection}>
        <Text style={styles.citiesSectionTitle}>Cities to Explore</Text>
        <View style={styles.noCitiesBox}>
          <Text style={styles.noCitiesText}>No City data for non Touristic countries</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.citiesSection}>
      <Text style={styles.citiesSectionTitle}>Cities to Explore</Text>
      {cities.map((city) => {
        const wishlisted = isCityWishlisted(city.name, countryName);
        return (
          <Pressable
            key={city.name}
            style={styles.cityCard}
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
              <Text style={styles.cityName}>{city.name}</Text>
              {city.category?.length > 0 && (
                <Text style={styles.cityCategory}>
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
                  color={isVisitedCity(city.name, countryName) ? "#22c55e" : "#9ca3af"}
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
                  color={wishlisted ? "#e53935" : "#9ca3af"}
                />
              </TouchableOpacity>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
