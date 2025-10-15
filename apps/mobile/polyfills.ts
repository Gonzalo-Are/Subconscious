// Polyfills required by Jazz Tools in React Native
import "react-native-get-random-values";
import "@azure/core-asynciterator-polyfill";
import "react-native-url-polyfill/auto";

import { Buffer } from "@craftzdog/react-native-buffer";
// Buffer
import { polyfillGlobal } from "react-native/Libraries/Utilities/PolyfillFunctions";
if (typeof (globalThis as unknown as { Buffer?: unknown }).Buffer === "undefined") {
  polyfillGlobal("Buffer", () => Buffer);
}

// ReadableStream (fallback for RN)
import { Readable } from "readable-stream";
if (typeof (globalThis as unknown as { ReadableStream?: unknown }).ReadableStream === "undefined") {
  polyfillGlobal("ReadableStream", () => Readable as unknown as typeof ReadableStream);
}
