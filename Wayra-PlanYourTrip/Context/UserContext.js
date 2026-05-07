import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const UserContext = createContext({
  username: "Traveler",
  profilePhoto: null,
  setUsername: () => {},
  setProfilePhoto: () => {},
});

export const UserProvider = ({ children }) => {
  const [username, setUsernameState] = useState("Traveler");
  const [profilePhoto, setProfilePhotoState] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem("userProfile").then((val) => {
      if (val) {
        try {
          const parsed = JSON.parse(val);
          if (parsed.username) setUsernameState(parsed.username);
          if (parsed.profilePhoto) setProfilePhotoState(parsed.profilePhoto);
        } catch (_) {}
      }
    });
  }, []);

  const setUsername = (name) => {
    setUsernameState(name);
    setProfilePhotoState((photo) => {
      AsyncStorage.setItem("userProfile", JSON.stringify({ username: name, profilePhoto: photo }));
      return photo;
    });
  };

  const setProfilePhoto = (uri) => {
    setProfilePhotoState(uri);
    setUsernameState((name) => {
      AsyncStorage.setItem("userProfile", JSON.stringify({ username: name, profilePhoto: uri }));
      return name;
    });
  };

  return (
    <UserContext.Provider value={{ username, profilePhoto, setUsername, setProfilePhoto }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);