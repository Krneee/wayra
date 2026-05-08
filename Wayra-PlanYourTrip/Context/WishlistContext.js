import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const WishlistContext = createContext({
  wishlist: [],
  toggleWishlist: () => {},
  isWishlisted: () => false,
  isLoading: true,
});

// Provides country wishlist state loaded from and persisted to AsyncStorage.
export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved wishlist from AsyncStorage on mount.
  useEffect(() => {
    AsyncStorage.getItem("wishlist")
      .then((val) => {
        if (val) {
          try { setWishlist(JSON.parse(val)); } catch {}
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  // Toggle a country in the wishlist
  const toggleWishlist = (country) => {
    setWishlist((prev) => {
      const exists = prev.some((c) => c.name.common === country.name.common);
      const next = exists
        ? prev.filter((c) => c.name.common !== country.name.common)
        : [...prev, country];
      AsyncStorage.setItem("wishlist", JSON.stringify(next)).catch(() => {});
      return next;
    });
  };
  // Check if a country is in the wishlist
  const isWishlisted = (countryName) =>
    wishlist.some((c) => c.name.common === countryName);

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isWishlisted, isLoading }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);