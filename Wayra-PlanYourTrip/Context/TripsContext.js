import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const TripsContext = createContext({
  trips: [],
  addTrip: () => {},
  removeTrip: () => {},
  updateTrip: () => {},
});

// Provides trip CRUD operations backed by AsyncStorage for persistence across app restarts.
export const TripsProvider = ({ children }) => {
  const [trips, setTrips] = useState([]);

  // Load saved trips from AsyncStorage on mount.
  useEffect(() => {
    AsyncStorage.getItem("trips")
      .then((val) => {
        if (val) {
          try { setTrips(JSON.parse(val)); } catch {}
        }
      })
      .catch(() => {});
  }, []);

  // Saves the current trips array to AsyncStorage.
  const persist = (next) =>
    AsyncStorage.setItem("trips", JSON.stringify(next)).catch(() => {});

  // Appends a new trip and persists the updated list.
  const addTrip = (trip) => {
    setTrips((prev) => {
      const next = [...prev, trip];
      persist(next);
      return next;
    });
  };

  // Merges `changes` into the matching trip and persists the result.
  const updateTrip = (id, changes) => {
    setTrips((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, ...changes } : t));
      persist(next);
      return next;
    });
  };

  // Filters out the trip with the given id and persists the remaining list.
  const removeTrip = (id) => {
    setTrips((prev) => {
      const next = prev.filter((t) => t.id !== id);
      persist(next);
      return next;
    });
  };

  return (
    <TripsContext.Provider value={{ trips, addTrip, removeTrip, updateTrip }}>
      {children}
    </TripsContext.Provider>
  );
};

export const useTrips = () => useContext(TripsContext);
