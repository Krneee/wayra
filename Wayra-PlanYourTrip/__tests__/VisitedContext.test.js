import { renderHook, act } from "@testing-library/react-native";
import { VisitedProvider, useVisited } from "../Context/VisitedContext";

const wrapper = ({ children }) => <VisitedProvider>{children}</VisitedProvider>;

describe("VisitedContext — countries", () => {
  it("starts with no visited countries", () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    expect(result.current.visitedCountries).toEqual([]);
  });

  it("toggleVisitedCountry adds a country", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.toggleVisitedCountry("Germany"));
    expect(result.current.visitedCountries).toContain("Germany");
  });

  it("toggleVisitedCountry removes an already-visited country", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.toggleVisitedCountry("Germany"));
    await act(async () => result.current.toggleVisitedCountry("Germany"));
    expect(result.current.visitedCountries).not.toContain("Germany");
  });

  it("isVisitedCountry returns true after adding", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.addVisitedCountry("France"));
    expect(result.current.isVisitedCountry("France")).toBe(true);
  });

  it("isVisitedCountry returns false before adding", () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    expect(result.current.isVisitedCountry("France")).toBe(false);
  });

  it("addVisitedCountry does not add duplicates", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.addVisitedCountry("Italy"));
    await act(async () => result.current.addVisitedCountry("Italy"));
    expect(result.current.visitedCountries.filter((c) => c === "Italy")).toHaveLength(1);
  });

  it("removeVisitedCountry removes correctly", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.addVisitedCountry("Spain"));
    await act(async () => result.current.removeVisitedCountry("Spain"));
    expect(result.current.isVisitedCountry("Spain")).toBe(false);
  });
});

describe("VisitedContext — cities", () => {
  it("starts with no visited cities", () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    expect(result.current.visitedCities).toEqual([]);
  });

  it("toggleVisitedCity adds a city", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.toggleVisitedCity("Paris", "France"));
    expect(result.current.isVisitedCity("Paris", "France")).toBe(true);
  });

  it("toggleVisitedCity removes an already-visited city", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.toggleVisitedCity("Paris", "France"));
    await act(async () => result.current.toggleVisitedCity("Paris", "France"));
    expect(result.current.isVisitedCity("Paris", "France")).toBe(false);
  });

  it("isVisitedCity distinguishes same city name in different countries", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.addVisitedCity("Vienna", "Austria"));
    expect(result.current.isVisitedCity("Vienna", "Austria")).toBe(true);
    expect(result.current.isVisitedCity("Vienna", "USA")).toBe(false);
  });

  it("addVisitedCity does not add duplicates", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.addVisitedCity("Rome", "Italy"));
    await act(async () => result.current.addVisitedCity("Rome", "Italy"));
    const count = result.current.visitedCities.filter(
      (c) => c.name === "Rome" && c.country === "Italy"
    ).length;
    expect(count).toBe(1);
  });

  it("removeVisitedCity removes the correct city only", async () => {
    const { result } = renderHook(() => useVisited(), { wrapper });
    await act(async () => result.current.addVisitedCity("Rome", "Italy"));
    await act(async () => result.current.addVisitedCity("Milan", "Italy"));
    await act(async () => result.current.removeVisitedCity("Rome", "Italy"));
    expect(result.current.isVisitedCity("Rome", "Italy")).toBe(false);
    expect(result.current.isVisitedCity("Milan", "Italy")).toBe(true);
  });
});