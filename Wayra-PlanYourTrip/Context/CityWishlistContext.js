import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CityWishlistContext = createContext({
  cityWishlist: [],
  toggleCityWishlist: () => {},
  isCityWishlisted: () => false,
  isLoading: true,
});

// Provides city wishlist state loaded from and persisted to AsyncStorage.
export const CityWishlistProvider = ({ children }) => {
  const [cityWishlist, setCityWishlist] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load wishlist from AsyncStorage on mount
  useEffect(() => {
    AsyncStorage.getItem("cityWishlist")
      .then((val) => {
        if (val) {
          try { setCityWishlist(JSON.parse(val)); } catch {}
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);


  // Toggles a city in the wishlist. If it's already there, it removes it; if not, it adds it.
  const toggleCityWishlist = (city) => {
    setCityWishlist((prev) => {
      const key = `${city.name}-${city.country}`;
      const exists = prev.some((c) => `${c.name}-${c.country}` === key);
      const next = exists
        ? prev.filter((c) => `${c.name}-${c.country}` !== key)
        : [...prev, city];
      AsyncStorage.setItem("cityWishlist", JSON.stringify(next)).catch(() => {});
      return next;
    });
  };


  // Checks if a city is in the wishlist by comparing both name and country.
  const isCityWishlisted = (cityName, countryName) =>
    cityWishlist.some((c) => c.name === cityName && c.country === countryName);

  return (
    <CityWishlistContext.Provider
      value={{ cityWishlist, toggleCityWishlist, isCityWishlisted, isLoading }}
    >
      {children}
    </CityWishlistContext.Provider>
  );
};

export const useCityWishlist = () => useContext(CityWishlistContext);