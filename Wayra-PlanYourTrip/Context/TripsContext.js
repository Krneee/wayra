import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const TripsContext = createContext({
  trips: [],
  addTrip: () => {},
  removeTrip: () => {},
  updateTrip: () => {},
});

export const TripsProvider = ({ children }) => {
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    AsyncStorage.getItem("trips")
      .then((val) => {
        if (val) {
          try { setTrips(JSON.parse(val)); } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const persist = (next) =>
    AsyncStorage.setItem("trips", JSON.stringify(next)).catch(() => {});

  const addTrip = (trip) => {
    setTrips((prev) => {
      const next = [...prev, trip];
      persist(next);
      return next;
    });
  };

  const updateTrip = (id, changes) => {
    setTrips((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, ...changes } : t));
      persist(next);
      return next;
    });
  };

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
