import { useClerk } from "@clerk/clerk-expo";
import { JazzExpoProviderWithClerk } from "jazz-tools/expo";
import type React from "react";

export function JazzAndAuth({ children }: { children: React.ReactNode }) {
  const clerk = useClerk();
  return (
    <JazzExpoProviderWithClerk
      clerk={clerk}
      sync={{ peer: `wss://cloud.jazz.tools/?key=${process.env.EXPO_JAZZ_API_KEY}` }}
    >
      {children}
    </JazzExpoProviderWithClerk>
  );
}
