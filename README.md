# Wayra — PlanYourTrip

Eine moderne Reise-App zum Entdecken, Planen und Speichern von Reisezielen. Dieses Repository enthält die User Stories und Anforderungen für die App.

## Inhaltsverzeichnis

- Überblick
- User Stories
  - Weltkarte erkunden
  - Länderinformationen anzeigen
  - Städte entdecken
  - Wetter und lokale Infos prüfen
  - Reiseziele speichern
  - Reiseinspiration erhalten
  - Reiseplanung erstellen
- App-Prompt & Hauptfunktionen
- Zusätzliche Funktionen
- Design & UX
- Mitmachen

## Überblick

Ziel der App: Nutzer sollen Länder und Städte interaktiv entdecken, Informationen (Uhrzeit, Wetter, Währung, Hauptstadt) schnell einsehen, Favoriten speichern und persönliche Reisepläne erstellen können.

---

## User Stories

## **1. Weltkarte erkunden**

**User Story:**

Als Nutzer möchte ich eine interaktive Weltkarte oder eine übersichtliche Länderliste nutzen können, damit ich Länder einfach entdecken und auswählen kann.

**Akzeptanzkriterien:**

- (Die Weltkarte wird beim App-Start vollständig geladen angezeigt.)
- Länder sind visuell klar ersichtlich und anklickbar.
- Beim Klick auf ein Land öffnet sich die Länder-Detailansicht.
- Die Karte unterstützt Zoom- und Pan-Funktion. / Die Länderliste unterstützt verschiedene Filter- und Suchoptionen

---

## **2. Länderinformationen anzeigen**

**User Story:**

Als Nutzer möchte ich auf ein Land klicken und wichtige Informationen sehen, damit ich schnell einen Überblick über Reiseziele bekomme.

**Akzeptanzkriterien:**

- Nach Auswahl eines Landes werden folgende Daten angezeigt:
    - Hauptstadt
    - Währung
    - Uhrzeit (Live-Anzeige)
    - Wetterdaten
    - Kurze Länderbeschreibung
- Informationen werden innerhalb von maximal 2 Sekunden geladen.
- Die Darstellung ist übersichtlich und strukturiert.

---

## **3. Städte entdecken**

**User Story:**

Als Nutzer möchte ich innerhalb eines Landes verschiedene Städte ansehen können, damit ich passende Reiseziele für meine Interessen finde.

**Akzeptanzkriterien:**

- Jede Länder-Detailseite zeigt eine Liste der wichtigsten Städte.
- Jede Stadt ist anklickbar.
- Beim Klick auf eine Stadt öffnet sich eine Stadt-Detailseite.
- Städte enthalten mindestens Bild und Kurzbeschreibung.

---

## **4. Wetter und lokale Infos prüfen**

**User Story:**

Als Nutzer möchte ich das aktuelle Wetter, die Uhrzeit und grundlegende Infos eines Landes sehen, damit ich meine Reise besser planen kann.

**Akzeptanzkriterien:**

- Wetterdaten werden in Echtzeit oder regelmäßig aktualisiert.
- Uhrzeit des Landes wird korrekt angezeigt (Zeitzone berücksichtigt).
- Wetter zeigt mindestens Temperatur und Wetterzustand (z. B. sonnig, bewölkt).
- Daten sind klar visuell dargestellt (Icons + Text).

---

## **5. Reiseziele speichern**

**User Story:**

Als Nutzer möchte ich Städte und Länder in einer Favoritenliste speichern können, damit ich meine zukünftigen Reisen planen und organisieren kann.

**Akzeptanzkriterien:**

- Nutzer kann Länder und Städte mit einem Klick speichern.
- Gespeicherte Ziele sind im Profil oder Favoritenbereich sichtbar.
- Nutzer kann gespeicherte Ziele wieder entfernen.
- Daten bleiben nach Logout/Login erhalten.

---

## **6. Reiseinspiration erhalten (Optional)**

**User Story:**

Als Nutzer möchte ich Empfehlungen für Reiseziele basierend auf meinen Interessen bekommen, damit ich neue Orte entdecken kann, die zu mir passen.

**Akzeptanzkriterien:**

- System zeigt personalisierte Reisevorschläge an.
- Empfehlungen basieren auf gespeicherten Favoriten oder Auswahlverhalten.
- Nutzer kann Empfehlungen filtern (z. B. Strand, Stadt, Natur).
- Empfehlungen werden regelmäßig aktualisiert.

## **7. Reiseplanung erstellen**

**User Story:**

Als Nutzer möchte ich eine persönliche Reiseroute (Itinerary) erstellen können, damit ich meine Reise strukturiert planen kann.

**Akzeptanzkriterien:**

- Nutzer kann Städte zu einer Reise hinzufügen.
- Reihenfolge der Reiseziele kann angepasst werden.
- Reiseplan kann gespeichert und bearbeitet werden.
- Jeder Reiseplan hat Datum und Titel.
