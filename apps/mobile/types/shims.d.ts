declare module "react-native/Libraries/Utilities/PolyfillFunctions" {
  export function polyfillGlobal<T>(name: string, getValue: () => T): void;
}

declare module "readable-stream" {
  import type { Readable as NodeReadable } from "node:stream";
  export class Readable extends NodeReadable {}
}

declare module "react-instantsearch-native";
declare module "react-instantsearch-core";
