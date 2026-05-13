import React from "react";
import { Text, StyleSheet } from "react-native";
import { useTheme } from "../Context/ThemeContext";
import { useLanguage } from "../Context/LanguageContext";

// Theme-aware text component that maps a `variant` prop to a predefined style and color.
export default function CustomText({ children, style, variant = "body", ...props }) {
  const { colors } = useTheme();
  const { t } = useLanguage();

  const variantStyle = styles[variant] || styles.body;
  const colorStyle = { color: variant === "header" ? colors.white : colors.textPrimary };
  const content = typeof children === "string" ? t(children) : children;

  return (
    <Text style={[variantStyle, colorStyle, style]} {...props}>
      {content}
    </Text>
  );
}

const styles = StyleSheet.create({
  body: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "400",
  },
  h1: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
  },
  h2: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "600",
  },
  header: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "700",
    textAlign: "center",
  },
  small: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
});