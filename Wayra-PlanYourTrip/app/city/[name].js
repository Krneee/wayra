import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Pressable,
  Linking,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Header from "../../components/Header";
import { Ionicons } from "@expo/vector-icons";
import { useCityWishlist } from "../../Context/CityWishlistContext";
import { useVisited } from "../../Context/VisitedContext";
import { useTheme } from "../../Context/ThemeContext";
import { useLanguage } from "../../Context/LanguageContext";
import citiesData from "../../data/Countries_Cities.json";

const WMO_CODES = {
  0: { label: "Clear sky", icon: "sunny-outline" },
  1: { label: "Mainly clear", icon: "sunny-outline" },
  2: { label: "Partly cloudy", icon: "partly-sunny-outline" },
  3: { label: "Overcast", icon: "cloudy-outline" },
  45: { label: "Foggy", icon: "cloud-outline" },
  48: { label: "Icy fog", icon: "cloud-outline" },
  51: { label: "Light drizzle", icon: "rainy-outline" },
  53: { label: "Drizzle", icon: "rainy-outline" },
  55: { label: "Heavy drizzle", icon: "rainy-outline" },
  61: { label: "Light rain", icon: "rainy-outline" },
  63: { label: "Rain", icon: "rainy-outline" },
  65: { label: "Heavy rain", icon: "rainy-outline" },
  71: { label: "Light snow", icon: "snow-outline" },
  73: { label: "Snow", icon: "snow-outline" },
  75: { label: "Heavy snow", icon: "snow-outline" },
  77: { label: "Snow grains", icon: "snow-outline" },
  80: { label: "Rain showers", icon: "rainy-outline" },
  81: { label: "Rain showers", icon: "rainy-outline" },
  82: { label: "Heavy showers", icon: "rainy-outline" },
  85: { label: "Snow showers", icon: "snow-outline" },
  86: { label: "Heavy snow showers", icon: "snow-outline" },
  95: { label: "Thunderstorm", icon: "thunderstorm-outline" },
  96: { label: "Thunderstorm", icon: "thunderstorm-outline" },
  99: { label: "Thunderstorm", icon: "thunderstorm-outline" },
};

