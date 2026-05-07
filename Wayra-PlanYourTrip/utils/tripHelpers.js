/**
 * Parses a destination string entered in the Trip Form.
 * Format "City, Country"  → { type: 'city', cityName, countryName }
 * Format "Country"        → { type: 'country', name }
 * Returns null for empty input.
 */
export function parseDestination(destination) {
  if (!destination || !destination.trim()) return null;
  const trimmed = destination.trim();
  if (trimmed.includes(", ")) {
    const idx = trimmed.indexOf(", ");
    return {
      type: "city",
      cityName: trimmed.slice(0, idx).trim(),
      countryName: trimmed.slice(idx + 2).trim(),
    };
  }
  return { type: "country", name: trimmed };
}

/**
 * Checks whether a country destination exists in the country wishlist.
 */
export function countryInWishlist(wishlist, countryName) {
  return wishlist.some((c) => c.name?.common === countryName);
}

/**
 * Checks whether a city destination exists in the city wishlist.
 */
export function cityInWishlist(cityWishlist, cityName, countryName) {
  return cityWishlist.some(
    (c) => c.name === cityName && c.country === countryName,
  );
}