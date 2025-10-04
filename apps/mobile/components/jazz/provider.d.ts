import type { PropsWithChildren } from "react";

export type Props = PropsWithChildren<{
  peer?: `wss://${string}` | `ws://${string}`;
}>;

export declare function JazzRootProvider(props: Props): JSX.Element;
