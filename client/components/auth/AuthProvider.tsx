"use client";

import React, { useEffect } from "react";
import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { setApiTokenProvider } from "@/lib/api";

interface AuthProviderProps {
  children: React.ReactNode;
}

function ClerkTokenBridge() {
  const { getToken } = useAuth();

  useEffect(() => {
    setApiTokenProvider(() => getToken());
    window.dispatchEvent(new CustomEvent("devmind:auth-ready"));
    return () => {
      setApiTokenProvider(undefined);
    };
  }, [getToken]);

  return null;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (!publishableKey) {
    // Graceful fallback for test or unconfigured environments
    return <>{children}</>;
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      appearance={{
        variables: {
          colorPrimary: "var(--signal)",
          colorBackground: "var(--bg-0)",
          colorForeground: "var(--fg-0)",
          colorInput: "var(--bg-1)",
          colorInputForeground: "var(--fg-0)",
        },
      }}
    >
      <ClerkTokenBridge />
      {children}
    </ClerkProvider>
  );
}
