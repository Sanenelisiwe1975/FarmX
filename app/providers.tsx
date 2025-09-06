"use client";

import { type ReactNode } from "react";
import { base } from "wagmi/chains";
import { MiniKitProvider } from "@coinbase/onchainkit/minikit";

export function Providers({ children, apiKey, projectName, iconUrl }: { children: ReactNode; apiKey: string; projectName: string; iconUrl: string }) {
  return (
    <MiniKitProvider
      apiKey={apiKey}
      chain={base}
      config={{
        appearance: {
          mode: "auto",
          theme: "mini-app-theme",
          name: projectName,
          logo: iconUrl,
        },
      }}
    >
      {children}
    </MiniKitProvider>
  );
}