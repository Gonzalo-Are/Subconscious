import { useClerk } from "@clerk/clerk-expo";
import { JazzReactProviderWithClerk } from "jazz-tools/react";
import type React from "react";

export function JazzAndAuth({ children }: { children: React.ReactNode }) {
  const clerk = useClerk();
  return (
    <JazzReactProviderWithClerk
      clerk={clerk}
      sync={{ peer: `wss://cloud.jazz.tools/?key=${process.env.EXPO_PUBLIC_JAZZ_API_KEY}` }}
    >
      {children}
    </JazzReactProviderWithClerk>
  );
}
