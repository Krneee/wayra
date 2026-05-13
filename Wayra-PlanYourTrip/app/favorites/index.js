import {
  View,
  Text,
  FlatList,
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { useState } from "react";
import { Link } from "expo-router";
import { Pressable } from "react-native";
import Header from "../../components/Header";
import { useWishlist } from "../../Context/WishlistContext";
import { useCityWishlist } from "../../Context/CityWishlistContext";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../Context/ThemeContext";
import { useLanguage } from "../../Context/LanguageContext";

// Half the screen width minus padding, used for the two-column grid card size.
const CARD_WIDTH = (Dimensions.get("window").width - 36) / 2;

// Wishlist screen: tab-switched grid showing saved countries and cities with removal support.
export default function Favorites() {
  const [activeTab, setActiveTab] = useState("countries");
  const { wishlist, toggleWishlist, isLoading: countriesLoading } = useWishlist();
  const { cityWishlist, toggleCityWishlist, isLoading: citiesLoading } = useCityWishlist();
  const { colors } = useTheme();
  const { t } = useLanguage();

  const isLoading = activeTab === "countries" ? countriesLoading : citiesLoading;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Wishlist" />

      {/* Tab switcher */}
      <View style={[styles.tabRow, { backgroundColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "countries" && [styles.tabActive, { backgroundColor: colors.card }]]}
          onPress={() => setActiveTab("countries")}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabText, { color: colors.textSecondary }, activeTab === "countries" && { color: colors.textPrimary }]}>
            {t("Countries")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "cities" && [styles.tabActive, { backgroundColor: colors.card }]]}
          onPress={() => setActiveTab("cities")}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabText, { color: colors.textSecondary }, activeTab === "cities" && { color: colors.textPrimary }]}>
            {t("Cities")}
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.empty}>
          <ActivityIndicator size="large" color={colors.textMuted} />
        </View>
      ) : activeTab === "countries" ? (
        wishlist.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="heart-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>{t("No countries saved yet")}</Text>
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
              <Link href={`/home/${item.name.common}?from=favorites`} asChild>
                <Pressable>
                  <ImageBackground
                    source={{ uri: item.flags?.png }}
                    style={[styles.countryCard, { width: CARD_WIDTH }]}
                    imageStyle={styles.countryCardImage}
                    resizeMode="cover"
                  >
                    <TouchableOpacity
                      style={styles.heartBtn}
                      onPress={() => toggleWishlist(item)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="heart" size={16} color="#e53935" />
                    </TouchableOpacity>

                    <View style={styles.cityBottom}>
                      {item.region ? (
                        <View style={styles.categoryPill}>
                          <Text style={styles.categoryText} numberOfLines={1}>
                            {item.region}
                          </Text>
                        </View>
                      ) : null}
                      <View style={styles.cityOverlay}>
                        <Text style={styles.cityName} numberOfLines={1}>
                          {item.name.common}
                        </Text>
                        {item.capital?.[0] ? (
                          <Text style={styles.cityCountry} numberOfLines={1}>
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
        )
      ) : cityWishlist.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={48} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>{t("No cities saved yet")}</Text>
        </View>
      ) : (
        <FlatList
          data={cityWishlist}
          keyExtractor={(item) => `${item.name}-${item.country}`}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Link
              href={`/city/${encodeURIComponent(item.name)}?country=${encodeURIComponent(item.country)}&from=favorites`}
              asChild
            >
              <Pressable style={styles.cityCard}>
                <ImageBackground
                  source={{ uri: item.photo }}
                  style={[styles.cityPhoto, { width: CARD_WIDTH }]}
                  imageStyle={styles.cityPhotoImage}
                >
                  <TouchableOpacity
                    style={styles.heartBtn}
                    onPress={(e) => {
                      e.stopPropagation();
                      toggleCityWishlist(item);
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="heart" size={16} color="#e53935" />
                  </TouchableOpacity>

                  <View style={styles.cityBottom}>
                    {item.category?.[0] ? (
                      <View style={styles.categoryPill}>
                        <Text style={styles.categoryText} numberOfLines={1}>
                          {item.category[0]}
                        </Text>
                      </View>
                    ) : null}
                    <View style={styles.cityOverlay}>
                      <Text style={styles.cityName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.cityCountry} numberOfLines={1}>
                        {item.country}
                      </Text>
                    </View>
                  </View>
                </ImageBackground>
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
  },

  // Tab switcher
  tabRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 4,
    backgroundColor: "#e8edf2",
    borderRadius: 12,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  tabActive: {
    backgroundColor: "#fff",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#9ca3af",
  },
  tabTextActive: {
    color: "#0f1724",
  },

  // Shared
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: "#aaa",
    fontWeight: "500",
  },
  list: {
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 32,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  heartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 20,
    padding: 5,
    zIndex: 10,
  },

  // Country cards
  countryCard: {
    height: 190,
    borderRadius: 16,
    overflow: "hidden",
    justifyContent: "flex-end",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
  },
  countryCardImage: {
    borderRadius: 16,
  },

  // City cards
  cityCard: {
    borderRadius: 16,
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
  },
  cityPhoto: {
    height: 190,
    justifyContent: "flex-end",
  },
  cityPhotoImage: {
    borderRadius: 16,
  },
  cityBottom: {},
  categoryPill: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(0,0,0,0.48)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 8,
    marginBottom: 5,
  },
  categoryText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.2,
  },
  cityOverlay: {
    backgroundColor: "rgba(0,0,0,0.42)",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cityName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.1,
  },
  cityCountry: {
    fontSize: 11,
    color: "rgba(255,255,255,0.78)",
    marginTop: 2,
  },
});