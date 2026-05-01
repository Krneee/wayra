import React from "react";
import CustomText from "./CustomText";
import { StyleSheet } from "react-native";

export default function TitleHeader({ title }) {
  return <CustomText variant="h1" style={styles.title}>{title}</CustomText>;
}

const styles = StyleSheet.create({
  title: {
    textAlign: "left",
    marginTop: 14,
    marginBottom: 14,
    paddingHorizontal: 16,
    letterSpacing: -0.2,
  },
});
