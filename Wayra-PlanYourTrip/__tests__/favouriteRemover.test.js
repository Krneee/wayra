/**
 * Tests for the Trip Planner's favourite-removal flow.
 *
 * Covers:
 *  - parseDestination: correctly splits "City, Country" vs plain "Country"
 *  - countryInWishlist / cityInWishlist helpers
 *  - The full remove-after-save flow using the real contexts together
 */
import { renderHook, act } from "@testing-library/react-native";
import { parseDestination, countryInWishlist, cityInWishlist } from "../utils/tripHelpers";
import { WishlistProvider, useWishlist } from "../Context/WishlistContext";
import { CityWishlistProvider, useCityWishlist } from "../Context/CityWishlistContext";
import { VisitedProvider, useVisited } from "../Context/VisitedContext";

// ─── parseDestination ────────────────────────────────────────────────────────

describe("parseDestination", () => {
  it("returns null for empty string", () => {
    expect(parseDestination("")).toBeNull();
    expect(parseDestination("   ")).toBeNull();
  });

  it("returns null for undefined/null", () => {
    expect(parseDestination(null)).toBeNull();
    expect(parseDestination(undefined)).toBeNull();
  });

  it("parses a plain country name", () => {
    expect(parseDestination("Germany")).toEqual({ type: "country", name: "Germany" });
  });

  it("trims whitespace from a country name", () => {
    expect(parseDestination("  Japan  ")).toEqual({ type: "country", name: "Japan" });
  });

  it("parses a 'City, Country' string as a city", () => {
    expect(parseDestination("Paris, France")).toEqual({
      type: "city",
      cityName: "Paris",
      countryName: "France",
    });
  });

  it("trims whitespace from city and country parts", () => {
    expect(parseDestination("  Berlin ,  Germany  ")).toEqual({
      type: "city",
      cityName: "Berlin",
      countryName: "Germany",
    });
  });

  it("handles only the first comma as the separator", () => {
    // e.g. "New York, New York, USA" → city = "New York", country = "New York, USA"
    const result = parseDestination("New York, New York, USA");
    expect(result.type).toBe("city");
    expect(result.cityName).toBe("New York");
    expect(result.countryName).toBe("New York, USA");
  });
});

// ─── countryInWishlist ───────────────────────────────────────────────────────

describe("countryInWishlist", () => {
  const wishlist = [
    { name: { common: "Germany" } },
    { name: { common: "France" } },
  ];

  it("returns true when country is in the wishlist", () => {
    expect(countryInWishlist(wishlist, "Germany")).toBe(true);
  });

  it("returns false when country is not in the wishlist", () => {
    expect(countryInWishlist(wishlist, "Italy")).toBe(false);
  });

  it("returns false for an empty wishlist", () => {
    expect(countryInWishlist([], "Germany")).toBe(false);
  });
});

// ─── cityInWishlist ──────────────────────────────────────────────────────────

describe("cityInWishlist", () => {
  const cityWishlist = [
    { name: "Paris", country: "France" },
    { name: "Berlin", country: "Germany" },
  ];

  it("returns true when city is in the wishlist", () => {
    expect(cityInWishlist(cityWishlist, "Paris", "France")).toBe(true);
  });

  it("returns false when city is not in the wishlist", () => {
    expect(cityInWishlist(cityWishlist, "Rome", "Italy")).toBe(false);
  });

  it("requires both name AND country to match", () => {
    expect(cityInWishlist(cityWishlist, "Paris", "Germany")).toBe(false);
  });
});

// ─── Full remove-after-save flow (integration) ───────────────────────────────

function AllProviders({ children }) {
  return (
    <WishlistProvider>
      <CityWishlistProvider>
        <VisitedProvider>{children}</VisitedProvider>
      </CityWishlistProvider>
    </WishlistProvider>
  );
}

describe("Trip save → remove country from favourites", () => {
  it("removing a country from wishlist after saving a trip", async () => {
    const { result } = renderHook(
      () => ({ wl: useWishlist(), vis: useVisited() }),
      { wrapper: AllProviders }
    );

    const germany = { name: { common: "Germany" } };
    await act(async () => result.current.wl.toggleWishlist(germany));
    expect(result.current.wl.isWishlisted("Germany")).toBe(true);

    // Simulate: user saves trip to "Germany", then removes it from favourites
    await act(async () => result.current.wl.toggleWishlist(germany));
    expect(result.current.wl.isWishlisted("Germany")).toBe(false);
  });

  it("marking a country as visited while removing from favourites", async () => {
    const { result } = renderHook(
      () => ({ wl: useWishlist(), vis: useVisited() }),
      { wrapper: AllProviders }
    );

    const france = { name: { common: "France" } };
    await act(async () => result.current.wl.toggleWishlist(france));
    // Save trip → mark visited + remove from wishlist
    await act(async () => {
      result.current.wl.toggleWishlist(france);
      result.current.vis.addVisitedCountry("France");
    });
    expect(result.current.wl.isWishlisted("France")).toBe(false);
    expect(result.current.vis.isVisitedCountry("France")).toBe(true);
  });

  it("keeping a country in favourites while marking as visited", async () => {
    const { result } = renderHook(
      () => ({ wl: useWishlist(), vis: useVisited() }),
      { wrapper: AllProviders }
    );

    const italy = { name: { common: "Italy" } };
    await act(async () => result.current.wl.toggleWishlist(italy));
    // Mark visited but keep in wishlist
    await act(async () => result.current.vis.addVisitedCountry("Italy"));
    expect(result.current.wl.isWishlisted("Italy")).toBe(true);
    expect(result.current.vis.isVisitedCountry("Italy")).toBe(true);
  });
});

describe("Trip save → remove city from favourites", () => {
  it("removing a city from city wishlist after saving a trip", async () => {
    const { result } = renderHook(
      () => ({ cwl: useCityWishlist(), vis: useVisited() }),
      { wrapper: AllProviders }
    );

    const paris = { name: "Paris", country: "France" };
    await act(async () => result.current.cwl.toggleCityWishlist(paris));
    expect(result.current.cwl.isCityWishlisted("Paris", "France")).toBe(true);

    // Save trip → remove from city wishlist
    await act(async () => result.current.cwl.toggleCityWishlist(paris));
    expect(result.current.cwl.isCityWishlisted("Paris", "France")).toBe(false);
  });

  it("marking a city as visited while removing from favourites", async () => {
    const { result } = renderHook(
      () => ({ cwl: useCityWishlist(), vis: useVisited() }),
      { wrapper: AllProviders }
    );

    const berlin = { name: "Berlin", country: "Germany" };
    await act(async () => result.current.cwl.toggleCityWishlist(berlin));
    await act(async () => {
      result.current.cwl.toggleCityWishlist(berlin);
      result.current.vis.addVisitedCity("Berlin", "Germany");
    });
    expect(result.current.cwl.isCityWishlisted("Berlin", "Germany")).toBe(false);
    expect(result.current.vis.isVisitedCity("Berlin", "Germany")).toBe(true);
  });

  it("keeping a city in favourites while marking as visited", async () => {
    const { result } = renderHook(
      () => ({ cwl: useCityWishlist(), vis: useVisited() }),
      { wrapper: AllProviders }
    );

    const tokyo = { name: "Tokyo", country: "Japan" };
    await act(async () => result.current.cwl.toggleCityWishlist(tokyo));
    await act(async () => result.current.vis.addVisitedCity("Tokyo", "Japan"));
    expect(result.current.cwl.isCityWishlisted("Tokyo", "Japan")).toBe(true);
    expect(result.current.vis.isVisitedCity("Tokyo", "Japan")).toBe(true);
  });
});