import { createContext, useContext, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect } from "react";

const lightColors = {
    background: "#F9FAFB",
    white: "#FFFFFF",
    black: "#111827",
    primary: "#6366F1",
    secondary: "#EEF2FF",
    textPrimary: "#111827",
    textSecondary: "#6B7280",
    textMuted: "#9CA3AF",
    border: "#E5E7EB",
    card: "#FFFFFF",
    header: "#B6D0E2",
};

const darkColors = {
    background: "#030712",
    white: "#111827",
    black: "#F9FAFB",
    primary: "#818CF8",
    secondary: "#1E1B4B",
    textPrimary: "#F3F4F6",
    textSecondary: "#9CA3AF",
    textMuted: "#6B7280",
    border: "#1F2937",
    card: "#111827",
    header: "#1a2e4a",
};

const ThemeContext = createContext({
    isDark: false,
    toggleTheme: () => {},
    colors: lightColors,
});

// Provides light/dark theme state, persisting the preference in AsyncStorage.
export const ThemeProvider = ({ children }) => {
    const [isDark, setIsDark] = useState(false);

    // Load the saved theme preference from AsyncStorage on mount.
    useEffect(() => {
        AsyncStorage.getItem("theme")
            .then((val) => { if (val === "dark") setIsDark(true); })
            .catch(() => {});
    }, []);

    // Flips the current theme and saves the new value to AsyncStorage.
    const toggleTheme = () => {
        setIsDark((prev) => {
            const next = !prev;
            AsyncStorage.setItem("theme", next ? "dark" : "light").catch(() => {});
            return next;
        });
    };

    const colors = isDark ? darkColors : lightColors;

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
