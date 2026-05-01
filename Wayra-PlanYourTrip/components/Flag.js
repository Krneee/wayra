import React, { useEffect, useState } from "react";
import { View, Image, ActivityIndicator, StyleSheet } from "react-native";
import { SvgXml } from "react-native-svg";

// Some SVGs (e.g. Afghanistan) have hardcoded pixel width/height like
// width="1200" height="800". When rendered those override the container size
// and the flag becomes huge/invisible. This function fixes that by:
//   1. Extracting the existing width/height to build a viewBox (if none exists).
//      The viewBox defines the SVG's coordinate system — without it scaling breaks.
//   2. Replacing the fixed width/height with "100%" so the SVG fills its container.
function normalizeSvg(svgText) {
  const wMatch = svgText.match(/\bwidth=["']([^"']+)["']/);
  const hMatch = svgText.match(/\bheight=["']([^"']+)["']/);
  const hasViewBox = /\bviewBox=/.test(svgText);

  let result = svgText;

  // If there's no viewBox but there are width/height, synthesize one.
  // Without viewBox the SVG renderer can't scale the content correctly.
  if (!hasViewBox && wMatch && hMatch) {
    const w = parseFloat(wMatch[1]);
    const h = parseFloat(hMatch[1]);
    if (!isNaN(w) && !isNaN(h)) {
      result = result.replace("<svg", `<svg viewBox="0 0 ${w} ${h}"`);
    }
  }

  // Replace fixed pixel dimensions with 100% so the SVG fills the container.
  result = result.replace(/\bwidth=["'][^"']+["']/, 'width="100%"');
  result = result.replace(/\bheight=["'][^"']+["']/, 'height="100%"');

  return result;
}

// Flag component — PNG first, SVG fallback.
//
// 1. Show PNG via <Image> — fast, works for ~195 countries.
// 2. If PNG fails (onError), fetch the SVG as raw text, normalize it,
//    and render it with <SvgXml> which gives us full control over sizing.
export default function Flag({ svgUrl, pngUrl, style }) {
  // Becomes true only when the PNG triggers an error.
  const [useSvg, setUseSvg] = useState(false);
  // The normalized SVG XML string, ready to pass to SvgXml.
  const [svgText, setSvgText] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch + normalize the SVG only when the PNG has failed.
  useEffect(() => {
    if (!useSvg || !svgUrl) return;
    let mounted = true;
    setLoading(true);

    fetch(svgUrl)
      .then((res) => {
        if (!res.ok) throw new Error("SVG fetch failed");
        return res.text(); // Raw SVG XML string
      })
      .then((text) => {
        if (!mounted) return;
        // Normalize dimensions so the SVG fills the container correctly.
        setSvgText(normalizeSvg(text));
      })
      .catch(() => {
        // Both PNG and SVG failed — the card will stay blank (grey background).
        if (mounted) setSvgText(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [useSvg, svgUrl]);

  // PNG path — used by almost every country.
  if (!useSvg) {
    return (
      <View style={[styles.container, style]}>
        <Image
            source={{ uri: pngUrl }}
            style={styles.fill}
            resizeMode="stretch" // Show the whole flag, even if it leaves empty space (e.g. Switzerland).
            // PNG broken? Switch to the SVG fallback.
            onError={() => setUseSvg(true)}
          />
      </View>
    );
  }

  // SVG path — used only when PNG failed (e.g. Afghanistan).
  return (
    <View style={[styles.container, style]}>
      {loading && (
        // Spinner while SVG is being fetched and normalized.
        <ActivityIndicator style={StyleSheet.absoluteFill} />
      )}
      {!loading && svgText && (
        // SvgXml renders the normalized XML string.
        // width/height "100%" fills the container; slice = behave like 'cover' and crop to fill.
        <SvgXml
          xml={svgText}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid slice"
        />
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    width: "100%",
    aspectRatio: 3 / 2,         // All cards are the same height
    backgroundColor: "#f0f0f0", // Neutral fill for flags with unusual ratios (e.g. Switzerland)
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  fill: {
    width: "100%",
    height: "100%",
  },
  pngImage: {
    width: "100%",
    height: "100%",
  },
});
