import {
  View,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  FlatList,
  Animated,
  PanResponder,
  Dimensions,
} from "react-native";
import Header from "../../components/Header";
import { useTheme } from "../../Context/ThemeContext";
import { useVisited } from "../../Context/VisitedContext";
import { useTrips } from "../../Context/TripsContext";
import { Ionicons } from "@expo/vector-icons";
import CustomText from "../../components/CustomText";
import { useState, useRef, useCallback } from "react";

const SHEET_HEIGHT = Dimensions.get("window").height * 0.72;

export default function Profile() {
  const { isDark, toggleTheme, colors } = useTheme();
  const { visitedCountries, visitedCities } = useVisited();
  const { trips } = useTrips();
  const [visibleSheet, setVisibleSheet] = useState(null); // 'countries' | 'cities' | null

  const sheetY = useRef(new Animated.Value(SHEET_HEIGHT)).current;

  const openSheet = useCallback(
    (type) => {
      setVisibleSheet(type);
      sheetY.setValue(SHEET_HEIGHT);
      Animated.spring(sheetY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 20,
        stiffness: 200,
      }).start();
    },
    [sheetY]
  );

  const closeSheet = useCallback(() => {
    Animated.timing(sheetY, {
      toValue: SHEET_HEIGHT,
      duration: 220,
      useNativeDriver: true,
    }).start(() => setVisibleSheet(null));
  }, [sheetY]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gs) =>
        gs.dy > 5 && Math.abs(gs.dy) > Math.abs(gs.dx),
      onPanResponderGrant: () => sheetY.stopAnimation(),
      onPanResponderMove: (_, gs) => {
        if (gs.dy >= 0) sheetY.setValue(gs.dy);
      },
      onPanResponderRelease: (_, gs) => {
        if (gs.dy > 80 || gs.vy > 0.5) {
          Animated.timing(sheetY, {
            toValue: SHEET_HEIGHT,
            duration: 220,
            useNativeDriver: true,
          }).start(() => setVisibleSheet(null));
        } else {
          Animated.spring(sheetY, {
            toValue: 0,
            useNativeDriver: true,
            damping: 20,
            stiffness: 200,
          }).start();
        }
      },
    })
  ).current;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Profile" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollEnabled={visibleSheet === null}
      >
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          <View style={[styles.avatarRing, { borderColor: colors.primary }]}>
            <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
              <Ionicons name="person" size={44} color={colors.primary} />
            </View>
          </View>
          <CustomText
            variant="h1"
            style={[styles.profileName, { color: colors.textPrimary }]}
          >
            Traveler
          </CustomText>
          <View style={[styles.badgePill, { backgroundColor: colors.secondary }]}>
            <Ionicons name="earth" size={13} color={colors.primary} />
            <CustomText
              variant="small"
              style={[styles.badgeLabel, { color: colors.primary }]}
            >
              World Explorer
            </CustomText>
          </View>
        </View>

        {/* Stats Row */}
        <View style={[styles.statsCard, { backgroundColor: colors.card }]}>
          <View style={styles.statItem}>
            <CustomText
              variant="h1"
              style={[styles.statNumber, { color: colors.primary }]}
            >
              {visitedCountries.length}
            </CustomText>
            <CustomText
              variant="small"
              style={[styles.statLabel, { color: colors.textSecondary }]}
            >
              Countries
            </CustomText>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <CustomText
              variant="h1"
              style={[styles.statNumber, { color: colors.primary }]}
            >
              {visitedCities.length}
            </CustomText>
            <CustomText
              variant="small"
              style={[styles.statLabel, { color: colors.textSecondary }]}
            >
              Cities
            </CustomText>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <CustomText
              variant="h1"
              style={[styles.statNumber, { color: colors.primary }]}
            >
              {trips.length}
            </CustomText>
            <CustomText
              variant="small"
              style={[styles.statLabel, { color: colors.textSecondary }]}
            >
              Trips
            </CustomText>
          </View>
        </View>

        {/* Settings */}
        <CustomText
          variant="small"
          style={[styles.sectionTitle, { color: colors.textSecondary }]}
        >
          SETTINGS
        </CustomText>

        <View
          style={[
            styles.settingsCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {/* Dark Mode */}
          <View
            style={[
              styles.settingRow,
              styles.settingRowBorder,
              { borderBottomColor: colors.border },
            ]}
          >
            <View style={styles.settingLeft}>
              <View
                style={[
                  styles.settingIconBox,
                  { backgroundColor: isDark ? "#1E1B4B" : "#EEF2FF" },
                ]}
              >
                <Ionicons
                  name={isDark ? "moon" : "sunny"}
                  size={17}
                  color={colors.primary}
                />
              </View>
              <CustomText variant="body" style={{ color: colors.textPrimary }}>
                Dark Mode
              </CustomText>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
              ios_backgroundColor={colors.border}
            />
          </View>

          {/* Countries Visited */}
          <TouchableOpacity
            style={[
              styles.settingRow,
              styles.settingRowBorder,
              { borderBottomColor: colors.border },
            ]}
            onPress={() => openSheet("countries")}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View
                style={[styles.settingIconBox, { backgroundColor: "#D1FAE5" }]}
              >
                <Ionicons name="earth" size={17} color="#10B981" />
              </View>
              <CustomText variant="body" style={{ color: colors.textPrimary }}>
                Countries Visited
              </CustomText>
            </View>
            <View style={styles.settingRight}>
              <View
                style={[styles.countBadge, { backgroundColor: colors.secondary }]}
              >
                <CustomText
                  variant="small"
                  style={{ color: colors.primary, fontWeight: "700" }}
                >
                  {visitedCountries.length}
                </CustomText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          </TouchableOpacity>

          {/* Cities Visited */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => openSheet("cities")}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View
                style={[styles.settingIconBox, { backgroundColor: "#DBEAFE" }]}
              >
                <Ionicons name="business" size={17} color="#3B82F6" />
              </View>
              <CustomText variant="body" style={{ color: colors.textPrimary }}>
                Cities Visited
              </CustomText>
            </View>
            <View style={styles.settingRight}>
              <View
                style={[styles.countBadge, { backgroundColor: colors.secondary }]}
              >
                <CustomText
                  variant="small"
                  style={{ color: colors.primary, fontWeight: "700" }}
                >
                  {visitedCities.length}
                </CustomText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Sheet */}
      {visibleSheet !== null && (
        <>
          <TouchableOpacity
            style={styles.overlay}
            onPress={closeSheet}
            activeOpacity={1}
          />
          <Animated.View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.card,
                transform: [{ translateY: sheetY }],
              },
            ]}
          >
            {/* Drag handle + header — pan responder lives here */}
            <View {...panResponder.panHandlers} style={styles.dragArea}>
              <View
                style={[styles.dragHandle, { backgroundColor: colors.border }]}
              />
              <View
                style={[
                  styles.sheetHeader,
                  { borderBottomColor: colors.border },
                ]}
              >
                <View style={{ width: 32 }} />
                <CustomText
                  variant="h2"
                  style={{
                    color: colors.textPrimary,
                    flex: 1,
                    textAlign: "center",
                  }}
                >
                  {visibleSheet === "countries"
                    ? "Countries Visited"
                    : "Cities Visited"}
                </CustomText>
                <TouchableOpacity onPress={closeSheet} style={styles.closeBtn}>
                  <Ionicons name="close" size={22} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* List content */}
            {visibleSheet === "countries" ? (
              visitedCountries.length === 0 ? (
                <SheetEmpty
                  colors={colors}
                  icon="earth-outline"
                  label="No countries visited yet"
                  sub="Mark countries as visited while exploring"
                />
              ) : (
                <FlatList
                  data={visitedCountries}
                  keyExtractor={(item) => item}
                  contentContainerStyle={styles.sheetList}
                  renderItem={({ item, index }) => (
                    <View
                      style={[
                        styles.sheetRow,
                        {
                          backgroundColor: colors.background,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.checkCircle,
                          { backgroundColor: "#D1FAE5" },
                        ]}
                      >
                        <Ionicons name="checkmark" size={15} color="#10B981" />
                      </View>
                      <CustomText
                        variant="body"
                        style={[styles.rowName, { color: colors.textPrimary }]}
                      >
                        {item}
                      </CustomText>
                      <CustomText
                        variant="small"
                        style={{ color: colors.textMuted }}
                      >
                        #{index + 1}
                      </CustomText>
                    </View>
                  )}
                />
              )
            ) : visitedCities.length === 0 ? (
              <SheetEmpty
                colors={colors}
                icon="business-outline"
                label="No cities visited yet"
                sub="Mark cities as visited while exploring"
              />
            ) : (
              <FlatList
                data={visitedCities}
                keyExtractor={(item) => `${item.name}-${item.country}`}
                contentContainerStyle={styles.sheetList}
                renderItem={({ item, index }) => (
                  <View
                    style={[
                      styles.sheetRow,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.checkCircle,
                        { backgroundColor: "#DBEAFE" },
                      ]}
                    >
                      <Ionicons name="checkmark" size={15} color="#3B82F6" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <CustomText
                        variant="body"
                        style={{ color: colors.textPrimary, fontWeight: "500" }}
                      >
                        {item.name}
                      </CustomText>
                      <CustomText
                        variant="small"
                        style={{ color: colors.textSecondary }}
                      >
                        {item.country}
                      </CustomText>
                    </View>
                    <CustomText
                      variant="small"
                      style={{ color: colors.textMuted }}
                    >
                      #{index + 1}
                    </CustomText>
                  </View>
                )}
              />
            )}
          </Animated.View>
        </>
      )}
    </View>
  );
}

