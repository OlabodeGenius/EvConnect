"use client";

import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState } from "react";
import { I18nProvider } from "@/i18n/i18n-context";

type Props = {
  children: React.ReactNode;
  session?: Session | null;
};

export function Providers({ children, session }: Props) {
  const [client] = useState(() => new QueryClient());

  return (
    <SessionProvider session={session ?? undefined}>
      <I18nProvider>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        </ThemeProvider>
      </I18nProvider>
    </SessionProvider>
  );
}
