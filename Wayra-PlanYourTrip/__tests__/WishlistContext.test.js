import { renderHook, act } from "@testing-library/react-native";
import { WishlistProvider, useWishlist } from "../Context/WishlistContext";

const germany = { name: { common: "Germany" }, flags: { png: "de.png" } };
const france = { name: { common: "France" }, flags: { png: "fr.png" } };

const wrapper = ({ children }) => <WishlistProvider>{children}</WishlistProvider>;

describe("WishlistContext", () => {
  it("starts with an empty wishlist", () => {
    const { result } = renderHook(() => useWishlist(), { wrapper });
    expect(result.current.wishlist).toEqual([]);
  });

  it("adds a country when toggled", async () => {
    const { result } = renderHook(() => useWishlist(), { wrapper });
    await act(async () => result.current.toggleWishlist(germany));
    expect(result.current.wishlist).toHaveLength(1);
    expect(result.current.wishlist[0].name.common).toBe("Germany");
  });

  it("removes a country when toggled a second time", async () => {
    const { result } = renderHook(() => useWishlist(), { wrapper });
    await act(async () => result.current.toggleWishlist(germany));
    await act(async () => result.current.toggleWishlist(germany));
    expect(result.current.wishlist).toHaveLength(0);
  });

  it("does not add duplicates", async () => {
    const { result } = renderHook(() => useWishlist(), { wrapper });
    await act(async () => result.current.toggleWishlist(germany));
    await act(async () => result.current.toggleWishlist(germany));
    await act(async () => result.current.toggleWishlist(germany));
    // two toggles add then remove; third toggle adds again → length 1
    expect(result.current.wishlist).toHaveLength(1);
  });

  it("isWishlisted returns true for a saved country", async () => {
    const { result } = renderHook(() => useWishlist(), { wrapper });
    await act(async () => result.current.toggleWishlist(germany));
    expect(result.current.isWishlisted("Germany")).toBe(true);
  });

  it("isWishlisted returns false for an unsaved country", () => {
    const { result } = renderHook(() => useWishlist(), { wrapper });
    expect(result.current.isWishlisted("Germany")).toBe(false);
  });

  it("handles multiple countries independently", async () => {
    const { result } = renderHook(() => useWishlist(), { wrapper });
    await act(async () => result.current.toggleWishlist(germany));
    await act(async () => result.current.toggleWishlist(france));
    expect(result.current.wishlist).toHaveLength(2);
    expect(result.current.isWishlisted("Germany")).toBe(true);
    expect(result.current.isWishlisted("France")).toBe(true);
  });

  it("removing one country does not affect others", async () => {
    const { result } = renderHook(() => useWishlist(), { wrapper });
    await act(async () => result.current.toggleWishlist(germany));
    await act(async () => result.current.toggleWishlist(france));
    await act(async () => result.current.toggleWishlist(germany));
    expect(result.current.isWishlisted("Germany")).toBe(false);
    expect(result.current.isWishlisted("France")).toBe(true);
  });
});