import { Tabs } from "expo-router";
import { useTheme, ThemeProvider } from "../Context/ThemeContext";
import { LanguageProvider } from "../Context/LanguageContext";
import { WishlistProvider } from "../Context/WishlistContext";
import { CityWishlistProvider } from "../Context/CityWishlistContext";
import { VisitedProvider } from "../Context/VisitedContext";
import { Ionicons } from "@expo/vector-icons";
import { TripsProvider } from "../Context/TripsContext";
import { UserProvider } from "../Context/UserContext";

// Reads the current theme colors and renders the tab navigator wrapped in all context providers.
function TabsWithTheme() {
  const { colors } = useTheme();
  return (
    <WishlistProvider>
      <CityWishlistProvider>
      <VisitedProvider>
      <TripsProvider>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: "#FFFFFF",
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.header,
              paddingTop: 20,
            },
          }}
        >
          <Tabs.Screen
            name="home/index"
            options={{
              tabBarLabel: "",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="home" color={color} size={size} />
              ),
            }}
          />
          <Tabs.Screen
            name="favorites/index"
            options={{
              tabBarLabel: "",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="heart" color={color} size={size} />
              ),
            }}
          />
          <Tabs.Screen
            name="home/[id]"
            options={{
              href: null, // Hide this screen from the tab bar
            }}
          />
          <Tabs.Screen
            name="travel/index"
            options={{
              tabBarLabel: "",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="airplane" color={color} size={size} />
              ),
            }}
          />
          <Tabs.Screen
            name="profile/index"
            options={{
              tabBarLabel: "",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="person" color={color} size={size} />
              ),
            }}
          />
          <Tabs.Screen name="index" options={{ href: null }} />
          <Tabs.Screen name="travelForm/index" options={{ href: null }} />{/* Hidden from tab bar - opened via FAB */}
          <Tabs.Screen name="city/[name]" options={{ href: null }} />{/* Hidden from tab bar - opened by tapping a city card */}
        </Tabs>
      </TripsProvider>
      </VisitedProvider>
      </CityWishlistProvider>
    </WishlistProvider>
  );
}

// Root layout: wraps the whole app with LanguageProvider, ThemeProvider and UserProvider before mounting the tab navigator.
export default function TabsLayout() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <UserProvider>
          <TabsWithTheme />
        </UserProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
