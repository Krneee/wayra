import { renderHook, act } from "@testing-library/react-native";
import { CityWishlistProvider, useCityWishlist } from "../Context/CityWishlistContext";

const paris = { name: "Paris", country: "France", photo: "paris.jpg" };
const berlin = { name: "Berlin", country: "Germany", photo: "berlin.jpg" };

const wrapper = ({ children }) => (
  <CityWishlistProvider>{children}</CityWishlistProvider>
);

describe("CityWishlistContext", () => {
  it("starts with an empty city wishlist", () => {
    const { result } = renderHook(() => useCityWishlist(), { wrapper });
    expect(result.current.cityWishlist).toEqual([]);
  });

  it("adds a city when toggled", async () => {
    const { result } = renderHook(() => useCityWishlist(), { wrapper });
    await act(async () => result.current.toggleCityWishlist(paris));
    expect(result.current.cityWishlist).toHaveLength(1);
    expect(result.current.cityWishlist[0].name).toBe("Paris");
  });

  it("removes a city when toggled a second time", async () => {
    const { result } = renderHook(() => useCityWishlist(), { wrapper });
    await act(async () => result.current.toggleCityWishlist(paris));
    await act(async () => result.current.toggleCityWishlist(paris));
    expect(result.current.cityWishlist).toHaveLength(0);
  });

  it("isCityWishlisted returns true for a saved city", async () => {
    const { result } = renderHook(() => useCityWishlist(), { wrapper });
    await act(async () => result.current.toggleCityWishlist(paris));
    expect(result.current.isCityWishlisted("Paris", "France")).toBe(true);
  });

  it("isCityWishlisted returns false for an unsaved city", () => {
    const { result } = renderHook(() => useCityWishlist(), { wrapper });
    expect(result.current.isCityWishlisted("Paris", "France")).toBe(false);
  });

  it("distinguishes cities with the same name in different countries", async () => {
    const { result } = renderHook(() => useCityWishlist(), { wrapper });
    const springfieldUS = { name: "Springfield", country: "USA" };
    const springfieldUK = { name: "Springfield", country: "UK" };
    await act(async () => result.current.toggleCityWishlist(springfieldUS));
    expect(result.current.isCityWishlisted("Springfield", "USA")).toBe(true);
    expect(result.current.isCityWishlisted("Springfield", "UK")).toBe(false);
  });

  it("handles multiple cities independently", async () => {
    const { result } = renderHook(() => useCityWishlist(), { wrapper });
    await act(async () => result.current.toggleCityWishlist(paris));
    await act(async () => result.current.toggleCityWishlist(berlin));
    expect(result.current.cityWishlist).toHaveLength(2);
    await act(async () => result.current.toggleCityWishlist(paris));
    expect(result.current.cityWishlist).toHaveLength(1);
    expect(result.current.isCityWishlisted("Berlin", "Germany")).toBe(true);
  });
});