import { JazzProvider } from "jazz-react";
import type { PropsWithChildren } from "react";

export type Props = PropsWithChildren<{
  peer?: `wss://${string}` | `ws://${string}`;
}>;

export function JazzRootProvider({ children, peer = "wss://cloud.jazz.tools/" as const }: Props) {
  return <JazzProvider sync={{ peer }}>{children}</JazzProvider>;
}
