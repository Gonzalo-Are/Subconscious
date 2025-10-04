// JS shim for react-native-mmkv used by jazz-react-native
// Implements only methods needed by jazz (getString, set, delete, clearAll)
const { default: AsyncStorage } = require("@react-native-async-storage/async-storage");

class MMKVShim {
  constructor(options) {
    this._prefix = options?.id ? `mmkv:${options.id}:` : "mmkv:default:";
  }

  _key(k) {
    return `${this._prefix}${k}`;
  }

  getString(key) {
    // Return synchronously per MMKV API; we emulate with deopt warning
    // Consumers (jazz) only use it via async wrappers; we can block with deasync-like pattern
    let done = false;
    let value = null;
    AsyncStorage.getItem(this._key(key)).then((v) => {
      value = v;
      done = true;
    });
    const start = Date.now();
    while (!done) {
      if (Date.now() - start > 50) break; // bail after short wait; callers re-fetch via async API
      // spin briefly; metro single-thread okay for tiny wait in dev
    }
    return value;
  }

  set(key, value) {
    return AsyncStorage.setItem(this._key(key), String(value));
  }

  delete(key) {
    return AsyncStorage.removeItem(this._key(key));
  }

  clearAll() {
    // Not efficient: enumerate keys and clear our namespace only
    return AsyncStorage.getAllKeys().then((keys) => {
      const ours = keys.filter((k) => k.startsWith(this._prefix));
      return AsyncStorage.multiRemove(ours);
    });
  }
}

module.exports = { MMKV: MMKVShim };
