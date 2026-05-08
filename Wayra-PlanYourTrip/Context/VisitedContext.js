import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// VisitedContext
// Provides a simple in-memory list of visited countries and cities
// and persists them to AsyncStorage so data survives app restarts.
// Use `VisitedProvider` to wrap the app and `useVisited()` to access.

const VisitedContext = createContext({
  visitedCountries: [],
  visitedCities: [],
  addVisitedCountry: () => {},
  addVisitedCity: () => {},
  isVisitedCountry: () => false,
  isVisitedCity: () => false,
  isLoading: true,
});

export const VisitedProvider = ({ children }) => {
  const [visitedCountries, setVisitedCountries] = useState([]);
  const [visitedCities, setVisitedCities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load saved visited data from AsyncStorage on first render.
    AsyncStorage.getItem("visited").then((val) => {
      if (val) {
        try {
          const parsed = JSON.parse(val);
          setVisitedCountries(parsed.countries || []);
          setVisitedCities(parsed.cities || []);
        } catch (e) {
          // If parsing fails, reset to empty lists.
          setVisitedCountries([]);
          setVisitedCities([]);
        }
      }
      setIsLoading(false);
    });
  }, []);

  // Helper to persist visited countries and cities together
  const persist = (countries, cities) => {
    AsyncStorage.setItem("visited", JSON.stringify({ countries, cities }));
  };

  // Add a country to visited list and persist the change
  const addVisitedCountry = (countryName) => {
    setVisitedCountries((prev) => {
      if (prev.includes(countryName)) return prev;
      const next = [...prev, countryName];
      // Save after updating
      persist(next, visitedCities);
      return next;
    });
  };

  // Remove a country from visited list and persist the change
  const removeVisitedCountry = (countryName) => {
    setVisitedCountries((prev) => {
      const next = prev.filter((c) => c !== countryName);
      // Save after removing
      persist(next, visitedCities);
      return next;
    });
  };


  // Add a city to visited list and persist the change
  const addVisitedCity = (cityName, countryName) => {
    setVisitedCities((prev) => {
      const key = `${cityName}-${countryName}`;
      const exists = prev.some((c) => `${c.name}-${c.country}` === key);
      if (exists) return prev;
      const next = [...prev, { name: cityName, country: countryName }];
      // Append city and persist both lists
      persist(visitedCountries, next);
      return next;
    });
  };

  // Remove a city from visited list and persist the change
  const removeVisitedCity = (cityName, countryName) => {
    setVisitedCities((prev) => {
      const next = prev.filter((c) => !(c.name === cityName && c.country === countryName));
      // Remove the city and persist
      persist(visitedCountries, next);
      return next;
    });
  };

  // Toggle functions for convenience
  const toggleVisitedCountry = (countryName) => {
    if (visitedCountries.includes(countryName)) removeVisitedCountry(countryName);
    else addVisitedCountry(countryName);
  };

  const toggleVisitedCity = (cityName, countryName) => {
    const exists = visitedCities.some((c) => c.name === cityName && c.country === countryName);
    if (exists) removeVisitedCity(cityName, countryName);
    else addVisitedCity(cityName, countryName);
  };

  // Returns true if the country name is in the visited list.
  const isVisitedCountry = (countryName) => visitedCountries.includes(countryName);
  // Returns true if the city-country pair is in the visited list.
  const isVisitedCity = (cityName, countryName) =>
    visitedCities.some((c) => c.name === cityName && c.country === countryName);


  return (
    <VisitedContext.Provider
      value={{
        visitedCountries,
        visitedCities,
        addVisitedCountry,
        addVisitedCity,
        removeVisitedCountry,
        removeVisitedCity,
        toggleVisitedCountry,
        toggleVisitedCity,
        isVisitedCountry,
        isVisitedCity,
        isLoading,
      }}
    >
      {children}
    </VisitedContext.Provider>
  );
};

export const useVisited = () => useContext(VisitedContext);