// City detail screen: shows the city photo, weather, local time, categories and a Google Maps link.
export default function CityDetail() {
  const { name, country, from } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { language } = useLanguage();
  const { toggleCityWishlist, isCityWishlisted } = useCityWishlist();
  const { toggleVisitedCity, isVisitedCity } = useVisited();

  const [city, setCity] = useState(null);
  const [translatedDescription, setTranslatedDescription] = useState(null);
  const [weather, setWeather] = useState(null);
  const [localTime, setLocalTime] = useState(null);
  const [timezone, setTimezone] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(null);

  useEffect(() => {
    // Find city data from our local JSON file based on name and country parameters
    const countryEntry = citiesData.data.find((c) => c.country === country);
    const cityEntry = countryEntry?.cities.find((c) => c.name === name);
    setCity(cityEntry ?? null);
    setTranslatedDescription(null);
  }, [name, country]);

  useEffect(() => {
    if (!city?.description || language !== "de") {
      setTranslatedDescription(null);
      return;
    }
    const controller = new AbortController();
    fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=de&dt=t&q=${encodeURIComponent(city.description)}`,
      { signal: controller.signal },
    )
      .then((res) => res.json())
      .then((data) => {
        // Response is a nested array: [[["translated","original",...], ...], ...]
        const translated = data?.[0]?.map((chunk) => chunk?.[0] ?? "").join("");
        if (translated) setTranslatedDescription(translated);
      })
      .catch(() => {}); // silently fall back to English on error
    return () => controller.abort();
  }, [city, language]);

  useEffect(() => {
    if (!name) return;
    const controller = new AbortController();
    // Geocodes the city name to get coordinates, then fetches current weather from Open-Meteo.
    async function fetchWeatherData() {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`,
          { signal: controller.signal },
        );
        if (!geoRes.ok) throw new Error(`HTTP ${geoRes.status}`);
        const geoData = await geoRes.json();
        if (!geoData.results?.length) throw new Error("Location not found");

        const { latitude, longitude, timezone: tz } = geoData.results[0];
        setTimezone(tz);

        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=${encodeURIComponent(tz)}`,
          { signal: controller.signal },
        );
        if (!weatherRes.ok) throw new Error(`HTTP ${weatherRes.status}`);
        const weatherData = await weatherRes.json();
        setWeather(weatherData.current_weather);
      } catch (e) {
        if (e.name !== "AbortError") {
          setWeatherError("Weather data unavailable");
        }
      } finally {
        if (!controller.signal.aborted) setWeatherLoading(false);
      }
    }
    fetchWeatherData();
    return () => controller.abort();
  }, [name]);

  useEffect(() => {
    if (!timezone) return;
    // Formats the current time and weekday in the city's timezone and updates state every minute.
    const updateTime = () => {
      const time = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date());
      const day = new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        weekday: "long",
      }).format(new Date());
      setLocalTime({ time, day });
    };
    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [timezone]);

  const wmoInfo =
    weather != null
      ? (WMO_CODES[weather.weathercode] ?? { label: "Unknown", icon: "cloud-outline" })
      : null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title={name}
        leftButton={{ icon: "arrow-back", onPress: () => from === "favorites" ? router.push("/favorites") : router.back() }}
      />

      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {city?.photo ? (
          <View>
            <Image
              source={{ uri: city.photo }}
              style={styles.photo}
              resizeMode="cover"
            />
            <TouchableOpacity
              style={styles.photoHeartBtn}
              onPress={() => toggleCityWishlist({ ...city, country })}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isCityWishlisted(name, country) ? "heart" : "heart-outline"}
                size={22}
                color={isCityWishlisted(name, country) ? "#e53935" : "#fff"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.photoHeartBtn, { right: 56 }]}
              onPress={() => toggleVisitedCity(name, country)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isVisitedCity(name, country) ? "checkmark-circle" : "checkmark-circle-outline"}
                size={22}
                color={isVisitedCity(name, country) ? "#22c55e" : "#fff"}
              />
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.body}>
          <Text style={[styles.cityName, { color: colors.textPrimary }]}>{name}</Text>
          <Text style={[styles.countryLabel, { color: colors.textSecondary }]}>{country}</Text>

          {city?.googleMaps ? (
            <Pressable
              style={({ pressed }) => [
                styles.mapBtn,
                { backgroundColor: colors.card, borderColor: colors.border },
                pressed && styles.mapBtnPressed,
              ]}
              android_ripple={{ color: colors.secondary }}
              onPress={() => {
                try { Linking.openURL(city.googleMaps); } catch (e) { console.warn("Unable to open map URL", e); }
              }}
              accessibilityRole="button"
              accessibilityLabel={`Open ${name} in Google Maps`}
            >
              <Ionicons name="map-outline" size={18} color="#1a73e8" style={styles.mapBtnIcon} />
              <Text style={styles.mapBtnText}>{t("Open in Google Maps")}</Text>
            </Pressable>
          ) : null}

          {city?.category?.length > 0 && (
            <View style={styles.tags}>
              {city.category.map((cat) => (
                <View key={cat} style={[styles.tag, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.tagText, { color: colors.primary }]}>{t(cat)}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.infoRow}>
            <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
              <Ionicons name="time-outline" size={24} color={colors.primary} />
              <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{t("Local Time")}</Text>
              {localTime ? (
                <>
                  <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{localTime.time}</Text>
                  <Text style={[styles.infoSubValue, { color: colors.textSecondary }]}>{localTime.day}</Text>
                </>
              ) : (
                <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 6 }} />
              )}
            </View>

            <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
              {weatherLoading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : weatherError ? (
                <>
                  <Ionicons name="cloud-offline-outline" size={24} color={colors.textMuted} />
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{t("Weather")}</Text>
                  <Text style={[styles.errorText, { color: "#b00" }]}>{t("Unavailable")}</Text>
                </>
              ) : (
                <>
                  <Ionicons name={wmoInfo.icon} size={24} color={colors.primary} />
                  <Text style={[styles.infoLabel, { color: colors.textMuted }]}>{t(wmoInfo.label)}</Text>
                  <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{weather.temperature}°C</Text>
                  <Text style={[styles.infoSubValue, { color: colors.textSecondary }]}>
                    💨 {weather.windspeed} km/h
                  </Text>
                </>
              )}
            </View>
          </View>

          {city?.description ? (
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {language === "de" && translatedDescription ? translatedDescription : city.description}
            </Text>
          ) : null}
          {city?.googleMapsUrl && (
            <Text
              onPress={() => Linking.openURL(city.googleMapsUrl)}
              style={[styles.description, { color: "#1a73e8", textDecorationLine: "underline" }]}
            >
              {t("View on Google Maps")}
            </Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 40 },

  photo: { width: "100%", height: 220 },
  photoHeartBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    padding: 8,
  },

  body: { padding: 16 },
  cityName: { fontSize: 26, fontWeight: "800", marginBottom: 2 },
  countryLabel: { fontSize: 14, marginBottom: 10 },

  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 },
  tag: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 12, fontWeight: "600" },

  infoRow: { flexDirection: "row", gap: 12, marginBottom: 18 },
  infoCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },
  infoLabel: { fontSize: 11, marginTop: 4 },
  infoValue: { fontSize: 20, fontWeight: "700", marginTop: 4 },
  infoSubValue: { fontSize: 12, marginTop: 2 },
  errorText: { fontSize: 12, marginTop: 4 },

  description: { fontSize: 15, lineHeight: 24 },
  mapBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: "stretch",
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#1a73e8",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },
  mapBtnIcon: { marginRight: 8 },
  mapBtnText: { color: "#1a73e8", fontWeight: "700", fontSize: 14 },
  mapBtnPressed: { opacity: 0.85 },
});