function SheetEmpty({ colors, icon, label, sub }) {
  return (
    <View style={styles.emptyState}>
      <Ionicons name={icon} size={72} color={colors.textMuted} />
      <CustomText
        variant="h2"
        style={[styles.emptyTitle, { color: colors.textSecondary }]}
      >
        {label}
      </CustomText>
      <CustomText
        variant="body"
        style={[styles.emptySubtitle, { color: colors.textMuted }]}
      >
        {sub}
      </CustomText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40, paddingTop: 8 },

  /* Profile card */
  profileCard: {
    alignItems: "center",
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    justifyContent: "center",
    alignItems: "center",
  },
  profileName: { marginTop: 14, fontWeight: "700" },
  badgePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
  },
  badgeLabel: { fontWeight: "600" },

  /* Stats */
  statsCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    marginTop: 14,
    paddingVertical: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  statItem: { flex: 1, alignItems: "center" },
  statNumber: { fontWeight: "800", fontSize: 26 },
  statLabel: { marginTop: 3, fontWeight: "500" },
  statDivider: { width: 1, height: 36 },

  /* Settings */
  sectionTitle: {
    marginTop: 24,
    marginBottom: 8,
    marginLeft: 4,
    fontWeight: "700",
    letterSpacing: 1,
  },
  settingsCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  settingRowBorder: { borderBottomWidth: 1 },
  settingLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  settingRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  settingIconBox: {
    width: 34,
    height: 34,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  countBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
    minWidth: 28,
    alignItems: "center",
  },

  /* Overlay */
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
    zIndex: 10,
  },

  /* Bottom sheet */
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    zIndex: 11,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 20,
  },
  dragArea: { paddingBottom: 4 },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 6,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetList: { padding: 16, gap: 10 },
  sheetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  rowName: { flex: 1, fontWeight: "500" },

  /* Empty state */
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingBottom: 40,
  },
  emptyTitle: { marginTop: 8, fontWeight: "700" },
  emptySubtitle: { textAlign: "center", paddingHorizontal: 40 },
});