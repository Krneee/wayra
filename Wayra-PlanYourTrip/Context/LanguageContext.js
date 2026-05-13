import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const translations = {
  de: {
    "Profile": "Profil",
    "World Explorer": "Weltentdecker",
    "Countries": "Länder",
    "Cities": "Städte",
    "Trips": "Reisen",
    "SETTINGS": "EINSTELLUNGEN",
    "Dark Mode": "Dunkler Modus",
    "Countries Visited": "Besuchte Länder",
    "Cities Visited": "Besuchte Städte",
    "No countries visited yet": "Noch keine Länder besucht",
    "Mark countries as visited while exploring": "Markiere Länder beim Entdecken als besucht",
    "No cities visited yet": "Noch keine Städte besucht",
    "Mark cities as visited while exploring": "Markiere Städte beim Entdecken als besucht",
    "Permission required": "Berechtigung erforderlich",
    "Please allow access to your photo library to set a profile picture.": "Bitte gewähre Zugriff auf deine Fotobibliothek, um ein Profilbild zu setzen.",
    "Language": "Sprache",
    "Deutsch": "Deutsch",
    "Delete Trip": "Reise löschen",
    "Are you sure you want to delete this trip?": "Möchtest du diese Reise wirklich löschen?",
    "Delete": "Löschen",
    "No trips yet": "Noch keine Reisen",
    "FROM": "VON",
    "TO": "BIS",
    "BOARDING PASS": "Boarding-Pass",
    "WAYRA": "WAYRA",
    "WAYRA Airways": "WAYRA Airways",
    "Add Trip ✈️": "Neu ✈️",
    "Could not load countries. Check your connection.": "Länder konnten nicht geladen werden. Überprüfe deine Verbindung.",
    "Search for a country...": "Suche nach einem Land...",
    "Explore the World": "Die Welt entdecken",
    "Wishlist": "Merkliste",
    "Home": "Startseite",
    "Detail": "Details",
    "My Trips": "Meine Reisen",
    "Plan Your Trip": "Plane deine Reise",
    "Travel Form": "Reise Formular",
    "Please fill in all required fields: Where, From, and To.": "Bitte fülle alle Pflichtfelder aus: Ziel, Von und Bis.",
    "The start date cannot be later than the end date.": "Das Startdatum darf nicht nach dem Enddatum liegen.",
    "Error": "Fehler",
    "Where": "Ziel",
    "From": "Von",
    "To": "Bis",
    "Done": "Fertig",
    "Description": "Beschreibung",
    "Mark as visited (keep)": "Als besucht markieren (behalten)",
    "Close": "Schließen",
    "Choose from favourites...": "Aus Favoriten wählen...",
    "When?": "Wann?",
    "Till when?": "Bis wann?",
    "Notes, plans, things to do...": "Notizen, Pläne, Dinge zu tun...",
    "Save Trip ✈️": "Speichern ✈️",
    "Save trip?": "Reise speichern?",
    "Do you want to remove": "Möchtest du entfernen",
    "from your favourites or mark it as visited?": "aus deinen Favoriten oder als besucht markieren?",
    "As visited & remove from favourites": "Als besucht markieren & aus Favoriten entfernen",
    "Countries are loading...": "Länder werden geladen...",
    "No countries saved yet": "Noch keine Länder gespeichert",
    "No cities saved yet": "Noch keine Städte gespeichert",
    "Cities to Explore": "Städte entdecken",
    "No City data for non Touristic countries": "Keine Städtedaten für nicht-touristische Länder",
    "Country not found": "Land nicht gefunden",
    "Region": "Region",
    "Capital": "Hauptstadt",
    "Population": "Bevölkerung",
    "Currency": "Währung",
    "Languages": "Sprachen",
    "Local Time": "Ortszeit",
    "Weather": "Wetter",
    "Unavailable": "Nicht verfügbar",
    "Open in Google Maps": "Auf Google Maps öffnen",
    "View on Google Maps": "Auf Google Maps ansehen",
    "Clear sky": "Klarer Himmel",
    "Mainly clear": "Überwiegend klar",
    "Partly cloudy": "Teilweise bewölkt",
    "Overcast": "Bedeckt",
    "Foggy": "Neblig",
    "Icy fog": "Eisnebel",
    "Light drizzle": "Leichter Nieselregen",
    "Drizzle": "Nieselregen",
    "Heavy drizzle": "Starker Nieselregen",
    "Light rain": "Leichter Regen",
    "Rain": "Regen",
    "Heavy rain": "Starker Regen",
    "Light snow": "Leichter Schnee",
    "Snow": "Schnee",
    "Heavy snow": "Starker Schnee",
    "Snow grains": "Schneegriesel",
    "Rain showers": "Regenschauer",
    "Heavy showers": "Starke Schauer",
    "Snow showers": "Schneeschauer",
    "Heavy snow showers": "Starke Schneeschauer",
    "Thunderstorm": "Gewitter",
    "Unknown": "Unbekannt",
    "Adventure": "Abenteuer",
    "Architecture": "Architektur",
    "Beach": "Strand",
    "Culture": "Kultur",
    "Gastronomy": "Gastronomie",
    "Historical City": "Historische Stadt",
    "Luxury": "Luxus",
    "Markets": "Märkte",
    "Metropolis": "Metropole",
    "Nature": "Natur",
    "Party": "Nachtleben",
    "Romantic": "Romantisch",
    "Shopping": "Shopping",
    "Spiritual": "Spirituell",
    "Water Sports": "Wassersport",
    "Winter Sports": "Wintersport",
  },
};

const LanguageContext = createContext({
  language: "en",
  setLanguage: () => {},
  t: (k) => k,
});

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    AsyncStorage.getItem("language")
      .then((val) => {
        if (val) setLanguage(val);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("language", language).catch(() => {});
  }, [language]);

  const t = (key) => {
    if (!key && key !== 0) return "";
    if (language === "en") return key;
    return translations[language] && translations[language][key]
      ? translations[language][key]
      : key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
