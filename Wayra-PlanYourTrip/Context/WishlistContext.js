import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const WishlistContext = createContext({
  wishlist: [],
  toggleWishlist: () => {},
  isWishlisted: () => false,
});

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    AsyncStorage.getItem("wishlist").then((val) => {
      if (val) setWishlist(JSON.parse(val));
    });
  }, []);

  const toggleWishlist = (country) => {
    setWishlist((prev) => {
      const exists = prev.some((c) => c.name.common === country.name.common);
      const next = exists
        ? prev.filter((c) => c.name.common !== country.name.common)
        : [...prev, country];
      AsyncStorage.setItem("wishlist", JSON.stringify(next));
      return next;
    });
  };

  const isWishlisted = (countryName) =>
    wishlist.some((c) => c.name.common === countryName);

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isWishlisted }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);