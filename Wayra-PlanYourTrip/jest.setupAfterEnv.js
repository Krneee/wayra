// Clear AsyncStorage mock between tests to prevent state bleed
const AsyncStorage = require("@react-native-async-storage/async-storage");
beforeEach(async () => {
  await AsyncStorage.clear();
});
