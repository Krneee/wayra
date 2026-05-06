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

export default function CityDetail() {
  const { name, country, from } = useLocalSearchParams();
  const router = useRouter();
  const { toggleCityWishlist, isCityWishlisted } = useCityWishlist();
  const { toggleVisitedCity, isVisitedCity } = useVisited();

  const [city, setCity] = useState(null);
  const [weather, setWeather] = useState(null);
  const [localTime, setLocalTime] = useState(null);
  const [timezone, setTimezone] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(null);

  // Find city in local JSON
  useEffect(() => {
    // First find the country, then the city within that country
    const countryEntry = citiesData.data.find((c) => c.country === country);
    const cityEntry = countryEntry?.cities.find((c) => c.name === name); 
    setCity(cityEntry ?? null);
  }, [name, country]);

  // Fetch geocoordinates + weather from Open-Meteo
  useEffect(() => {
    if (!name) return;

    // Fetching weather and timezone data from Open-Meteo API
    async function fetchWeatherData() {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        // Geocoding to get lat/lon + timezone
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`,
        );
        const geoData = await geoRes.json();
        if (!geoData.results?.length) throw new Error("Location not found");

        const { latitude, longitude, timezone: tz } = geoData.results[0];
        setTimezone(tz);

        // Step 2: Current weather
        const weatherRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=${encodeURIComponent(tz)}`,
        );
        const weatherData = await weatherRes.json();
        setWeather(weatherData.current_weather);
      } catch (e) {
        setWeatherError("Weather data unavailable");
      } finally {
        setWeatherLoading(false);
      }
    }

    fetchWeatherData();
  }, [name]);

  // Local time — updates every minute
  useEffect(() => {
    if (!timezone) return;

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
      ? (WMO_CODES[weather.weathercode] ?? {
          label: "Unknown",
          icon: "cloud-outline",
        })
      : null;

  return (
    <View style={styles.container}>
    
      <Header
        title={name}
        leftButton={{ icon: "arrow-back", onPress: () => from === "favorites" ? router.push("/favorites") : router.back() }}
      />

      {/* Photo, description, map link, tags, weather & time info */}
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
        <Text style={styles.cityName}>{name}</Text>
        <Text style={styles.countryLabel}>{country}</Text>

      {/* Map link */}
        {city?.googleMaps ? (
          <Pressable
            style={({ pressed }) => [styles.mapBtn, pressed && styles.mapBtnPressed]}
            android_ripple={{ color: "#e6eefc" }}
            onPress={() => {
              try {
                Linking.openURL(city.googleMaps);
              } catch (e) {
                console.warn("Unable to open map URL", e);
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={`Open ${name} in Google Maps`}
          >
            <Ionicons name="map-outline" size={18} color="#1a73e8" style={styles.mapBtnIcon} />
            <Text style={styles.mapBtnText}>Auf Google Maps öffnen</Text>
          </Pressable>
        ) : null}

      {/* Category tags */}
        {city?.category?.length > 0 && (
          <View style={styles.tags}>
            {city.category.map((cat) => (
              <View key={cat} style={styles.tag}>
                <Text style={styles.tagText}>{cat}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Time & Weather cards */}
        <View style={styles.infoRow}>
          {/* Local Time */}
          <View style={styles.infoCard}>
            <Ionicons name="time-outline" size={24} color="#1a73e8" />
            <Text style={styles.infoLabel}>Local Time</Text>
            {localTime ? (
              <>
                <Text style={styles.infoValue}>{localTime.time}</Text>
                <Text style={styles.infoSubValue}>{localTime.day}</Text>
              </>
            ) : (
              <ActivityIndicator
                size="small"
                color="#1a73e8"
                style={{ marginTop: 6 }}
              />
            )}
          </View>

          {/* Weather */}
          <View style={styles.infoCard}>
            {weatherLoading ? (
              <ActivityIndicator size="small" color="#1a73e8" />
            ) : weatherError ? (
              <>
                <Ionicons
                  name="cloud-offline-outline"
                  size={24}
                  color="#9ca3af"
                />
                <Text style={styles.infoLabel}>Weather</Text>
                <Text style={styles.errorText}>Unavailable</Text>
              </>
            ) : (
              <>
                <Ionicons name={wmoInfo.icon} size={24} color="#1a73e8" />
                <Text style={styles.infoLabel}>{wmoInfo.label}</Text>
                <Text style={styles.infoValue}>{weather.temperature}°C</Text>
                <Text style={styles.infoSubValue}>
                  💨 {weather.windspeed} km/h
                </Text>
              </>
            )}
          </View>
        </View>
        
        {/* Description */}
        {city?.description ? (
          <Text style={styles.description}>{city.description}</Text>
        ) : null}
        {city?.googleMapsUrl && (
          <Text
            onPress={() => Linking.openURL(city.googleMapsUrl)}
            style={[styles.description, { color: "#1a73e8", textDecorationLine: "underline" }]}
          >
            View on Google Maps
          </Text>
        )}
      </View>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F8FA" },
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

  cityName: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0f1724",
    marginBottom: 2,
  },
  countryLabel: { fontSize: 14, color: "#6b7280", marginBottom: 10 },

  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 },
  tag: {
    backgroundColor: "#e8f0fe",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: 12, color: "#1a73e8", fontWeight: "600" },

  infoRow: { flexDirection: "row", gap: 12, marginBottom: 18 },
  infoCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },
  infoLabel: { fontSize: 11, color: "#9ca3af", marginTop: 4 },
  infoValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0f1724",
    marginTop: 4,
  },
  infoSubValue: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  errorText: { fontSize: 12, color: "#b00", marginTop: 4 },

  description: { fontSize: 15, color: "#374151", lineHeight: 24 },
  mapBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 16,
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: "stretch",
    borderWidth: 1,
    borderColor: "#e6eefc",
    elevation: 2,
    shadowColor: "#1a73e8",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },
  mapBtnIcon: { marginRight: 8 },
  mapBtnText: { color: "#1a73e8", fontWeight: "700", marginLeft: 0, fontSize: 14 },
  mapBtnPressed: { opacity: 0.85 },
});
