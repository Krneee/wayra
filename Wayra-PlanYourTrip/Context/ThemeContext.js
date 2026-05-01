import { createContext, useContext, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect } from "react";

const lightColors = {
    background: "#F9FAFB",
    white: "#FFFFFF",
    black: "#111827",
    primary: "#6366F1", // modern cool indigo
    secondary: "#EEF2FF", // extremely subtle backdrop for tags
    textPrimary: "#111827",
    textSecondary: "#6B7280",
    textMuted: "#9CA3AF",
    border: "#E5E7EB", // very soft borders
    card: "#FFFFFF",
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
};

const ThemeContext = createContext({
    isDark: false,
    toggleTheme: () => {},
    colors: lightColors,
});

export const ThemeProvider = ({ children }) => {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem("theme").then((val) => {
            if (val === "dark") setIsDark(true);
        });
    }, []);

    const toggleTheme = () => {
        setIsDark((prev) => {
            const next = !prev;
            AsyncStorage.setItem("theme", next ? "dark" : "light");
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
