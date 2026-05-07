// Replace expo winter runtime lazy getters with static values.
// The getters call require() from inside a global property accessor,
// which Jest refuses to execute ("import outside scope of test code").
// This setup file runs after the jest-expo preset (which installs the getters),
// so we can safely replace them here before any test file loads.
(function patchExpoWinterGlobals() {
  const patches = {
    __ExpoImportMetaRegistry: { url: 'http://localhost/' },
    structuredClone: (val) => JSON.parse(JSON.stringify(val)),
    TextDecoder: typeof TextDecoder !== 'undefined' ? TextDecoder : undefined,
    TextDecoderStream: undefined,
    TextEncoderStream: undefined,
    URL: typeof URL !== 'undefined' ? URL : undefined,
    URLSearchParams: typeof URLSearchParams !== 'undefined' ? URLSearchParams : undefined,
  };

  for (const [name, value] of Object.entries(patches)) {
    const desc = Object.getOwnPropertyDescriptor(global, name);
    if (desc && typeof desc.get === 'function') {
      Object.defineProperty(global, name, {
        value,
        configurable: true,
        writable: true,
        enumerable: false,
      });
    }
  }
})();

// Mock AsyncStorage so tests never hit real device storage
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);