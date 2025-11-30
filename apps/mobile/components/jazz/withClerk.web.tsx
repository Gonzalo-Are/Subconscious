import { AppAccountSchema } from "@/components/jazz/schema";
import { JAZZ_API_KEY } from "@/constants/env";
import { useClerk } from "@clerk/clerk-expo";
import { JazzReactProviderWithClerk } from "jazz-tools/react";
import type React from "react";

interface JazzAndAuthProps {
  children: React.ReactNode;
}

export function JazzAndAuth({ children }: JazzAndAuthProps): React.ReactElement {
  const clerk = useClerk();
  return (
    <JazzReactProviderWithClerk
      clerk={clerk}
      AccountSchema={AppAccountSchema}
      sync={{
        peer: `wss://cloud.jazz.tools/?key=${JAZZ_API_KEY}`,
      }}
    >
      {children}
    </JazzReactProviderWithClerk>
  );
}
