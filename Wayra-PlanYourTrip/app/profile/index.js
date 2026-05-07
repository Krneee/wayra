import {
  View,
  StyleSheet,
  ScrollView,
  Switch,
  Modal,
  TouchableOpacity,
  FlatList,
} from "react-native";
import Header from "../../components/Header";
import { useTheme } from "../../Context/ThemeContext";
import { useVisited } from "../../Context/VisitedContext";
import { useTrips } from "../../Context/TripsContext";
import { Ionicons } from "@expo/vector-icons";
import CustomText from "../../components/CustomText";
import { useState } from "react";

export default function Profile() {
  const { isDark, toggleTheme, colors } = useTheme();
  const { visitedCountries, visitedCities } = useVisited();
  const { trips } = useTrips();
  const [showVisited, setShowVisited] = useState(false);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Profile" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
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

          <View
            style={[styles.statDivider, { backgroundColor: colors.border }]}
          />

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

          <View
            style={[styles.statDivider, { backgroundColor: colors.border }]}
          />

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

        {/* Settings Section */}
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
              <CustomText
                variant="body"
                style={{ color: colors.textPrimary }}
              >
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
            style={styles.settingRow}
            onPress={() => setShowVisited(true)}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <View
                style={[styles.settingIconBox, { backgroundColor: "#D1FAE5" }]}
              >
                <Ionicons name="earth" size={17} color="#10B981" />
              </View>
              <CustomText
                variant="body"
                style={{ color: colors.textPrimary }}
              >
                Countries Visited
              </CustomText>
            </View>
            <View style={styles.settingRight}>
              <View
                style={[
                  styles.countBadge,
                  { backgroundColor: colors.secondary },
                ]}
              >
                <CustomText
                  variant="small"
                  style={{ color: colors.primary, fontWeight: "700" }}
                >
                  {visitedCountries.length}
                </CustomText>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Visited Countries Modal */}
      <Modal
        visible={showVisited}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowVisited(false)}
      >
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.background },
          ]}
        >
          {/* Modal Header */}
          <View
            style={[
              styles.modalHeader,
              {
                backgroundColor: colors.card,
                borderBottomColor: colors.border,
              },
            ]}
          >
            <View style={{ width: 32 }} />
            <CustomText
              variant="h2"
              style={{ color: colors.textPrimary, flex: 1, textAlign: "center" }}
            >
              Countries Visited
            </CustomText>
            <TouchableOpacity
              onPress={() => setShowVisited(false)}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {visitedCountries.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="earth-outline"
                size={72}
                color={colors.textMuted}
              />
              <CustomText
                variant="h2"
                style={[styles.emptyTitle, { color: colors.textSecondary }]}
              >
                No countries yet
              </CustomText>
              <CustomText
                variant="body"
                style={[styles.emptySubtitle, { color: colors.textMuted }]}
              >
                Mark countries as visited while exploring
              </CustomText>
            </View>
          ) : (
            <FlatList
              data={visitedCountries}
              keyExtractor={(item) => item}
              contentContainerStyle={styles.modalList}
              renderItem={({ item, index }) => (
                <View
                  style={[
                    styles.countryRow,
                    {
                      backgroundColor: colors.card,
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
                    style={[styles.countryName, { color: colors.textPrimary }]}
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
          )}
        </View>
      </Modal>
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

  /* Settings section */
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

  /* Modal */
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  modalList: { padding: 16, gap: 10 },
  countryRow: {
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
  countryName: { flex: 1, fontWeight: "500" },

  /* Empty state */
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingBottom: 60,
  },
  emptyTitle: { marginTop: 8, fontWeight: "700" },
  emptySubtitle: { textAlign: "center", paddingHorizontal: 40 },
});